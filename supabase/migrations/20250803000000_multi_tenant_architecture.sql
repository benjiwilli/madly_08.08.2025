-- Multi-Tenant Enterprise Architecture Migration
-- Phase 7.1: Complete tenant isolation with white-label capabilities
-- Author: Agentic AI Assistant
-- Date: August 3, 2025

-- Enable necessary extensions for multi-tenant features
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Multi-Tenant Core Tables

-- Organizations table (Tenants)
CREATE TABLE public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL, -- For subdomain routing
    domain TEXT UNIQUE, -- Custom domain support
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial', 'inactive')),
    subscription_plan TEXT DEFAULT 'basic' CHECK (subscription_plan IN ('basic', 'professional', 'enterprise', 'custom')),
    subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'trial', 'past_due', 'cancelled', 'incomplete')),
    trial_ends_at TIMESTAMPTZ,
    billing_email TEXT,
    max_users INTEGER DEFAULT 10,
    max_deals INTEGER DEFAULT 100,
    feature_flags JSONB DEFAULT '{}'::jsonb,
    branding_config JSONB DEFAULT '{}'::jsonb, -- Custom logos, colors, themes
    settings JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Enhanced user profiles with organization support
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS custom_permissions TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'invited', 'suspended'));

-- Organization feature flags table for granular control
CREATE TABLE public.organization_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    feature_key TEXT NOT NULL,
    enabled BOOLEAN DEFAULT false,
    config JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(organization_id, feature_key)
);

-- Tenant-aware audit logging
ALTER TABLE public.audit_logs
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;

-- Update deals table for multi-tenancy
ALTER TABLE public.deals
ADD COLUMN IF NOT EXISTS organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE;

-- 2. Workflow Engine Core Tables

-- Workflow definitions
CREATE TABLE public.workflow_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT DEFAULT 'custom', -- 'due_diligence', 'closing', 'integration', 'custom'
    is_template BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    version INTEGER DEFAULT 1,
    definition JSONB NOT NULL, -- Complete workflow definition including nodes, edges, conditions
    metadata JSONB DEFAULT '{}'::jsonb,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Workflow instances (executions)
CREATE TABLE public.workflow_instances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    workflow_definition_id UUID REFERENCES public.workflow_definitions(id) ON DELETE CASCADE,
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled', 'paused')),
    current_step TEXT,
    progress_percentage DECIMAL(5,2) DEFAULT 0.00,
    context JSONB DEFAULT '{}'::jsonb, -- Execution context and variables
    error_log JSONB,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Workflow execution history
CREATE TABLE public.workflow_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_instance_id UUID REFERENCES public.workflow_instances(id) ON DELETE CASCADE,
    step_id TEXT NOT NULL,
    step_name TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'skipped')),
    input_data JSONB,
    output_data JSONB,
    error_message TEXT,
    duration_ms INTEGER,
    executed_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    executed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Integration and API Management

-- External integrations registry
CREATE TABLE public.integrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    type TEXT NOT NULL, -- 'crm', 'document_signing', 'communication', 'email', 'calendar'
    provider TEXT NOT NULL, -- 'salesforce', 'hubspot', 'docusign', 'slack', 'outlook'
    config JSONB NOT NULL, -- Encrypted configuration and credentials
    is_active BOOLEAN DEFAULT true,
    last_sync_at TIMESTAMPTZ,
    sync_status TEXT DEFAULT 'unknown' CHECK (sync_status IN ('success', 'error', 'pending', 'unknown')),
    error_count INTEGER DEFAULT 0,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- API usage tracking for billing and rate limiting
CREATE TABLE public.api_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    status_code INTEGER,
    response_time_ms INTEGER,
    request_size INTEGER,
    response_size INTEGER,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Enhanced RBAC and Permissions

-- Role definitions with tenant scope
CREATE TABLE public.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    permissions TEXT[] DEFAULT '{}',
    is_system_role BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(organization_id, name)
);

-- User role assignments
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    role_id UUID REFERENCES public.roles(id) ON DELETE CASCADE,
    granted_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    granted_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, role_id)
);

-- 5. Indexes for Multi-Tenant Performance

-- Organization indexes
CREATE INDEX idx_organizations_slug ON public.organizations(slug);
CREATE INDEX idx_organizations_domain ON public.organizations(domain);
CREATE INDEX idx_organizations_status ON public.organizations(status);

-- User profile tenant indexes
CREATE INDEX idx_user_profiles_organization_id ON public.user_profiles(organization_id);
CREATE INDEX idx_user_profiles_org_role ON public.user_profiles(organization_id, role);

-- Deal tenant indexes
CREATE INDEX idx_deals_organization_id ON public.deals(organization_id);
CREATE INDEX idx_deals_org_status ON public.deals(organization_id, status);

-- Workflow indexes
CREATE INDEX idx_workflow_definitions_org_id ON public.workflow_definitions(organization_id);
CREATE INDEX idx_workflow_definitions_category ON public.workflow_definitions(organization_id, category);
CREATE INDEX idx_workflow_instances_org_id ON public.workflow_instances(organization_id);
CREATE INDEX idx_workflow_instances_deal_id ON public.workflow_instances(deal_id);
CREATE INDEX idx_workflow_instances_status ON public.workflow_instances(organization_id, status);
CREATE INDEX idx_workflow_executions_instance_id ON public.workflow_executions(workflow_instance_id);

-- Integration indexes
CREATE INDEX idx_integrations_org_id ON public.integrations(organization_id);
CREATE INDEX idx_integrations_type ON public.integrations(organization_id, type);
CREATE INDEX idx_api_usage_org_id ON public.api_usage(organization_id);
CREATE INDEX idx_api_usage_created_at ON public.api_usage(created_at);

-- Role indexes
CREATE INDEX idx_roles_org_id ON public.roles(organization_id);
CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);

-- 6. Tenant-Aware Functions

-- Get user's organization
CREATE OR REPLACE FUNCTION public.get_user_organization()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT organization_id FROM public.user_profiles WHERE id = auth.uid();
$$;

-- Check if user has organization permission
CREATE OR REPLACE FUNCTION public.has_org_permission(required_permission TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid() 
    AND (
        required_permission = ANY(up.custom_permissions) 
        OR up.role::TEXT IN ('admin', 'super_admin')
    )
);
$$;

-- Check organization access for deals
CREATE OR REPLACE FUNCTION public.can_access_org_deal(deal_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.deals d
    JOIN public.user_profiles up ON up.id = auth.uid()
    WHERE d.id = deal_uuid 
    AND d.organization_id = up.organization_id
    AND (d.owner_id = auth.uid() OR public.has_role('admin') OR public.has_role('partner'))
);
$$;

-- 7. Triggers for Multi-Tenant Data Consistency

-- Auto-update organization_id for new deals
CREATE OR REPLACE FUNCTION public.set_deal_organization()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.organization_id IS NULL THEN
        NEW.organization_id := public.get_user_organization();
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER set_deal_organization_trigger
    BEFORE INSERT ON public.deals
    FOR EACH ROW EXECUTE FUNCTION public.set_deal_organization();

-- Auto-update organization_id for audit logs
CREATE OR REPLACE FUNCTION public.set_audit_organization()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    IF NEW.organization_id IS NULL THEN
        NEW.organization_id := public.get_user_organization();
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER set_audit_organization_trigger
    BEFORE INSERT ON public.audit_logs
    FOR EACH ROW EXECUTE FUNCTION public.set_audit_organization();

-- 8. Enhanced RLS Policies for Multi-Tenancy

-- Enable RLS on new tables
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_instances ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workflow_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Organization access policies
CREATE POLICY "org_admin_full_access" ON public.organizations
FOR ALL TO authenticated
USING (
    id = public.get_user_organization() 
    AND public.has_org_permission('manage_organization')
) WITH CHECK (
    id = public.get_user_organization() 
    AND public.has_org_permission('manage_organization')
);

CREATE POLICY "org_member_read_access" ON public.organizations
FOR SELECT TO authenticated
USING (id = public.get_user_organization());

-- Enhanced deal policies for multi-tenancy
DROP POLICY IF EXISTS "deal_team_access" ON public.deals;
CREATE POLICY "tenant_deal_access" ON public.deals
FOR ALL TO authenticated
USING (
    organization_id = public.get_user_organization()
    AND public.can_access_org_deal(id)
) WITH CHECK (
    organization_id = public.get_user_organization()
    AND public.can_access_org_deal(id)
);

-- Workflow policies
CREATE POLICY "workflow_definitions_tenant_access" ON public.workflow_definitions
FOR ALL TO authenticated
USING (organization_id = public.get_user_organization())
WITH CHECK (organization_id = public.get_user_organization());

CREATE POLICY "workflow_instances_tenant_access" ON public.workflow_instances
FOR ALL TO authenticated
USING (organization_id = public.get_user_organization())
WITH CHECK (organization_id = public.get_user_organization());

CREATE POLICY "workflow_executions_tenant_access" ON public.workflow_executions
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.workflow_instances wi
        WHERE wi.id = workflow_instance_id 
        AND wi.organization_id = public.get_user_organization()
    )
);

-- Integration policies
CREATE POLICY "integrations_tenant_access" ON public.integrations
FOR ALL TO authenticated
USING (organization_id = public.get_user_organization())
WITH CHECK (organization_id = public.get_user_organization());

-- API usage policies
CREATE POLICY "api_usage_tenant_access" ON public.api_usage
FOR SELECT TO authenticated
USING (
    organization_id = public.get_user_organization()
    AND public.has_org_permission('view_analytics')
);

-- Role policies
CREATE POLICY "roles_tenant_access" ON public.roles
FOR ALL TO authenticated
USING (organization_id = public.get_user_organization())
WITH CHECK (organization_id = public.get_user_organization());

CREATE POLICY "user_roles_tenant_access" ON public.user_roles
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.user_profiles up
        WHERE up.id = user_id AND up.organization_id = public.get_user_organization()
    )
);

-- 9. Default Workflow Templates

INSERT INTO public.workflow_definitions (name, description, category, is_template, definition, metadata) VALUES
('Due Diligence Standard', 'Complete due diligence workflow for M&A transactions', 'due_diligence', true, 
'{
  "nodes": [
    {"id": "start", "type": "start", "position": {"x": 100, "y": 100}},
    {"id": "financial_review", "type": "task", "position": {"x": 300, "y": 100}, "data": {"title": "Financial Review", "assignee": "analyst", "duration": 5}},
    {"id": "legal_review", "type": "task", "position": {"x": 300, "y": 200}, "data": {"title": "Legal Review", "assignee": "legal", "duration": 7}},
    {"id": "market_analysis", "type": "task", "position": {"x": 300, "y": 300}, "data": {"title": "Market Analysis", "assignee": "analyst", "duration": 3}},
    {"id": "management_interview", "type": "task", "position": {"x": 500, "y": 150}, "data": {"title": "Management Interviews", "assignee": "partner", "duration": 2}},
    {"id": "site_visit", "type": "task", "position": {"x": 500, "y": 250}, "data": {"title": "Site Visit", "assignee": "partner", "duration": 1}},
    {"id": "valuation", "type": "task", "position": {"x": 700, "y": 200}, "data": {"title": "Valuation Model", "assignee": "analyst", "duration": 3}},
    {"id": "ic_memo", "type": "task", "position": {"x": 900, "y": 200}, "data": {"title": "IC Memo Preparation", "assignee": "analyst", "duration": 2}},
    {"id": "end", "type": "end", "position": {"x": 1100, "y": 200}}
  ],
  "edges": [
    {"id": "e1", "source": "start", "target": "financial_review"},
    {"id": "e2", "source": "start", "target": "legal_review"},
    {"id": "e3", "source": "start", "target": "market_analysis"},
    {"id": "e4", "source": "financial_review", "target": "management_interview"},
    {"id": "e5", "source": "legal_review", "target": "site_visit"},
    {"id": "e6", "source": "market_analysis", "target": "valuation"},
    {"id": "e7", "source": "management_interview", "target": "valuation"},
    {"id": "e8", "source": "site_visit", "target": "valuation"},
    {"id": "e9", "source": "valuation", "target": "ic_memo"},
    {"id": "e10", "source": "ic_memo", "target": "end"}
  ]
}', '{"estimated_duration": 21, "complexity": "high"}'),

('Transaction Closing', 'Standard closing workflow for private equity transactions', 'closing', true,
'{
  "nodes": [
    {"id": "start", "type": "start", "position": {"x": 100, "y": 100}},
    {"id": "final_dd", "type": "task", "position": {"x": 300, "y": 100}, "data": {"title": "Final Due Diligence", "assignee": "analyst", "duration": 3}},
    {"id": "purchase_agreement", "type": "task", "position": {"x": 500, "y": 100}, "data": {"title": "Purchase Agreement Review", "assignee": "legal", "duration": 5}},
    {"id": "financing", "type": "task", "position": {"x": 700, "y": 100}, "data": {"title": "Financing Arrangements", "assignee": "finance", "duration": 7}},
    {"id": "closing_conditions", "type": "task", "position": {"x": 500, "y": 200}, "data": {"title": "Closing Conditions", "assignee": "legal", "duration": 2}},
    {"id": "wire_transfers", "type": "task", "position": {"x": 700, "y": 200}, "data": {"title": "Wire Transfers", "assignee": "finance", "duration": 1}},
    {"id": "closing_docs", "type": "task", "position": {"x": 900, "y": 150}, "data": {"title": "Closing Documents", "assignee": "legal", "duration": 1}},
    {"id": "end", "type": "end", "position": {"x": 1100, "y": 150}}
  ],
  "edges": [
    {"id": "e1", "source": "start", "target": "final_dd"},
    {"id": "e2", "source": "final_dd", "target": "purchase_agreement"},
    {"id": "e3", "source": "purchase_agreement", "target": "financing"},
    {"id": "e4", "source": "purchase_agreement", "target": "closing_conditions"},
    {"id": "e5", "source": "financing", "target": "wire_transfers"},
    {"id": "e6", "source": "closing_conditions", "target": "closing_docs"},
    {"id": "e7", "source": "wire_transfers", "target": "closing_docs"},
    {"id": "e8", "source": "closing_docs", "target": "end"}
  ]
}', '{"estimated_duration": 14, "complexity": "medium"}');

-- 10. Initialize Default Organization and Update Existing Data

DO $$
DECLARE
    default_org_id UUID := gen_random_uuid();
BEGIN
    -- Create default organization
    INSERT INTO public.organizations (id, name, slug, status, subscription_plan)
    VALUES (default_org_id, 'CPP Partners', 'cpp-partners', 'active', 'enterprise');
    
    -- Update existing user profiles to belong to default organization
    UPDATE public.user_profiles 
    SET organization_id = default_org_id 
    WHERE organization_id IS NULL;
    
    -- Update existing deals to belong to default organization
    UPDATE public.deals 
    SET organization_id = default_org_id 
    WHERE organization_id IS NULL;
    
    -- Update existing audit logs
    UPDATE public.audit_logs 
    SET organization_id = default_org_id 
    WHERE organization_id IS NULL;
    
    -- Create default roles for the organization
    INSERT INTO public.roles (organization_id, name, description, permissions, is_system_role) VALUES
    (default_org_id, 'Super Admin', 'Full system access', ARRAY['*'], true),
    (default_org_id, 'Admin', 'Administrative access', ARRAY['manage_users', 'manage_deals', 'view_analytics', 'manage_workflows'], true),
    (default_org_id, 'Partner', 'Partner level access', ARRAY['manage_deals', 'approve_deals', 'view_analytics', 'execute_workflows'], true),
    (default_org_id, 'Analyst', 'Analyst level access', ARRAY['view_deals', 'create_deals', 'edit_deals', 'execute_workflows'], true),
    (default_org_id, 'Viewer', 'Read-only access', ARRAY['view_deals', 'view_analytics'], true);
    
    -- Enable key features for default organization
    INSERT INTO public.organization_features (organization_id, feature_key, enabled) VALUES
    (default_org_id, 'advanced_workflows', true),
    (default_org_id, 'ai_insights', true),
    (default_org_id, 'custom_branding', true),
    (default_org_id, 'api_access', true),
    (default_org_id, 'audit_logs', true),
    (default_org_id, 'integrations', true);
END $$;

-- Add updated_at triggers for new tables
CREATE TRIGGER handle_organizations_updated_at
    BEFORE UPDATE ON public.organizations
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_workflow_definitions_updated_at
    BEFORE UPDATE ON public.workflow_definitions
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_workflow_instances_updated_at
    BEFORE UPDATE ON public.workflow_instances
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_integrations_updated_at
    BEFORE UPDATE ON public.integrations
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
