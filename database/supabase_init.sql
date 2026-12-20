-- ==============================================================================
-- COMPLETE IDEMPOTENT SUPABASE INITIALIZATION: SANEF & JOSSYSHIELD
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Organizations
CREATE TABLE IF NOT EXISTS organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(128) NOT NULL,
    organization_type VARCHAR(32) NOT NULL,
    website_domain VARCHAR(128),
    logo_url VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

INSERT INTO organizations (id, slug, name, organization_type, website_domain)
VALUES
    ('11111111-1111-1111-1111-111111111111', 'jossyshield', 'JossyShield Security Services', 'commercial_security', 'sanef-x-joshield.vercel.app'),
    ('22222222-2222-2222-2222-222222222222', 'sanef', 'Safe Neighborhood Foundation', 'ngo', 'safe-neighborhood-foundation.vercel.app')
ON CONFLICT (id) DO NOTHING;

-- 2. Media Library
CREATE TABLE IF NOT EXISTS media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(512) NOT NULL,
    mime_type VARCHAR(128) NOT NULL DEFAULT 'application/octet-stream',
    file_size_bytes BIGINT NOT NULL DEFAULT 0,
    access_level VARCHAR(32) DEFAULT 'public' NOT NULL,
    metadata JSONB,
    ref_id VARCHAR(64),
    title VARCHAR(255),
    description TEXT,
    placement VARCHAR(128) DEFAULT 'General Asset',
    media_type VARCHAR(32) DEFAULT 'Image',
    format VARCHAR(16) DEFAULT 'jpg',
    file_size_label VARCHAR(32),
    uploaded_by VARCHAR(128) DEFAULT 'Operations Desk',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

ALTER TABLE media ADD COLUMN IF NOT EXISTS ref_id VARCHAR(64);
ALTER TABLE media ADD COLUMN IF NOT EXISTS title VARCHAR(255);
ALTER TABLE media ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE media ADD COLUMN IF NOT EXISTS placement VARCHAR(128) DEFAULT 'General Asset';
ALTER TABLE media ADD COLUMN IF NOT EXISTS media_type VARCHAR(32) DEFAULT 'Image';
ALTER TABLE media ADD COLUMN IF NOT EXISTS format VARCHAR(16) DEFAULT 'jpg';
ALTER TABLE media ADD COLUMN IF NOT EXISTS file_size_label VARCHAR(32);
ALTER TABLE media ADD COLUMN IF NOT EXISTS uploaded_by VARCHAR(128) DEFAULT 'Operations Desk';

-- 3. CMS Pages
CREATE TABLE IF NOT EXISTS pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    slug VARCHAR(128) NOT NULL,
    title VARCHAR(255) NOT NULL,
    content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(32) DEFAULT 'Published' NOT NULL,
    ref_id VARCHAR(64),
    editor VARCHAR(128),
    hero_headline TEXT,
    last_updated VARCHAR(32),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_page_org_slug UNIQUE (organization_id, slug)
);

ALTER TABLE pages ADD COLUMN IF NOT EXISTS ref_id VARCHAR(64);
ALTER TABLE pages ADD COLUMN IF NOT EXISTS editor VARCHAR(128);
ALTER TABLE pages ADD COLUMN IF NOT EXISTS hero_headline TEXT;
ALTER TABLE pages ADD COLUMN IF NOT EXISTS last_updated VARCHAR(32);

-- 4. Blog Posts
CREATE TABLE IF NOT EXISTS blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(128) NOT NULL,
    summary TEXT,
    body_html TEXT NOT NULL DEFAULT '',
    category VARCHAR(64) NOT NULL DEFAULT 'General',
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    status VARCHAR(32) DEFAULT 'Published' NOT NULL,
    ref_id VARCHAR(64),
    author_name VARCHAR(128),
    cover_image TEXT,
    read_time VARCHAR(32) DEFAULT '4 min read',
    published_date VARCHAR(32),
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT uq_blog_org_slug UNIQUE (organization_id, slug)
);

ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS ref_id VARCHAR(64);
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS author_name VARCHAR(128);
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS cover_image TEXT;
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS read_time VARCHAR(32) DEFAULT '4 min read';
ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS published_date VARCHAR(32);

-- 5. SANEF Projects & Evidence
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    detailed_description TEXT NOT NULL DEFAULT '',
    category VARCHAR(64) NOT NULL,
    location VARCHAR(128) NOT NULL,
    project_date DATE NOT NULL DEFAULT CURRENT_DATE,
    status VARCHAR(32) DEFAULT 'Published' NOT NULL,
    is_featured BOOLEAN DEFAULT FALSE NOT NULL,
    evidence_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 6. SANEF Partnerships
CREATE TABLE IF NOT EXISTS partnerships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    profile_summary TEXT NOT NULL,
    website_url VARCHAR(255),
    partnership_period VARCHAR(64),
    partnership_type VARCHAR(64),
    contributions_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 7. Events
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    event_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    location VARCHAR(255) NOT NULL,
    registration_url VARCHAR(512),
    status VARCHAR(32) DEFAULT 'Upcoming' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 8. Donations Ledger
CREATE TABLE IF NOT EXISTS donations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    ref_id VARCHAR(64),
    donor_name VARCHAR(255) NOT NULL,
    campaign VARCHAR(255) NOT NULL,
    amount VARCHAR(64) NOT NULL,
    method VARCHAR(64) DEFAULT 'Bank Transfer',
    donation_date VARCHAR(32),
    status VARCHAR(32) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 9. Contact Submissions / Enquiries
CREATE TABLE IF NOT EXISTS contact_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name VARCHAR(128) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(32),
    subject VARCHAR(255),
    message TEXT NOT NULL DEFAULT '',
    status VARCHAR(32) DEFAULT 'New' NOT NULL,
    ref_id VARCHAR(64),
    organisation VARCHAR(128),
    channel VARCHAR(64) DEFAULT 'Web Form',
    assigned_to VARCHAR(128),
    received_date VARCHAR(32),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS ref_id VARCHAR(64);
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS organisation VARCHAR(128);
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS channel VARCHAR(64) DEFAULT 'Web Form';
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(128);
ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS received_date VARCHAR(32);

-- 10. JossyShield Services
CREATE TABLE IF NOT EXISTS services (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    category VARCHAR(64) NOT NULL,
    title VARCHAR(128) NOT NULL,
    description TEXT NOT NULL,
    scope TEXT NOT NULL DEFAULT '',
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 11. Marketplace Requests
CREATE TABLE IF NOT EXISTS marketplace_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    reference_number VARCHAR(32) NOT NULL UNIQUE,
    service_type VARCHAR(64) NOT NULL,
    client_name VARCHAR(128) NOT NULL,
    company_name VARCHAR(128),
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    location VARCHAR(255) NOT NULL,
    details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(32) DEFAULT 'new' NOT NULL,
    internal_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 12. Jobs / Vacancies
CREATE TABLE IF NOT EXISTS jobs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    title VARCHAR(128) NOT NULL,
    role_description TEXT NOT NULL,
    requirements TEXT NOT NULL DEFAULT '',
    deadline DATE,
    location VARCHAR(128) NOT NULL,
    status VARCHAR(32) DEFAULT 'open' NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 13. Job Applications
CREATE TABLE IF NOT EXISTS job_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
    applicant_name VARCHAR(128) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    experience_years INT NOT NULL DEFAULT 1,
    pipeline_status VARCHAR(32) DEFAULT 'new' NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 14. Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    client_name VARCHAR(128) NOT NULL,
    client_title VARCHAR(128),
    quote TEXT NOT NULL,
    rating INT DEFAULT 5 NOT NULL,
    is_approved BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 15. Platform Users
CREATE TABLE IF NOT EXISTS platform_users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(128) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role_title VARCHAR(128) NOT NULL,
    org_scope VARCHAR(128) NOT NULL,
    status VARCHAR(32) DEFAULT 'Active' NOT NULL,
    last_active VARCHAR(64) DEFAULT 'Just now',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 16. Public Storage Bucket for Media Library Uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Public Read Media'
  ) THEN
    CREATE POLICY "Public Read Media" ON storage.objects FOR SELECT USING (bucket_id = 'media');
  END IF;
END $$;
