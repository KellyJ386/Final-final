import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';
import { format } from 'date-fns';

interface ChecklistExecution {
  id: string;
  template_name: string;
  template_type: string;
  status: string;
  started_at: string;
  completed_at?: string;
  started_by_name: string;
  completion_percentage: number;
}

interface ChecklistTemplate {
  id: string;
  name: string;
  type: string;
  description: string;
  items_count: number;
}

const statusColors = {
  pending: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
};

export default function ChecklistDashboard() {
  const { profile } = useAuthStore();
  const [executions, setExecutions] = useState<ChecklistExecution[]>([]);
  const [templates, setTemplates] = useState<ChecklistTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadData();
  }, [profile, filter]);

  const loadData = async () => {
    if (!profile?.organization_id) return;

    setIsLoading(true);
    try {
      const [executionsRes, templatesRes] = await Promise.all([
        apiEndpoints.checklists.getExecutions(profile.organization_id, {
          status: filter === 'all' ? undefined : filter,
          limit: 20,
          sort: 'started_at:desc',
        }),
        apiEndpoints.checklists.getTemplates(profile.organization_id),
      ]);

      setExecutions(executionsRes.data.data || []);
      setTemplates(templatesRes.data || []);
    } catch (error) {
      console.error('Error loading checklists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartChecklist = async (templateId: string) => {
    if (!profile?.organization_id) return;

    try {
      const response = await apiEndpoints.checklists.createExecution({
        template_id: templateId,
        organization_id: profile.organization_id,
        started_by: profile.id,
      });

      window.location.href = `/checklists/execute/${response.data.id}`;
    } catch (error) {
      console.error('Error starting checklist:', error);
      alert('Failed to start checklist');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Facility Checklists</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage opening, closing, and maintenance checklists
          </p>
        </div>
        <Link to="/checklists/templates" className="btn-secondary px-4 py-2">
          Manage Templates
        </Link>
      </div>

      {/* Quick Start Templates */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Start a Checklist
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((template) => (
            <div key={template.id} className="card p-4 bg-gray-50">
              <h3 className="font-semibold text-gray-900">{template.name}</h3>
              <p className="text-sm text-gray-600 mt-1">{template.description}</p>
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-500">
                  {template.items_count} items
                </span>
                <button
                  onClick={() => handleStartChecklist(template.id)}
                  className="btn-primary px-3 py-1 text-sm"
                >
                  Start
                </button>
              </div>
            </div>
          ))}

          {templates.length === 0 && (
            <div className="col-span-full text-center py-8">
              <p className="text-gray-600">No checklist templates available</p>
              <Link
                to="/checklists/templates"
                className="btn-primary mt-2 inline-block"
              >
                Create Template
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Checklists */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Checklists</h2>
          <div className="flex gap-2">
            {['all', 'in_progress', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  filter === status
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status === 'all'
                  ? 'All'
                  : status === 'in_progress'
                  ? 'In Progress'
                  : 'Completed'}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading checklists...</p>
          </div>
        ) : executions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-600">No checklists found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {executions.map((execution) => (
              <Link
                key={execution.id}
                to={`/checklists/execute/${execution.id}`}
                className="block card p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">
                        {execution.template_name}
                      </h3>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          statusColors[
                            execution.status as keyof typeof statusColors
                          ]
                        }`}
                      >
                        {execution.status === 'in_progress'
                          ? 'In Progress'
                          : execution.status}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>
                        Started: {format(new Date(execution.started_at), 'MMM d, h:mm a')}
                      </span>
                      <span>By: {execution.started_by_name}</span>
                      {execution.completed_at && (
                        <span>
                          Completed: {format(new Date(execution.completed_at), 'h:mm a')}
                        </span>
                      )}
                    </div>

                    {execution.status !== 'completed' && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                          <span>Progress</span>
                          <span>{execution.completion_percentage}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full transition-all"
                            style={{ width: `${execution.completion_percentage}%` }}
                          />
                        </div>
                      </div>
                    )}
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

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-6">
          <p className="text-sm text-gray-600">Completed Today</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {
              executions.filter(
                (e) =>
                  e.status === 'completed' &&
                  format(new Date(e.completed_at!), 'yyyy-MM-dd') ===
                    format(new Date(), 'yyyy-MM-dd')
              ).length
            }
          </p>
        </div>

        <div className="card p-6">
          <p className="text-sm text-gray-600">In Progress</p>
          <p className="text-3xl font-bold text-blue-600 mt-2">
            {executions.filter((e) => e.status === 'in_progress').length}
          </p>
        </div>

        <div className="card p-6">
          <p className="text-sm text-gray-600">Completion Rate (30d)</p>
          <p className="text-3xl font-bold text-green-600 mt-2">94%</p>
        </div>
      </div>
    </div>
  );
}
