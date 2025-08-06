-- MadLab Medispa Specialization Schema Migration
-- Phase 1: Database Foundation & Models
-- Created: 2025-08-05

-- Enable necessary extensions (if not already enabled)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Medispa-specific types
CREATE TYPE public.medispa_type AS ENUM (
  'franchise', 'corporate_owned', 'independent', 'chain'
);

CREATE TYPE public.treatment_category AS ENUM (
  'injectables', 'laser_treatments', 'body_contouring', 
  'skincare_facial', 'hair_removal', 'wellness', 'retail'
);

CREATE TYPE public.regulatory_status AS ENUM (
  'compliant', 'warning', 'violation', 'pending_review'
);

-- Medispa Companies Table Extension
CREATE TABLE public.medispa_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  medispa_type public.medispa_type NOT NULL,
  location_count INTEGER DEFAULT 1,
  franchise_fee DECIMAL(10,2),
  royalty_rate DECIMAL(5,4), -- e.g., 0.0750 for 7.5%
  territory_exclusive BOOLEAN DEFAULT false,
  master_franchise BOOLEAN DEFAULT false,
  average_location_size_sqft INTEGER,
  treatment_rooms_per_location INTEGER,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Treatment Services & Revenue Streams
CREATE TABLE public.medispa_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.medispa_companies(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  category public.treatment_category NOT NULL,
  average_price DECIMAL(8,2),
  treatment_duration_minutes INTEGER,
  profit_margin DECIMAL(5,4),
  seasonal_adjustment_factor DECIMAL(5,4) DEFAULT 0.0000,
  growth_rate DECIMAL(5,4),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Market Demographics & Catchment Analysis
CREATE TABLE public.medispa_market_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.medispa_companies(id) ON DELETE CASCADE,
  location_id TEXT, -- Internal location identifier
  zip_code TEXT,
  city TEXT,
  state TEXT,
  population_total INTEGER,
  population_female_25_65 INTEGER,
  median_household_income DECIMAL(10,2),
  beauty_spending_index DECIMAL(5,2), -- Index vs national average
  competition_density INTEGER, -- Number of competitors within 5 miles
  market_saturation_score DECIMAL(3,2), -- 0.00 to 1.00
  drive_time_catchment_15min INTEGER, -- Population within 15 min drive
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Regulatory Compliance Tracking
CREATE TABLE public.medispa_compliance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.medispa_companies(id) ON DELETE CASCADE,
  location_id TEXT,
  state TEXT NOT NULL,
  medical_director_required BOOLEAN DEFAULT true,
  medical_director_name TEXT,
  medical_director_license TEXT,
  license_expiry_date DATE,
  last_inspection_date DATE,
  inspection_status public.regulatory_status DEFAULT 'pending_review',
  fda_compliance_status public.regulatory_status DEFAULT 'pending_review',
  professional_liability_coverage DECIMAL(12,2),
  malpractice_insurance_expiry DATE,
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Operational Performance Metrics
CREATE TABLE public.medispa_operations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.medispa_companies(id) ON DELETE CASCADE,
  location_id TEXT,
  reporting_period DATE NOT NULL,
  treatments_performed INTEGER,
  unique_patients_served INTEGER,
  average_treatments_per_patient DECIMAL(4,2),
  patient_retention_rate DECIMAL(5,4),
  provider_utilization_rate DECIMAL(5,4),
  treatment_room_utilization DECIMAL(5,4),
  average_ticket_size DECIMAL(8,2),
  same_store_sales_growth DECIMAL(5,4),
  patient_satisfaction_score DECIMAL(3,2),
  created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance optimization
CREATE INDEX idx_medispa_companies_deal_id ON public.medispa_companies(deal_id);
CREATE INDEX idx_medispa_companies_type ON public.medispa_companies(medispa_type);
CREATE INDEX idx_medispa_services_company_id ON public.medispa_services(company_id);
CREATE INDEX idx_medispa_services_category ON public.medispa_services(category);
CREATE INDEX idx_medispa_market_data_company_id ON public.medispa_market_data(company_id);
CREATE INDEX idx_medispa_market_data_zip_code ON public.medispa_market_data(zip_code);
CREATE INDEX idx_medispa_market_data_state ON public.medispa_market_data(state);
CREATE INDEX idx_medispa_compliance_company_id ON public.medispa_compliance(company_id);
CREATE INDEX idx_medispa_compliance_state ON public.medispa_compliance(state);
CREATE INDEX idx_medispa_compliance_expiry_dates ON public.medispa_compliance(license_expiry_date, malpractice_insurance_expiry);
CREATE INDEX idx_medispa_operations_company_id ON public.medispa_operations(company_id);
CREATE INDEX idx_medispa_operations_period ON public.medispa_operations(reporting_period);

-- Enable RLS for all medispa tables
ALTER TABLE public.medispa_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medispa_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medispa_market_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medispa_compliance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medispa_operations ENABLE ROW LEVEL SECURITY;

-- RLS Policies - medispa tables inherit deal access controls through foreign keys

-- Medispa companies access policy
CREATE POLICY "medispa_companies_access" ON public.medispa_companies
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.deals d
    WHERE d.id = deal_id AND public.can_access_deal(d.id)
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.deals d
    WHERE d.id = deal_id AND public.can_access_deal(d.id)
  )
);

-- Medispa services access policy
CREATE POLICY "medispa_services_access" ON public.medispa_services
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
);

-- Medispa market data access policy
CREATE POLICY "medispa_market_data_access" ON public.medispa_market_data
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
);

-- Medispa compliance access policy
CREATE POLICY "medispa_compliance_access" ON public.medispa_compliance
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
);

-- Medispa operations access policy
CREATE POLICY "medispa_operations_access" ON public.medispa_operations
FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.medispa_companies mc
    INNER JOIN public.deals d ON d.id = mc.deal_id
    WHERE mc.id = company_id AND public.can_access_deal(d.id)
  )
);

-- Auto-update triggers for tables with updated_at columns
CREATE TRIGGER handle_medispa_companies_updated_at
  BEFORE UPDATE ON public.medispa_companies
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER handle_medispa_compliance_updated_at
  BEFORE UPDATE ON public.medispa_compliance
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Sample medispa data to demonstrate the schema
DO $$
DECLARE
    medispa_deal1_uuid UUID;
    medispa_deal2_uuid UUID;
    medispa_company1_uuid UUID;
    medispa_company2_uuid UUID;
BEGIN
    -- Get existing deal IDs from the current deals table
    SELECT id INTO medispa_deal1_uuid FROM public.deals WHERE name = 'Beverly Hills Aesthetics Acquisition' LIMIT 1;
    SELECT id INTO medispa_deal2_uuid FROM public.deals WHERE name = 'Dallas Wellness Group' LIMIT 1;
    
    -- Only proceed if we found existing deals
    IF medispa_deal1_uuid IS NOT NULL THEN
        -- Create medispa company record for Beverly Hills deal
        INSERT INTO public.medispa_companies (
            id, deal_id, medispa_type, location_count, franchise_fee, royalty_rate,
            territory_exclusive, average_location_size_sqft, treatment_rooms_per_location
        ) VALUES (
            gen_random_uuid(), medispa_deal1_uuid, 'independent'::public.medispa_type,
            1, null, null, false, 3500, 8
        ) RETURNING id INTO medispa_company1_uuid;
        
        -- Add services for Beverly Hills medispa
        INSERT INTO public.medispa_services (
            company_id, service_name, category, average_price, treatment_duration_minutes,
            profit_margin, growth_rate
        ) VALUES
            (medispa_company1_uuid, 'Botox Injections', 'injectables'::public.treatment_category, 350.00, 30, 0.7800, 0.1500),
            (medispa_company1_uuid, 'Dermal Fillers', 'injectables'::public.treatment_category, 650.00, 45, 0.7500, 0.1200),
            (medispa_company1_uuid, 'Laser Hair Removal', 'laser_treatments'::public.treatment_category, 200.00, 60, 0.6500, 0.1000),
            (medispa_company1_uuid, 'CoolSculpting', 'body_contouring'::public.treatment_category, 1200.00, 90, 0.6000, 0.0800),
            (medispa_company1_uuid, 'HydraFacial', 'skincare_facial'::public.treatment_category, 175.00, 45, 0.5500, 0.0600);
        
        -- Add market data for Beverly Hills location
        INSERT INTO public.medispa_market_data (
            company_id, location_id, zip_code, city, state, population_total,
            population_female_25_65, median_household_income, beauty_spending_index,
            competition_density, market_saturation_score, drive_time_catchment_15min
        ) VALUES (
            medispa_company1_uuid, 'BH001', '90210', 'Beverly Hills', 'CA', 34183,
            8500, 125000.00, 1.85, 12, 0.75, 95000
        );
        
        -- Add compliance data for Beverly Hills
        INSERT INTO public.medispa_compliance (
            company_id, location_id, state, medical_director_required, medical_director_name,
            medical_director_license, license_expiry_date, last_inspection_date,
            inspection_status, fda_compliance_status, professional_liability_coverage,
            malpractice_insurance_expiry
        ) VALUES (
            medispa_company1_uuid, 'BH001', 'CA', true, 'Dr. Jennifer Martinez, MD',
            'CA-MD-98765', '2026-03-15', '2024-11-20', 'compliant'::public.regulatory_status,
            'compliant'::public.regulatory_status, 2000000.00, '2025-12-31'
        );
        
        -- Add operational data for Beverly Hills
        INSERT INTO public.medispa_operations (
            company_id, location_id, reporting_period, treatments_performed,
            unique_patients_served, average_treatments_per_patient, patient_retention_rate,
            provider_utilization_rate, treatment_room_utilization, average_ticket_size,
            same_store_sales_growth, patient_satisfaction_score
        ) VALUES (
            medispa_company1_uuid, 'BH001', '2024-12-31', 2680, 1340, 2.00, 0.8200,
            0.7500, 0.6800, 485.00, 0.1230, 4.6
        );
    END IF;
    
    -- Create second medispa company if Dallas deal exists
    IF medispa_deal2_uuid IS NOT NULL THEN
        INSERT INTO public.medispa_companies (
            id, deal_id, medispa_type, location_count, franchise_fee, royalty_rate,
            territory_exclusive, average_location_size_sqft, treatment_rooms_per_location
        ) VALUES (
            gen_random_uuid(), medispa_deal2_uuid, 'franchise'::public.medispa_type,
            3, 75000.00, 0.0650, true, 2800, 6
        ) RETURNING id INTO medispa_company2_uuid;
        
        -- Add services for Dallas wellness group
        INSERT INTO public.medispa_services (
            company_id, service_name, category, average_price, treatment_duration_minutes,
            profit_margin, growth_rate
        ) VALUES
            (medispa_company2_uuid, 'Botox Treatments', 'injectables'::public.treatment_category, 275.00, 30, 0.7500, 0.1200),
            (medispa_company2_uuid, 'IPL Photofacial', 'laser_treatments'::public.treatment_category, 225.00, 60, 0.6200, 0.0900),
            (medispa_company2_uuid, 'Body Contouring Package', 'body_contouring'::public.treatment_category, 850.00, 120, 0.5800, 0.0700),
            (medispa_company2_uuid, 'Wellness Consultation', 'wellness'::public.treatment_category, 150.00, 60, 0.8000, 0.1000);
        
        -- Add market data for Dallas locations
        INSERT INTO public.medispa_market_data (
            company_id, location_id, zip_code, city, state, population_total,
            population_female_25_65, median_household_income, beauty_spending_index,
            competition_density, market_saturation_score, drive_time_catchment_15min
        ) VALUES
            (medispa_company2_uuid, 'DAL001', '75201', 'Dallas', 'TX', 45000, 11200, 68000.00, 1.25, 8, 0.55, 78000),
            (medispa_company2_uuid, 'DAL002', '75205', 'Dallas', 'TX', 38000, 9500, 72000.00, 1.30, 6, 0.45, 65000),
            (medispa_company2_uuid, 'DAL003', '75219', 'Dallas', 'TX', 42000, 10800, 75000.00, 1.35, 7, 0.50, 71000);
    END IF;
END $$;