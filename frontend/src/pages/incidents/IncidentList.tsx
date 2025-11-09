import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';
import { format } from 'date-fns';

interface Incident {
  id: string;
  incident_type: string;
  severity: string;
  incident_datetime: string;
  location: string;
  description: string;
  status: string;
  reported_by_name: string;
}

const severityColors = {
  minor: 'bg-green-100 text-green-800',
  moderate: 'bg-yellow-100 text-yellow-800',
  serious: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

const statusColors = {
  open: 'bg-blue-100 text-blue-800',
  investigating: 'bg-purple-100 text-purple-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
};

export default function IncidentList() {
  const { profile } = useAuthStore();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadIncidents();
  }, [profile, filter]);

  const loadIncidents = async () => {
    if (!profile?.organization_id) return;

    setIsLoading(true);
    try {
      const params: any = { sort: 'incident_datetime:desc' };
      if (filter !== 'all') {
        params.status = filter;
      }

      const response = await apiEndpoints.incidents.getAll(
        profile.organization_id,
        params
      );
      setIncidents(response.data.data || []);
    } catch (error) {
      console.error('Error loading incidents:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Incident Reports</h1>
          <p className="text-sm text-gray-600 mt-1">
            View and manage all incident reports
          </p>
        </div>
        <Link to="/incidents/new" className="btn-primary px-4 py-2">
          + Report Incident
        </Link>
      </div>

      {/* Filters and Stats */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Filters</h2>
          <div className="flex gap-2">
            {['all', 'open', 'investigating', 'resolved', 'closed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">
              {incidents.filter((i) => i.status === 'open').length}
            </p>
            <p className="text-sm text-gray-600">Open</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {incidents.filter((i) => i.status === 'investigating').length}
            </p>
            <p className="text-sm text-gray-600">Investigating</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {incidents.filter((i) => i.status === 'resolved').length}
            </p>
            <p className="text-sm text-gray-600">Resolved</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-600">
              {incidents.filter((i) => i.status === 'closed').length}
            </p>
            <p className="text-sm text-gray-600">Closed</p>
          </div>
        </div>
      </div>

      {/* Incidents List */}
      {isLoading ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">Loading incidents...</p>
        </div>
      ) : incidents.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">No incidents found</p>
          <Link to="/incidents/new" className="btn-primary mt-4 inline-block">
            Report First Incident
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((incident) => (
            <Link
              key={incident.id}
              to={`/incidents/${incident.id}`}
              className="card p-6 block hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {incident.incident_type}
                    </h3>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        severityColors[incident.severity as keyof typeof severityColors]
                      }`}
                    >
                      {incident.severity}
                    </span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColors[incident.status as keyof typeof statusColors]
                      }`}
                    >
                      {incident.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-700 mb-2">
                    {incident.description.substring(0, 150)}
                    {incident.description.length > 150 && '...'}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span>
                      📍 {incident.location}
                    </span>
                    <span>
                      📅 {format(new Date(incident.incident_datetime), 'MMM d, yyyy h:mm a')}
                    </span>
                    <span>
                      👤 {incident.reported_by_name}
                    </span>
                  </div>
                </div>

                <div className="ml-4">
                  <svg
                    className="w-5 h-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
