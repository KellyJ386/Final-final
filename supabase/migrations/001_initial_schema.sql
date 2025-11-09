-- Ice Rink Management Platform - Initial Schema Migration
-- Phase 1: Core Operations (Ice Depth, Incidents, Checklists)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ORGANIZATIONS TABLE
-- Multi-tenant organization management
-- =====================================================
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('university', 'municipal', 'private', 'multi_sport')),
  address TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- USERS TABLE
-- User accounts with role-based access
-- =====================================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'facility_director', 'operations_manager', 'ice_technician', 'supervisor', 'staff')),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_organization ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);

-- =====================================================
-- ICE MEASUREMENTS TABLE
-- Track ice depth measurements across rink surface
-- =====================================================
CREATE TABLE ice_measurements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  measured_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  measured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  avg_depth NUMERIC(5,2) NOT NULL,
  min_depth NUMERIC(5,2) NOT NULL,
  max_depth NUMERIC(5,2) NOT NULL,
  measurements JSONB NOT NULL, -- Array of {row, col, depth} objects
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ice_measurements_org ON ice_measurements(organization_id);
CREATE INDEX idx_ice_measurements_date ON ice_measurements(measured_at DESC);
CREATE INDEX idx_ice_measurements_measured_by ON ice_measurements(measured_by);

-- =====================================================
-- INCIDENTS TABLE
-- Comprehensive incident and accident reporting
-- =====================================================
CREATE TABLE incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  incident_type TEXT NOT NULL CHECK (incident_type IN ('Slip/Fall', 'Collision', 'Equipment Injury', 'Medical Emergency', 'Property Damage', 'Near Miss', 'Other')),
  severity TEXT NOT NULL CHECK (severity IN ('minor', 'moderate', 'serious', 'critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
  incident_datetime TIMESTAMPTZ NOT NULL,
  location TEXT NOT NULL,
  description TEXT NOT NULL,
  reported_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,

  -- Injured party information
  injured_party_name TEXT,
  injured_party_age INTEGER,
  injured_party_contact TEXT,

  -- Witness information
  witness_name TEXT,
  witness_contact TEXT,
  witness_statement TEXT,

  -- Response details
  first_aid_provided BOOLEAN DEFAULT false,
  first_aid_details TEXT,
  emergency_services_called BOOLEAN DEFAULT false,
  emergency_services_details TEXT,
  immediate_actions_taken TEXT,

  -- Attachments
  photos TEXT[], -- Array of storage URLs

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_incidents_org ON incidents(organization_id);
CREATE INDEX idx_incidents_date ON incidents(incident_datetime DESC);
CREATE INDEX idx_incidents_status ON incidents(status);
CREATE INDEX idx_incidents_severity ON incidents(severity);
CREATE INDEX idx_incidents_reported_by ON incidents(reported_by);

-- =====================================================
-- CHECKLIST TEMPLATES TABLE
-- Reusable checklist templates
-- =====================================================
CREATE TABLE checklist_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('opening', 'closing', 'maintenance', 'safety', 'event', 'other')),
  description TEXT,
  items JSONB NOT NULL, -- Array of {id, text, requires_photo, requires_signature, order_index}
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_checklist_templates_org ON checklist_templates(organization_id);
CREATE INDEX idx_checklist_templates_type ON checklist_templates(type);

-- =====================================================
-- CHECKLIST EXECUTIONS TABLE
-- Individual checklist completion records
-- =====================================================
CREATE TABLE checklist_executions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  template_id UUID NOT NULL REFERENCES checklist_templates(id) ON DELETE RESTRICT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  started_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  signature TEXT, -- Base64 encoded signature or signature URL
  items JSONB NOT NULL, -- Array of checklist items with completion status
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_checklist_executions_org ON checklist_executions(organization_id);
CREATE INDEX idx_checklist_executions_template ON checklist_executions(template_id);
CREATE INDEX idx_checklist_executions_status ON checklist_executions(status);
CREATE INDEX idx_checklist_executions_started_at ON checklist_executions(started_at DESC);
CREATE INDEX idx_checklist_executions_started_by ON checklist_executions(started_by);

-- =====================================================
-- UPDATED_AT TRIGGER FUNCTION
-- Automatically update updated_at timestamp
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_organizations_updated_at BEFORE UPDATE ON organizations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON incidents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_checklist_templates_updated_at BEFORE UPDATE ON checklist_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_checklist_executions_updated_at BEFORE UPDATE ON checklist_executions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
