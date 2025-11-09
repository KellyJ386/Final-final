-- Ice Rink Management Platform - Row Level Security Policies
-- Enforce multi-tenant data isolation

-- =====================================================
-- ENABLE RLS ON ALL TABLES
-- =====================================================
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE ice_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_executions ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- HELPER FUNCTION: Get current user's organization
-- =====================================================
CREATE OR REPLACE FUNCTION get_user_organization_id()
RETURNS UUID AS $$
  SELECT organization_id FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER;

-- =====================================================
-- ORGANIZATIONS POLICIES
-- Users can only see their own organization
-- =====================================================
CREATE POLICY "Users can view their own organization"
  ON organizations FOR SELECT
  USING (id = get_user_organization_id());

CREATE POLICY "Only admins can update organizations"
  ON organizations FOR UPDATE
  USING (
    id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- =====================================================
-- USERS POLICIES
-- Users can view members of their organization
-- =====================================================
CREATE POLICY "Users can view organization members"
  ON users FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Admins can manage organization users"
  ON users FOR ALL
  USING (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'facility_director'))
  );

-- =====================================================
-- ICE MEASUREMENTS POLICIES
-- Organization-scoped access
-- =====================================================
CREATE POLICY "Users can view organization ice measurements"
  ON ice_measurements FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "Ice technicians can create measurements"
  ON ice_measurements FOR INSERT
  WITH CHECK (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('ice_technician', 'operations_manager', 'facility_director', 'admin'))
  );

CREATE POLICY "Admins can delete measurements"
  ON ice_measurements FOR DELETE
  USING (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('admin', 'facility_director'))
  );

-- =====================================================
-- INCIDENTS POLICIES
-- Organization-scoped access with role-based updates
-- =====================================================
CREATE POLICY "Users can view organization incidents"
  ON incidents FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "Staff can create incidents"
  ON incidents FOR INSERT
  WITH CHECK (organization_id = get_user_organization_id());

CREATE POLICY "Managers can update incidents"
  ON incidents FOR UPDATE
  USING (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('supervisor', 'operations_manager', 'facility_director', 'admin'))
  );

-- =====================================================
-- CHECKLIST TEMPLATES POLICIES
-- Organization-scoped with role-based management
-- =====================================================
CREATE POLICY "Users can view organization templates"
  ON checklist_templates FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "Managers can create templates"
  ON checklist_templates FOR INSERT
  WITH CHECK (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('operations_manager', 'facility_director', 'admin'))
  );

CREATE POLICY "Managers can update templates"
  ON checklist_templates FOR UPDATE
  USING (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('operations_manager', 'facility_director', 'admin'))
  );

CREATE POLICY "Managers can delete templates"
  ON checklist_templates FOR DELETE
  USING (
    organization_id = get_user_organization_id() AND
    EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('operations_manager', 'facility_director', 'admin'))
  );

-- =====================================================
-- CHECKLIST EXECUTIONS POLICIES
-- Organization-scoped with execution tracking
-- =====================================================
CREATE POLICY "Users can view organization executions"
  ON checklist_executions FOR SELECT
  USING (organization_id = get_user_organization_id());

CREATE POLICY "Staff can create executions"
  ON checklist_executions FOR INSERT
  WITH CHECK (organization_id = get_user_organization_id());

CREATE POLICY "Users can update their own executions"
  ON checklist_executions FOR UPDATE
  USING (
    organization_id = get_user_organization_id() AND
    (started_by = auth.uid() OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role IN ('supervisor', 'operations_manager', 'facility_director', 'admin')))
  );
