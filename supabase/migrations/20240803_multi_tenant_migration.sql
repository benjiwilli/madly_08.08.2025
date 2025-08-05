/**
 * Multi-Tenant Database Migration Script
 * Phase 7.1: Add tenant_id columns and row-level security
 * This script migrates the database to support multi-tenancy
 */

-- Add tenant_id columns to existing tables
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE deals ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE financial_models ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE documents ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE analytics_events ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE workflows ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS tenant_id UUID REFERENCES organizations(id);

-- Create tenant settings table
CREATE TABLE IF NOT EXISTS tenant_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  features JSONB DEFAULT '{}',
  branding JSONB DEFAULT '{}',
  preferences JSONB DEFAULT '{}',
  limits JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(tenant_id)
);

-- Create user tenant memberships table
CREATE TABLE IF NOT EXISTS user_tenant_memberships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'viewer',
  status TEXT NOT NULL DEFAULT 'active',
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, tenant_id)
);

-- Create tenant invitations table
CREATE TABLE IF NOT EXISTS tenant_invitations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'viewer',
  token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  invited_by UUID NOT NULL REFERENCES auth.users(id),
  status TEXT NOT NULL DEFAULT 'pending',
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_tenant_id ON profiles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_deals_tenant_id ON deals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_financial_models_tenant_id ON financial_models(tenant_id);
CREATE INDEX IF NOT EXISTS idx_documents_tenant_id ON documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_id ON tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_notifications_tenant_id ON notifications(tenant_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_tenant_id ON analytics_events(tenant_id);
CREATE INDEX IF NOT EXISTS idx_workflows_tenant_id ON workflows(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id ON audit_logs(tenant_id);

CREATE INDEX IF NOT EXISTS idx_user_tenant_memberships_user_id ON user_tenant_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tenant_memberships_tenant_id ON user_tenant_memberships(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_invitations_token ON tenant_invitations(token);
CREATE INDEX IF NOT EXISTS idx_tenant_invitations_email ON tenant_invitations(email);

-- Enable Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_models ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_invitations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for tenant isolation
-- Profiles policy
DROP POLICY IF EXISTS "Tenant isolation for profiles" ON profiles;
CREATE POLICY "Tenant isolation for profiles" ON profiles
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Deals policy
DROP POLICY IF EXISTS "Tenant isolation for deals" ON deals;
CREATE POLICY "Tenant isolation for deals" ON deals
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Financial models policy
DROP POLICY IF EXISTS "Tenant isolation for financial_models" ON financial_models;
CREATE POLICY "Tenant isolation for financial_models" ON financial_models
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Documents policy
DROP POLICY IF EXISTS "Tenant isolation for documents" ON documents;
CREATE POLICY "Tenant isolation for documents" ON documents
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Tasks policy
DROP POLICY IF EXISTS "Tenant isolation for tasks" ON tasks;
CREATE POLICY "Tenant isolation for tasks" ON tasks
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Notifications policy
DROP POLICY IF EXISTS "Tenant isolation for notifications" ON notifications;
CREATE POLICY "Tenant isolation for notifications" ON notifications
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Analytics events policy
DROP POLICY IF EXISTS "Tenant isolation for analytics_events" ON analytics_events;
CREATE POLICY "Tenant isolation for analytics_events" ON analytics_events
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Workflows policy
DROP POLICY IF EXISTS "Tenant isolation for workflows" ON workflows;
CREATE POLICY "Tenant isolation for workflows" ON workflows
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Audit logs policy
DROP POLICY IF EXISTS "Tenant isolation for audit_logs" ON audit_logs;
CREATE POLICY "Tenant isolation for audit_logs" ON audit_logs
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Tenant settings policy
DROP POLICY IF EXISTS "Tenant settings access" ON tenant_settings;
CREATE POLICY "Tenant settings access" ON tenant_settings
  FOR ALL USING (
    tenant_id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- User tenant memberships policy
DROP POLICY IF EXISTS "User can view own memberships" ON user_tenant_memberships;
CREATE POLICY "User can view own memberships" ON user_tenant_memberships
  FOR SELECT USING (user_id = auth.uid());

-- Tenant invitations policy
DROP POLICY IF EXISTS "Tenant admin can manage invitations" ON tenant_invitations;
CREATE POLICY "Tenant admin can manage invitations" ON tenant_invitations
  FOR ALL USING (
    tenant_id = (
      SELECT utm.tenant_id FROM user_tenant_memberships utm
      WHERE utm.user_id = auth.uid() 
      AND utm.status = 'active' 
      AND utm.role IN ('admin', 'manager')
      LIMIT 1
    )
  );

-- Super admin bypass policy for organizations table
DROP POLICY IF EXISTS "Super admin access to organizations" ON organizations;
CREATE POLICY "Super admin access to organizations" ON organizations
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'super_admin'
    )
    OR
    id = (
      SELECT tenant_id FROM user_tenant_memberships 
      WHERE user_id = auth.uid() AND status = 'active'
      LIMIT 1
    )
  );

-- Function to get user's current tenant
CREATE OR REPLACE FUNCTION get_user_tenant_id()
RETURNS UUID AS $$
BEGIN
  RETURN (
    SELECT tenant_id FROM user_tenant_memberships 
    WHERE user_id = auth.uid() AND status = 'active'
    LIMIT 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'super_admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check user tenant access
CREATE OR REPLACE FUNCTION has_tenant_access(target_tenant_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Super admin has access to all tenants
  IF is_super_admin() THEN
    RETURN TRUE;
  END IF;
  
  -- Check if user has membership in target tenant
  RETURN EXISTS (
    SELECT 1 FROM user_tenant_memberships
    WHERE user_id = auth.uid() 
    AND tenant_id = target_tenant_id 
    AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add updated_at triggers
DROP TRIGGER IF EXISTS update_tenant_settings_updated_at ON tenant_settings;
CREATE TRIGGER update_tenant_settings_updated_at
  BEFORE UPDATE ON tenant_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_user_tenant_memberships_updated_at ON user_tenant_memberships;
CREATE TRIGGER update_user_tenant_memberships_updated_at
  BEFORE UPDATE ON user_tenant_memberships
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Data migration: Set tenant_id for existing records
-- This should be run carefully in production with proper tenant assignment logic
UPDATE profiles SET tenant_id = (
  SELECT id FROM organizations ORDER BY created_at LIMIT 1
) WHERE tenant_id IS NULL;

UPDATE deals SET tenant_id = (
  SELECT tenant_id FROM profiles WHERE profiles.id = deals.created_by LIMIT 1
) WHERE tenant_id IS NULL;

-- Add NOT NULL constraints after data migration
ALTER TABLE profiles ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE deals ALTER COLUMN tenant_id SET NOT NULL;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Create view for tenant statistics
CREATE OR REPLACE VIEW tenant_statistics AS
SELECT 
  o.id as tenant_id,
  o.name as tenant_name,
  o.status,
  o.subscription_plan,
  COUNT(DISTINCT p.id) as user_count,
  COUNT(DISTINCT d.id) as deal_count,
  COUNT(DISTINCT fm.id) as model_count,
  o.created_at,
  MAX(p.last_seen_at) as last_activity
FROM organizations o
LEFT JOIN profiles p ON p.tenant_id = o.id
LEFT JOIN deals d ON d.tenant_id = o.id
LEFT JOIN financial_models fm ON fm.tenant_id = o.id
GROUP BY o.id, o.name, o.status, o.subscription_plan, o.created_at;

-- Grant access to the view
GRANT SELECT ON tenant_statistics TO authenticated;
