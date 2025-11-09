-- Ice Rink Management Platform - Sample Data for Development
-- This file provides demo data for testing and development

-- =====================================================
-- DEMO ORGANIZATION
-- =====================================================
INSERT INTO organizations (id, name, type, address, contact_email, contact_phone)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'University Recreation Center',
  'university',
  '123 Campus Drive, University City, ST 12345',
  'recreation@university.edu',
  '555-0100'
);

-- =====================================================
-- DEMO USERS
-- Note: These users must be created in Supabase Auth first
-- The IDs below should match the Auth user IDs
-- =====================================================

-- Demo Admin User
-- Email: demo@icerink.com, Password: demo123
INSERT INTO users (id, email, full_name, role, organization_id)
VALUES (
  '10000000-0000-0000-0000-000000000001',
  'demo@icerink.com',
  'Demo Admin',
  'admin',
  '00000000-0000-0000-0000-000000000001'
);

-- Demo Ice Technician
INSERT INTO users (id, email, full_name, role, organization_id)
VALUES (
  '10000000-0000-0000-0000-000000000002',
  'tech@icerink.com',
  'John Smith',
  'ice_technician',
  '00000000-0000-0000-0000-000000000001'
);

-- Demo Operations Manager
INSERT INTO users (id, email, full_name, role, organization_id)
VALUES (
  '10000000-0000-0000-0000-000000000003',
  'manager@icerink.com',
  'Sarah Johnson',
  'operations_manager',
  '00000000-0000-0000-0000-000000000001'
);

-- =====================================================
-- DEMO CHECKLIST TEMPLATES
-- =====================================================

-- Morning Opening Checklist
INSERT INTO checklist_templates (id, organization_id, name, type, description, items)
VALUES (
  '20000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Morning Opening Checklist',
  'opening',
  'Complete this checklist before opening the facility to the public',
  '[
    {"id": "1", "text": "Turn on all lights in rink area", "requires_photo": false, "requires_signature": false, "order_index": 0},
    {"id": "2", "text": "Check ice temperature (should be 22-24°F)", "requires_photo": false, "requires_signature": false, "order_index": 1},
    {"id": "3", "text": "Inspect ice surface for cracks or damage", "requires_photo": true, "requires_signature": false, "order_index": 2},
    {"id": "4", "text": "Test emergency lighting system", "requires_photo": false, "requires_signature": false, "order_index": 3},
    {"id": "5", "text": "Check all exit doors are unlocked", "requires_photo": false, "requires_signature": false, "order_index": 4},
    {"id": "6", "text": "Verify first aid kits are stocked", "requires_photo": false, "requires_signature": false, "order_index": 5},
    {"id": "7", "text": "Clean and inspect rental skates", "requires_photo": false, "requires_signature": false, "order_index": 6},
    {"id": "8", "text": "Test PA system", "requires_photo": false, "requires_signature": false, "order_index": 7},
    {"id": "9", "text": "Review daily schedule and staffing", "requires_photo": false, "requires_signature": false, "order_index": 8},
    {"id": "10", "text": "Sign off - facility ready to open", "requires_photo": false, "requires_signature": true, "order_index": 9}
  ]'::jsonb
);

-- Evening Closing Checklist
INSERT INTO checklist_templates (id, organization_id, name, type, description, items)
VALUES (
  '20000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000001',
  'Evening Closing Checklist',
  'closing',
  'Complete this checklist before closing the facility',
  '[
    {"id": "1", "text": "Verify all patrons have exited the building", "requires_photo": false, "requires_signature": false, "order_index": 0},
    {"id": "2", "text": "Resurface ice for final time", "requires_photo": false, "requires_signature": false, "order_index": 1},
    {"id": "3", "text": "Turn off all non-essential lighting", "requires_photo": false, "requires_signature": false, "order_index": 2},
    {"id": "4", "text": "Lock all rental equipment", "requires_photo": false, "requires_signature": false, "order_index": 3},
    {"id": "5", "text": "Secure cash registers and receipts", "requires_photo": false, "requires_signature": false, "order_index": 4},
    {"id": "6", "text": "Lock all external doors", "requires_photo": false, "requires_signature": false, "order_index": 5},
    {"id": "7", "text": "Arm security system", "requires_photo": false, "requires_signature": true, "order_index": 6}
  ]'::jsonb
);

-- Zamboni Maintenance Checklist
INSERT INTO checklist_templates (id, organization_id, name, type, description, items)
VALUES (
  '20000000-0000-0000-0000-000000000003',
  '00000000-0000-0000-0000-000000000001',
  'Zamboni Daily Maintenance',
  'maintenance',
  'Daily maintenance checks for ice resurfacing equipment',
  '[
    {"id": "1", "text": "Check hydraulic fluid level", "requires_photo": false, "requires_signature": false, "order_index": 0},
    {"id": "2", "text": "Inspect blade condition and sharpness", "requires_photo": true, "requires_signature": false, "order_index": 1},
    {"id": "3", "text": "Check water tank level", "requires_photo": false, "requires_signature": false, "order_index": 2},
    {"id": "4", "text": "Inspect auger and conveyor belt", "requires_photo": false, "requires_signature": false, "order_index": 3},
    {"id": "5", "text": "Clean snow tank", "requires_photo": false, "requires_signature": false, "order_index": 4},
    {"id": "6", "text": "Test all lights and signals", "requires_photo": false, "requires_signature": false, "order_index": 5},
    {"id": "7", "text": "Document any issues or repairs needed", "requires_photo": false, "requires_signature": true, "order_index": 6}
  ]'::jsonb
);

-- =====================================================
-- DEMO ICE MEASUREMENTS
-- Sample measurement from yesterday
-- =====================================================
INSERT INTO ice_measurements (organization_id, measured_by, measured_at, avg_depth, min_depth, max_depth, measurements, notes)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  '10000000-0000-0000-0000-000000000002',
  NOW() - INTERVAL '1 day',
  1.25,
  1.10,
  1.40,
  '[
    {"row": 0, "col": 0, "depth": 1.25}, {"row": 0, "col": 1, "depth": 1.22}, {"row": 0, "col": 2, "depth": 1.28},
    {"row": 1, "col": 0, "depth": 1.30}, {"row": 1, "col": 1, "depth": 1.20}, {"row": 1, "col": 2, "depth": 1.25},
    {"row": 2, "col": 0, "depth": 1.18}, {"row": 2, "col": 1, "depth": 1.15}, {"row": 2, "col": 2, "depth": 1.22}
  ]'::jsonb,
  'Ice quality good. Northeast corner slightly thinner than ideal.'
);

-- =====================================================
-- DEMO INCIDENTS
-- Sample incident from last week
-- =====================================================
INSERT INTO incidents (
  organization_id, incident_type, severity, status, incident_datetime, location, description,
  reported_by, injured_party_name, injured_party_age, first_aid_provided, first_aid_details,
  emergency_services_called, immediate_actions_taken
)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Slip/Fall',
  'minor',
  'resolved',
  NOW() - INTERVAL '7 days',
  'Main Rink - Northeast Corner',
  'Adult skater lost balance and fell. Complained of minor wrist pain but able to continue.',
  '10000000-0000-0000-0000-000000000003',
  'Jane Doe',
  28,
  true,
  'Ice pack applied to wrist. Advised to seek medical attention if pain worsens.',
  false,
  'Staff member assisted skater off ice. Completed incident report and provided first aid. Skater declined additional assistance.'
);

-- =====================================================
-- NOTES FOR SETUP
-- =====================================================
-- To use this seed data:
-- 1. Create a Supabase project
-- 2. Run migrations 001 and 002 first
-- 3. Create demo users in Supabase Auth Dashboard with matching IDs
--    - Email: demo@icerink.com, Password: demo123
--    - Email: tech@icerink.com, Password: demo123
--    - Email: manager@icerink.com, Password: demo123
-- 4. Run this seed.sql file
-- 5. Update frontend .env with Supabase credentials
-- 6. Update backend .env with Supabase credentials
