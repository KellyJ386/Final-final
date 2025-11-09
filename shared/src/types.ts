// User and Authentication Types
export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export type UserRole =
  | 'admin'
  | 'facility_director'
  | 'operations_manager'
  | 'ice_technician'
  | 'supervisor'
  | 'staff';

// Organization Types
export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  address?: string;
  contact_email?: string;
  contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export type OrganizationType =
  | 'university'
  | 'municipal'
  | 'private'
  | 'multi_sport';

// Ice Depth Measurement Types
export interface IceMeasurement {
  id: string;
  organization_id: string;
  measured_by: string;
  measured_by_name?: string;
  measured_at: string;
  avg_depth: number;
  min_depth: number;
  max_depth: number;
  notes?: string;
  measurements: IceMeasurementPoint[];
  created_at: string;
}

export interface IceMeasurementPoint {
  row: number;
  col: number;
  depth: number | null;
}

export interface CreateIceMeasurementRequest {
  organization_id: string;
  measured_by: string;
  measurements: IceMeasurementPoint[];
  notes?: string;
  avg_depth: number;
  min_depth: number;
  max_depth: number;
}

// Incident Reporting Types
export interface Incident {
  id: string;
  organization_id: string;
  incident_type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  incident_datetime: string;
  location: string;
  description: string;
  reported_by: string;
  reported_by_name?: string;
  injured_party_name?: string;
  injured_party_age?: number;
  injured_party_contact?: string;
  witness_name?: string;
  witness_contact?: string;
  witness_statement?: string;
  first_aid_provided: boolean;
  first_aid_details?: string;
  emergency_services_called: boolean;
  emergency_services_details?: string;
  immediate_actions_taken?: string;
  photos?: string[];
  created_at: string;
  updated_at: string;
}

export type IncidentType =
  | 'slip_fall'
  | 'collision'
  | 'equipment_injury'
  | 'medical_emergency'
  | 'property_damage'
  | 'near_miss'
  | 'other';

export type IncidentSeverity = 'minor' | 'moderate' | 'serious' | 'critical';

export type IncidentStatus = 'open' | 'investigating' | 'resolved' | 'closed';

export interface CreateIncidentRequest {
  organization_id: string;
  reported_by: string;
  incident_type: string;
  severity: string;
  incident_datetime: string;
  location: string;
  description: string;
  injured_party_name?: string;
  injured_party_age?: string;
  injured_party_contact?: string;
  witness_name?: string;
  witness_contact?: string;
  witness_statement?: string;
  first_aid_provided: boolean;
  first_aid_details?: string;
  emergency_services_called: boolean;
  emergency_services_details?: string;
  immediate_actions_taken?: string;
}

// Checklist Types
export interface ChecklistTemplate {
  id: string;
  organization_id: string;
  name: string;
  type: ChecklistType;
  description?: string;
  items: ChecklistTemplateItem[];
  created_at: string;
  updated_at: string;
}

export interface ChecklistTemplateItem {
  id: string;
  text: string;
  requires_photo: boolean;
  requires_signature: boolean;
  order_index: number;
}

export type ChecklistType =
  | 'opening'
  | 'closing'
  | 'maintenance'
  | 'safety'
  | 'event'
  | 'other';

export interface ChecklistExecution {
  id: string;
  organization_id: string;
  template_id: string;
  template_name?: string;
  template_description?: string;
  template_type?: ChecklistType;
  status: ChecklistStatus;
  started_by: string;
  started_by_name?: string;
  started_at: string;
  completed_at?: string;
  signature?: string;
  items: ChecklistExecutionItem[];
  created_at: string;
  updated_at: string;
}

export interface ChecklistExecutionItem {
  id: string;
  text: string;
  requires_photo: boolean;
  requires_signature: boolean;
  order_index: number;
  completed: boolean;
  notes?: string;
  photo_url?: string;
}

export type ChecklistStatus = 'pending' | 'in_progress' | 'completed';

export interface CreateChecklistExecutionRequest {
  organization_id: string;
  template_id: string;
  started_by: string;
}

export interface CompleteChecklistExecutionRequest {
  signature: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Query Parameters
export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  filter?: Record<string, any>;
}
