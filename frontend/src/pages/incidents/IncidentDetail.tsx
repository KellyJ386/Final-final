import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiEndpoints } from '../../lib/api';
import { format } from 'date-fns';

interface IncidentDetail {
  id: string;
  incident_type: string;
  severity: string;
  incident_datetime: string;
  location: string;
  description: string;
  status: string;
  reported_by_name: string;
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
  created_at: string;
}

const severityColors = {
  minor: 'bg-green-100 text-green-800',
  moderate: 'bg-yellow-100 text-yellow-800',
  serious: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const statusOptions = ['open', 'investigating', 'resolved', 'closed'];

export default function IncidentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [incident, setIncident] = useState<IncidentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  useEffect(() => {
    loadIncident();
  }, [id]);

  const loadIncident = async () => {
    if (!id) return;

    setIsLoading(true);
    try {
      const response = await apiEndpoints.incidents.getById(id);
      setIncident(response.data);
    } catch (error) {
      console.error('Error loading incident:', error);
      alert('Failed to load incident details');
      navigate('/incidents');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!id || !incident) return;

    setIsUpdatingStatus(true);
    try {
      await apiEndpoints.incidents.updateStatus(id, newStatus);
      setIncident({ ...incident, status: newStatus });
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-600">Loading incident details...</p>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="card p-12 text-center">
        <p className="text-gray-600">Incident not found</p>
        <Link to="/incidents" className="btn-primary mt-4 inline-block">
          Back to Incidents
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link
            to="/incidents"
            className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block"
          >
            ← Back to Incidents
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Incident Report</h1>
          <p className="text-sm text-gray-600 mt-1">
            Reported {format(new Date(incident.created_at), 'MMMM d, yyyy')} by{' '}
            {incident.reported_by_name}
          </p>
        </div>
      </div>

      {/* Status and Severity */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Severity</p>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  severityColors[incident.severity as keyof typeof severityColors]
                }`}
              >
                {incident.severity}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <select
                value={incident.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={isUpdatingStatus}
                className="input text-sm"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="text-right">
            <p className="text-sm text-gray-600">Incident ID</p>
            <p className="text-sm font-mono">{incident.id.slice(0, 8)}</p>
          </div>
        </div>
      </div>

      {/* Basic Information */}
      <div className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Incident Information</h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Type</p>
            <p className="text-base font-medium">{incident.incident_type}</p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Date & Time</p>
            <p className="text-base font-medium">
              {format(new Date(incident.incident_datetime), 'MMMM d, yyyy h:mm a')}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm text-gray-600">Location</p>
          <p className="text-base font-medium">{incident.location}</p>
        </div>

        <div>
          <p className="text-sm text-gray-600">Description</p>
          <p className="text-base text-gray-900 whitespace-pre-wrap">
            {incident.description}
          </p>
        </div>
      </div>

      {/* Injured Party */}
      {incident.injured_party_name && (
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Injured Party</h2>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="text-base font-medium">{incident.injured_party_name}</p>
            </div>

            {incident.injured_party_age && (
              <div>
                <p className="text-sm text-gray-600">Age</p>
                <p className="text-base font-medium">{incident.injured_party_age}</p>
              </div>
            )}

            {incident.injured_party_contact && (
              <div>
                <p className="text-sm text-gray-600">Contact</p>
                <p className="text-base font-medium">{incident.injured_party_contact}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Witness Information */}
      {incident.witness_name && (
        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Witness Information</h2>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Name</p>
              <p className="text-base font-medium">{incident.witness_name}</p>
            </div>

            {incident.witness_contact && (
              <div>
                <p className="text-sm text-gray-600">Contact</p>
                <p className="text-base font-medium">{incident.witness_contact}</p>
              </div>
            )}
          </div>

          {incident.witness_statement && (
            <div>
              <p className="text-sm text-gray-600">Statement</p>
              <p className="text-base text-gray-900 whitespace-pre-wrap">
                {incident.witness_statement}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Response Actions */}
      <div className="card p-6 space-y-4">
        <h2 className="text-lg font-semibold text-gray-900">Response and Actions</h2>

        <div className="space-y-3">
          <div className="flex items-start gap-2">
            <div className={`w-5 h-5 rounded ${incident.first_aid_provided ? 'bg-green-500' : 'bg-gray-300'} flex items-center justify-center text-white text-xs`}>
              {incident.first_aid_provided && '✓'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">First Aid Provided</p>
              {incident.first_aid_provided && incident.first_aid_details && (
                <p className="text-sm text-gray-600 mt-1">{incident.first_aid_details}</p>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <div className={`w-5 h-5 rounded ${incident.emergency_services_called ? 'bg-red-500' : 'bg-gray-300'} flex items-center justify-center text-white text-xs`}>
              {incident.emergency_services_called && '✓'}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">Emergency Services Called</p>
              {incident.emergency_services_called && incident.emergency_services_details && (
                <p className="text-sm text-gray-600 mt-1">
                  {incident.emergency_services_details}
                </p>
              )}
            </div>
          </div>
        </div>

        {incident.immediate_actions_taken && (
          <div>
            <p className="text-sm text-gray-600">Immediate Actions Taken</p>
            <p className="text-base text-gray-900 whitespace-pre-wrap mt-1">
              {incident.immediate_actions_taken}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
