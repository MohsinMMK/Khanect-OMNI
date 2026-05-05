CREATE TABLE IF NOT EXISTS health_timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  event_type VARCHAR(50) NOT NULL CHECK (event_type IN ('visit', 'lab_result', 'medication', 'note', 'vital', 'imaging', 'surgery', 'discharge', 'admission')),
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  provider_name VARCHAR(200),
  department VARCHAR(100),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_timeline_events_patient ON health_timeline_events(patient_id, tenant_id);
CREATE INDEX IF NOT EXISTS idx_timeline_events_date ON health_timeline_events(event_date DESC);
CREATE INDEX IF NOT EXISTS idx_timeline_events_tenant ON health_timeline_events(tenant_id);

CREATE TABLE IF NOT EXISTS appointment_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  patient_id UUID NOT NULL,
  appointment_id UUID,
  reminder_type VARCHAR(50) NOT NULL CHECK (reminder_type IN ('sms', 'email', 'push')),
  status VARCHAR(50) NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'sent', 'delivered', 'failed', 'cancelled')),
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminders_patient ON appointment_reminders(patient_id, tenant_id);
CREATE INDEX IF NOT EXISTS idx_reminders_scheduled ON appointment_reminders(scheduled_at);
CREATE INDEX IF NOT EXISTS idx_reminders_tenant ON appointment_reminders(tenant_id);

CREATE TABLE IF NOT EXISTS health_education_articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL,
  title VARCHAR(300) NOT NULL,
  content TEXT NOT NULL,
  language VARCHAR(10) NOT NULL DEFAULT 'en',
  category VARCHAR(100) NOT NULL,
  tags TEXT[] DEFAULT '{}',
  author VARCHAR(200),
  published_at TIMESTAMP WITH TIME ZONE,
  read_time_minutes INTEGER,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_language ON health_education_articles(language);
CREATE INDEX IF NOT EXISTS idx_articles_category ON health_education_articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_tenant ON health_education_articles(tenant_id);
CREATE INDEX IF NOT EXISTS idx_articles_active ON health_education_articles(is_active) WHERE is_active = TRUE;
