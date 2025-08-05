-- Real-time Collaboration Features Migration
-- This migration adds support for Priority 3 features:
-- - Real-time collaboration on financial models
-- - Comments and annotations
-- - User presence tracking
-- - Notifications system
-- - Custom reports and scheduled reports

-- 1. Document Comments Table
CREATE TABLE public.document_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL,
    document_type TEXT NOT NULL, -- 'financial_model', 'deal', 'report', etc.
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    user_name TEXT NOT NULL,
    content TEXT NOT NULL,
    position_data JSONB, -- For position-specific comments (cell references, etc.)
    is_resolved BOOLEAN DEFAULT false,
    thread_id UUID, -- For threaded conversations
    replied_to UUID REFERENCES public.document_comments(id),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 2. Document Versions for Collaboration History
CREATE TABLE public.document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL,
    document_type TEXT NOT NULL,
    version_number INTEGER NOT NULL,
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    changes JSONB NOT NULL, -- Diff of changes made
    change_summary TEXT,
    is_autosave BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 3. Real-time Document Sessions
CREATE TABLE public.document_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL,
    document_type TEXT NOT NULL,
    user_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    session_data JSONB, -- Current cursor position, selections, etc.
    is_editing BOOLEAN DEFAULT false,
    last_activity TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 4. Notifications System
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    notification_type TEXT NOT NULL, -- 'comment', 'edit', 'mention', 'assignment', etc.
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    related_document_id UUID,
    related_document_type TEXT,
    action_url TEXT,
    is_read BOOLEAN DEFAULT false,
    is_dismissed BOOLEAN DEFAULT false,
    priority TEXT DEFAULT 'normal', -- 'low', 'normal', 'high', 'urgent'
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 5. Custom Reports
CREATE TABLE public.custom_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    created_by UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    report_type TEXT NOT NULL, -- 'deal_analysis', 'portfolio_summary', 'financial_model', etc.
    configuration JSONB NOT NULL, -- Report structure, filters, formatting
    data_sources JSONB, -- Which tables/views to pull data from
    visualization_config JSONB, -- Chart types, layouts, etc.
    is_public BOOLEAN DEFAULT false,
    is_template BOOLEAN DEFAULT false,
    tags TEXT[],
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 6. Scheduled Reports
CREATE TABLE public.scheduled_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.custom_reports(id) ON DELETE CASCADE,
    created_by UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    schedule_name TEXT NOT NULL,
    cron_expression TEXT NOT NULL, -- For scheduling (e.g., '0 9 * * MON' for Monday 9 AM)
    recipient_emails TEXT[] NOT NULL,
    output_format TEXT DEFAULT 'pdf', -- 'pdf', 'excel', 'csv'
    is_active BOOLEAN DEFAULT true,
    last_run_at TIMESTAMPTZ,
    next_run_at TIMESTAMPTZ,
    run_count INTEGER DEFAULT 0,
    failure_count INTEGER DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 7. Report Generations (History of generated reports)
CREATE TABLE public.report_generations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.custom_reports(id) ON DELETE CASCADE,
    scheduled_report_id UUID REFERENCES public.scheduled_reports(id) ON DELETE SET NULL,
    generated_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    generation_type TEXT NOT NULL, -- 'manual', 'scheduled'
    output_format TEXT NOT NULL,
    file_path TEXT, -- Path to generated file in storage
    file_size BIGINT,
    generation_time_ms INTEGER,
    status TEXT DEFAULT 'generating', -- 'generating', 'completed', 'failed'
    error_message TEXT,
    parameters JSONB, -- Parameters used for generation
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- 8. Financial Model Cells (for detailed collaboration)
CREATE TABLE public.financial_model_cells (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_id UUID NOT NULL, -- References deals table or separate models table
    cell_reference TEXT NOT NULL, -- e.g., 'A1', 'B25'
    value TEXT,
    formula TEXT,
    cell_type TEXT DEFAULT 'text', -- 'text', 'number', 'formula', 'date'
    formatting JSONB, -- Font, color, borders, etc.
    validation_rules JSONB, -- Data validation rules
    locked BOOLEAN DEFAULT false,
    last_modified_by UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
    last_modified_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(model_id, cell_reference)
);

-- Create indexes for performance
CREATE INDEX idx_document_comments_document ON public.document_comments(document_id, document_type);
CREATE INDEX idx_document_comments_user ON public.document_comments(user_id);
CREATE INDEX idx_document_comments_created ON public.document_comments(created_at DESC);

CREATE INDEX idx_document_versions_document ON public.document_versions(document_id, document_type);
CREATE INDEX idx_document_versions_user ON public.document_versions(user_id);
CREATE INDEX idx_document_versions_version ON public.document_versions(document_id, version_number DESC);

CREATE INDEX idx_document_sessions_document ON public.document_sessions(document_id, document_type);
CREATE INDEX idx_document_sessions_user ON public.document_sessions(user_id);
CREATE INDEX idx_document_sessions_activity ON public.document_sessions(last_activity DESC);

CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_id, is_read, created_at DESC);
CREATE INDEX idx_notifications_type ON public.notifications(notification_type);
CREATE INDEX idx_notifications_expires ON public.notifications(expires_at) WHERE expires_at IS NOT NULL;

CREATE INDEX idx_custom_reports_created_by ON public.custom_reports(created_by);
CREATE INDEX idx_custom_reports_type ON public.custom_reports(report_type);
CREATE INDEX idx_custom_reports_public ON public.custom_reports(is_public) WHERE is_public = true;

CREATE INDEX idx_scheduled_reports_active ON public.scheduled_reports(is_active, next_run_at) WHERE is_active = true;
CREATE INDEX idx_scheduled_reports_report ON public.scheduled_reports(report_id);

CREATE INDEX idx_report_generations_report ON public.report_generations(report_id, created_at DESC);
CREATE INDEX idx_report_generations_status ON public.report_generations(status);

CREATE INDEX idx_financial_model_cells_model ON public.financial_model_cells(model_id);
CREATE INDEX idx_financial_model_cells_modified ON public.financial_model_cells(last_modified_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.document_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheduled_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_model_cells ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Document Comments: Users can see comments on documents they have access to
CREATE POLICY "Users can view document comments"
ON public.document_comments FOR SELECT
USING (true); -- TODO: Add proper access control based on document permissions

CREATE POLICY "Users can create document comments"
ON public.document_comments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own comments"
ON public.document_comments FOR UPDATE
USING (auth.uid() = user_id);

-- Notifications: Users can only see their own notifications
CREATE POLICY "Users can view their own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = recipient_id);

CREATE POLICY "Users can update their own notifications"
ON public.notifications FOR UPDATE
USING (auth.uid() = recipient_id);

-- Custom Reports: Users can see public reports and their own reports
CREATE POLICY "Users can view accessible reports"
ON public.custom_reports FOR SELECT
USING (is_public = true OR auth.uid() = created_by);

CREATE POLICY "Users can create reports"
ON public.custom_reports FOR INSERT
WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Users can update their own reports"
ON public.custom_reports FOR UPDATE
USING (auth.uid() = created_by);

-- Financial Model Cells: Basic access (TODO: enhance with proper model permissions)
CREATE POLICY "Users can view financial model cells"
ON public.financial_model_cells FOR SELECT
USING (true); -- TODO: Add proper model access control

CREATE POLICY "Users can modify financial model cells"
ON public.financial_model_cells FOR ALL
USING (true); -- TODO: Add proper model access control

-- Functions for real-time features

-- Function to update document session activity
CREATE OR REPLACE FUNCTION update_document_session_activity()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_activity = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update session activity
CREATE TRIGGER update_document_session_activity_trigger
    BEFORE UPDATE ON public.document_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_document_session_activity();

-- Function to clean up old sessions
CREATE OR REPLACE FUNCTION cleanup_old_document_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM public.document_sessions 
    WHERE last_activity < NOW() - INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Function to calculate next run time for scheduled reports
CREATE OR REPLACE FUNCTION calculate_next_run_time(cron_expr TEXT)
RETURNS TIMESTAMPTZ AS $$
BEGIN
    -- This is a simplified version - in production, use a proper cron parser
    -- For now, just add 24 hours for daily reports
    RETURN NOW() + INTERVAL '24 hours';
END;
$$ LANGUAGE plpgsql;

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
    p_recipient_id UUID,
    p_sender_id UUID,
    p_type TEXT,
    p_title TEXT,
    p_message TEXT,
    p_document_id UUID DEFAULT NULL,
    p_document_type TEXT DEFAULT NULL,
    p_action_url TEXT DEFAULT NULL,
    p_priority TEXT DEFAULT 'normal'
)
RETURNS UUID AS $$
DECLARE
    notification_id UUID;
BEGIN
    INSERT INTO public.notifications (
        recipient_id, sender_id, notification_type, title, message,
        related_document_id, related_document_type, action_url, priority
    ) VALUES (
        p_recipient_id, p_sender_id, p_type, p_title, p_message,
        p_document_id, p_document_type, p_action_url, p_priority
    ) RETURNING id INTO notification_id;
    
    RETURN notification_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;