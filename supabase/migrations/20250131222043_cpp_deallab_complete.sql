-- CPP DealLab Complete Schema Migration
-- Schema Analysis: Fresh project - complete schema creation
-- Integration Type: Complete new application
-- Dependencies: None - initial migration

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Custom Types
CREATE TYPE public.user_role AS ENUM ('admin', 'partner', 'vp_director', 'analyst', 'integration_lead');
CREATE TYPE public.deal_status AS ENUM ('prospecting', 'ioi_submitted', 'loi_signed', 'due_diligence', 'ic_approved', 'closed', 'passed');
CREATE TYPE public.valuation_method AS ENUM ('multiple_based', 'dcf', 'lbo', 'epv');
CREATE TYPE public.task_status AS ENUM ('not_started', 'in_progress', 'completed', 'blocked');
CREATE TYPE public.task_priority AS ENUM ('low', 'medium', 'high', 'critical');
CREATE TYPE public.integration_phase AS ENUM ('planning', 'execution', 'monitoring', 'completion');
CREATE TYPE public.service_type AS ENUM ('injectables', 'devices', 'wellness', 'retail');

-- 2. User Profiles (Auth intermediary)
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role public.user_role DEFAULT 'analyst'::public.user_role,
    department TEXT,
    phone TEXT,
    is_active BOOLEAN DEFAULT true,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Deal Management Tables
CREATE TABLE public.deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    target_company TEXT NOT NULL,
    location TEXT,
    status public.deal_status DEFAULT 'prospecting'::public.deal_status,
    owner_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    deal_size_usd DECIMAL(15,2),
    expected_close_date DATE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Financial Data Tables
CREATE TABLE public.financial_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    period_year INTEGER NOT NULL,
    period_type TEXT DEFAULT 'annual', -- annual, quarterly, monthly
    revenue DECIMAL(15,2),
    cogs DECIMAL(15,2),
    gross_profit DECIMAL(15,2),
    opex DECIMAL(15,2),
    ebitda DECIMAL(15,2),
    capex DECIMAL(15,2),
    net_debt DECIMAL(15,2),
    working_capital DECIMAL(15,2),
    cash_flow DECIMAL(15,2),
    patient_volume INTEGER,
    avg_revenue_per_patient DECIMAL(10,2),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Service Mix Data
CREATE TABLE public.service_mix (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    service_type public.service_type NOT NULL,
    revenue_percentage DECIMAL(5,2) CHECK (revenue_percentage >= 0 AND revenue_percentage <= 100),
    growth_rate DECIMAL(5,2),
    margin_percentage DECIMAL(5,2),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Valuation Models
CREATE TABLE public.valuations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    method public.valuation_method NOT NULL,
    enterprise_value DECIMAL(15,2),
    equity_value DECIMAL(15,2),
    revenue_multiple DECIMAL(5,2),
    ebitda_multiple DECIMAL(5,2),
    wacc_percentage DECIMAL(5,2),
    growth_rate DECIMAL(5,2),
    terminal_multiple DECIMAL(5,2),
    assumptions JSONB,
    model_version INTEGER DEFAULT 1,
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Scenario Analysis
CREATE TABLE public.scenarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    base_case BOOLEAN DEFAULT false,
    assumptions JSONB, -- Store Monte Carlo parameters
    results JSONB, -- Store simulation results
    created_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Integration Planning
CREATE TABLE public.integration_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    phase public.integration_phase DEFAULT 'planning'::public.integration_phase,
    start_date DATE,
    target_completion_date DATE,
    actual_completion_date DATE,
    synergy_target_usd DECIMAL(15,2),
    synergy_achieved_usd DECIMAL(15,2),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 9. Integration Tasks
CREATE TABLE public.integration_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    integration_plan_id UUID REFERENCES public.integration_plans(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status public.task_status DEFAULT 'not_started'::public.task_status,
    priority public.task_priority DEFAULT 'medium'::public.task_priority,
    assigned_to UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    due_date DATE,
    completion_date DATE,
    dependencies TEXT[], -- Array of task IDs
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 10. Document Management
CREATE TABLE public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    file_path TEXT NOT NULL,
    file_size BIGINT,
    mime_type TEXT,
    document_type TEXT, -- 'financial_model', 'due_diligence', 'legal', 'presentation'
    uploaded_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 11. Audit Trail
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL, -- 'create', 'update', 'delete', 'view'
    table_name TEXT NOT NULL,
    record_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 12. Portfolio KPIs
CREATE TABLE public.portfolio_kpis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
    kpi_date DATE NOT NULL,
    ttm_ebitda DECIMAL(15,2),
    leverage_ratio DECIMAL(5,2),
    cash_conversion_percentage DECIMAL(5,2),
    same_store_growth_qoq DECIMAL(5,2),
    patient_retention_rate DECIMAL(5,2),
    avg_transaction_value DECIMAL(10,2),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Essential Indexes
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX idx_user_profiles_role ON public.user_profiles(role);
CREATE INDEX idx_deals_status ON public.deals(status);
CREATE INDEX idx_deals_owner_id ON public.deals(owner_id);
CREATE INDEX idx_deals_created_at ON public.deals(created_at);
CREATE INDEX idx_financial_data_deal_id ON public.financial_data(deal_id);
CREATE INDEX idx_financial_data_period ON public.financial_data(period_year, period_type);
CREATE INDEX idx_service_mix_deal_id ON public.service_mix(deal_id);
CREATE INDEX idx_valuations_deal_id ON public.valuations(deal_id);
CREATE INDEX idx_valuations_method ON public.valuations(method);
CREATE INDEX idx_scenarios_deal_id ON public.scenarios(deal_id);
CREATE INDEX idx_integration_plans_deal_id ON public.integration_plans(deal_id);
CREATE INDEX idx_integration_tasks_plan_id ON public.integration_tasks(integration_plan_id);
CREATE INDEX idx_integration_tasks_assigned_to ON public.integration_tasks(assigned_to);
CREATE INDEX idx_documents_deal_id ON public.documents(deal_id);
CREATE INDEX idx_audit_logs_deal_id ON public.audit_logs(deal_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);
CREATE INDEX idx_portfolio_kpis_deal_id ON public.portfolio_kpis(deal_id);
CREATE INDEX idx_portfolio_kpis_date ON public.portfolio_kpis(kpi_date);

-- Enable RLS
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_mix ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.valuations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_kpis ENABLE ROW LEVEL SECURITY;

-- Helper Functions
CREATE OR REPLACE FUNCTION public.has_role(required_role TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.user_profiles up
    WHERE up.id = auth.uid() AND up.role::TEXT = required_role
)
$$;

CREATE OR REPLACE FUNCTION public.can_access_deal(deal_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.deals d
    WHERE d.id = deal_uuid 
    AND (d.owner_id = auth.uid() OR public.has_role('admin') OR public.has_role('partner'))
)
$$;

CREATE OR REPLACE FUNCTION public.is_deal_team_member(deal_uuid UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
SELECT EXISTS (
    SELECT 1 FROM public.deals d
    WHERE d.id = deal_uuid 
    AND (d.owner_id = auth.uid() OR d.created_by = auth.uid())
)
$$;

-- Auto-update functions
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;

-- Auto-profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, role)
  VALUES (
    NEW.id, 
    NEW.email, 
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'analyst'::public.user_role)
  );  
  RETURN NEW;
END;
$$;

-- Triggers
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TRIGGER handle_deals_updated_at
  BEFORE UPDATE ON public.deals
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_financial_data_updated_at
  BEFORE UPDATE ON public.financial_data
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- RLS Policies
CREATE POLICY "users_own_profile" ON public.user_profiles
FOR ALL TO authenticated
USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE POLICY "admin_full_user_access" ON public.user_profiles
FOR ALL TO authenticated
USING (public.has_role('admin')) WITH CHECK (public.has_role('admin'));

CREATE POLICY "deal_team_access" ON public.deals
FOR ALL TO authenticated
USING (public.can_access_deal(id)) WITH CHECK (public.can_access_deal(id));

CREATE POLICY "financial_data_access" ON public.financial_data
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "service_mix_access" ON public.service_mix
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "valuations_access" ON public.valuations
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "scenarios_access" ON public.scenarios
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "integration_plans_access" ON public.integration_plans
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "integration_tasks_access" ON public.integration_tasks
FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.integration_plans ip
        WHERE ip.id = integration_plan_id AND public.can_access_deal(ip.deal_id)
    )
) WITH CHECK (
    EXISTS (
        SELECT 1 FROM public.integration_plans ip
        WHERE ip.id = integration_plan_id AND public.can_access_deal(ip.deal_id)
    )
);

CREATE POLICY "documents_access" ON public.documents
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

CREATE POLICY "audit_logs_read" ON public.audit_logs
FOR SELECT TO authenticated
USING (public.can_access_deal(deal_id));

CREATE POLICY "portfolio_kpis_access" ON public.portfolio_kpis
FOR ALL TO authenticated
USING (public.can_access_deal(deal_id)) WITH CHECK (public.can_access_deal(deal_id));

-- Mock Data
DO $$
DECLARE
    admin_uuid UUID := gen_random_uuid();
    analyst_uuid UUID := gen_random_uuid();
    partner_uuid UUID := gen_random_uuid();
    deal1_uuid UUID := gen_random_uuid();
    deal2_uuid UUID := gen_random_uuid();
    deal3_uuid UUID := gen_random_uuid();
    integration_plan_uuid UUID := gen_random_uuid();
BEGIN
    -- Create auth users with complete field structure
    INSERT INTO auth.users (
        id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_user_meta_data, raw_app_meta_data,
        is_sso_user, is_anonymous, confirmation_token, confirmation_sent_at,
        recovery_token, recovery_sent_at, email_change_token_new, email_change,
        email_change_sent_at, email_change_token_current, email_change_confirm_status,
        reauthentication_token, reauthentication_sent_at, phone, phone_change,
        phone_change_token, phone_change_sent_at
    ) VALUES
        (admin_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'admin@cpp.com', crypt('admin123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "John Partner", "role": "admin"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (analyst_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'analyst@cpp.com', crypt('analyst123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Sarah Analyst", "role": "analyst"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null),
        (partner_uuid, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
         'partner@cpp.com', crypt('partner123', gen_salt('bf', 10)), now(), now(), now(),
         '{"full_name": "Michael Partner", "role": "partner"}'::jsonb, '{"provider": "email", "providers": ["email"]}'::jsonb,
         false, false, '', null, '', null, '', '', null, '', 0, '', null, null, '', '', null);

    -- Create deals
    INSERT INTO public.deals (id, name, target_company, location, status, owner_id, created_by, deal_size_usd, expected_close_date, description)
    VALUES
        (deal1_uuid, 'Beverly Hills Aesthetics Acquisition', 'Beverly Hills Medical Spa', 'Beverly Hills, CA', 'due_diligence'::public.deal_status, admin_uuid, admin_uuid, 15000000.00, '2025-03-15', 'Premium medical spa with strong injectables revenue'),
        (deal2_uuid, 'Dallas Wellness Group', 'Wellness Center of Dallas', 'Dallas, TX', 'loi_signed'::public.deal_status, analyst_uuid, partner_uuid, 8500000.00, '2025-02-28', 'Multi-location wellness center focusing on anti-aging treatments'),
        (deal3_uuid, 'Miami Beach Med Spa', 'Ocean Drive Aesthetics', 'Miami Beach, FL', 'prospecting'::public.deal_status, partner_uuid, partner_uuid, 12000000.00, '2025-05-01', 'High-end coastal medical spa with celebrity clientele');

    -- Financial data for Deal 1
    INSERT INTO public.financial_data (deal_id, period_year, revenue, cogs, gross_profit, ebitda, patient_volume, avg_revenue_per_patient)
    VALUES
        (deal1_uuid, 2023, 5200000.00, 1300000.00, 3900000.00, 1950000.00, 2600, 2000.00),
        (deal1_uuid, 2024, 6100000.00, 1400000.00, 4700000.00, 2440000.00, 2800, 2178.57);

    -- Service mix for Deal 1
    INSERT INTO public.service_mix (deal_id, service_type, revenue_percentage, growth_rate, margin_percentage)
    VALUES
        (deal1_uuid, 'injectables'::public.service_type, 45.00, 15.00, 78.00),
        (deal1_uuid, 'devices'::public.service_type, 30.00, 12.00, 65.00),
        (deal1_uuid, 'wellness'::public.service_type, 15.00, 8.00, 55.00),
        (deal1_uuid, 'retail'::public.service_type, 10.00, 20.00, 85.00);

    -- Valuations for Deal 1
    INSERT INTO public.valuations (deal_id, method, enterprise_value, equity_value, ebitda_multiple, assumptions, created_by)
    VALUES
        (deal1_uuid, 'multiple_based'::public.valuation_method, 14640000.00, 13140000.00, 6.0, 
         '{"market_multiple": 6.0, "ebitda_base": 2440000, "discount_rate": 0.12}'::jsonb, admin_uuid),
        (deal1_uuid, 'dcf'::public.valuation_method, 15200000.00, 13700000.00, null, 
         '{"terminal_growth": 0.03, "wacc": 0.115, "projection_years": 5}'::jsonb, admin_uuid);

    -- Integration plan
    INSERT INTO public.integration_plans (id, deal_id, phase, start_date, target_completion_date, synergy_target_usd)
    VALUES
        (integration_plan_uuid, deal1_uuid, 'planning'::public.integration_phase, '2025-04-01', '2025-10-01', 500000.00);

    -- Integration tasks
    INSERT INTO public.integration_tasks (integration_plan_id, title, description, status, priority, assigned_to, due_date)
    VALUES
        (integration_plan_uuid, 'IT Systems Integration', 'Integrate POS and scheduling systems', 'not_started'::public.task_status, 'high'::public.task_priority, analyst_uuid, '2025-05-01'),
        (integration_plan_uuid, 'Staff Training Program', 'Train staff on CPP protocols and procedures', 'not_started'::public.task_status, 'medium'::public.task_priority, analyst_uuid, '2025-06-15'),
        (integration_plan_uuid, 'Vendor Consolidation', 'Negotiate better rates with consolidated purchasing', 'not_started'::public.task_status, 'medium'::public.task_priority, partner_uuid, '2025-05-15');

    -- Portfolio KPIs
    INSERT INTO public.portfolio_kpis (deal_id, kpi_date, ttm_ebitda, leverage_ratio, cash_conversion_percentage, same_store_growth_qoq)
    VALUES
        (deal1_uuid, '2024-12-31', 2440000.00, 2.1, 85.5, 12.3),
        (deal2_uuid, '2024-12-31', 1530000.00, 1.8, 78.2, 8.7),
        (deal3_uuid, '2024-12-31', 1890000.00, 2.3, 82.1, 15.2);

END $$;