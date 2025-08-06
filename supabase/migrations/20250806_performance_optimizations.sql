-- Phase 1: Database Performance Optimizations
-- Composite indexes for common query patterns

-- Deal management indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_deals_tenant_status_created 
ON deals(tenant_id, status, created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_deals_tenant_type_updated
ON deals(tenant_id, deal_type, updated_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_deals_search_optimization
ON deals USING gin(to_tsvector('english', company_name || ' ' || COALESCE(description, '')));

-- Workflow optimization indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_active_workflow_instances 
ON workflow_instances(tenant_id, status, created_at DESC) 
WHERE status = 'active';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_workflow_steps_instance_order
ON workflow_steps(instance_id, step_order, status);

-- Analytics and reporting indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_tenant_time
ON analytics_events(tenant_id, created_at DESC);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_analytics_events_type_time
ON analytics_events(event_type, created_at DESC);

-- Medispa specific indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_medispa_operations_reporting 
ON medispa_operations(company_id, reporting_period) 
INCLUDE (treatments_performed, revenue, patient_count);

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_medispa_treatments_patient_date
ON medispa_treatments(patient_id, treatment_date DESC);

-- User and tenant optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_users_tenant_role_active
ON users(tenant_id, role, is_active) 
WHERE is_active = true;

-- Financial data optimization
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_financial_models_deal_version
ON financial_models(deal_id, version DESC);

-- Time-based partitioning for analytics data
CREATE TABLE IF NOT EXISTS analytics_events_partitioned (
    id UUID DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    event_type TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    data JSONB,
    PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

-- Create monthly partitions for current and next year
CREATE TABLE IF NOT EXISTS analytics_events_2025_01 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-01-01') TO ('2025-02-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_02 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-02-01') TO ('2025-03-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_03 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-03-01') TO ('2025-04-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_04 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-04-01') TO ('2025-05-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_05 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-05-01') TO ('2025-06-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_06 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-06-01') TO ('2025-07-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_07 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-07-01') TO ('2025-08-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_08 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-08-01') TO ('2025-09-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_09 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-09-01') TO ('2025-10-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_10 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-10-01') TO ('2025-11-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_11 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-11-01') TO ('2025-12-01');

CREATE TABLE IF NOT EXISTS analytics_events_2025_12 PARTITION OF analytics_events_partitioned
FOR VALUES FROM ('2025-12-01') TO ('2026-01-01');

-- Add indexes to partitioned tables
CREATE INDEX IF NOT EXISTS idx_analytics_events_partitioned_tenant
ON analytics_events_partitioned(tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_partitioned_type
ON analytics_events_partitioned(event_type, created_at DESC);

-- Connection monitoring and optimization
CREATE OR REPLACE FUNCTION monitor_connection_usage()
RETURNS TABLE(
    database_name text,
    active_connections integer,
    max_connections integer,
    connection_usage_percent numeric
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        current_database() as database_name,
        (SELECT count(*) FROM pg_stat_activity WHERE state = 'active')::integer as active_connections,
        (SELECT setting::integer FROM pg_settings WHERE name = 'max_connections') as max_connections,
        (SELECT round((count(*)::numeric / setting::numeric) * 100, 2) 
         FROM pg_stat_activity, pg_settings 
         WHERE pg_settings.name = 'max_connections' AND pg_stat_activity.state = 'active') as connection_usage_percent;
END;
$$ LANGUAGE plpgsql;

-- Query performance monitoring
CREATE OR REPLACE VIEW slow_queries AS
SELECT 
    query,
    calls,
    total_time,
    mean_time,
    rows,
    100.0 * shared_blks_hit / nullif(shared_blks_hit + shared_blks_read, 0) AS hit_percent
FROM pg_stat_statements
WHERE calls > 100
ORDER BY mean_time DESC
LIMIT 20;