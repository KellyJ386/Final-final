import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';
import { format } from 'date-fns';

interface IceMeasurementRecord {
  id: string;
  measured_at: string;
  measured_by_name: string;
  avg_depth: number;
  min_depth: number;
  max_depth: number;
  notes: string;
  measurements: any[];
}

export default function IceDepthHistory() {
  const { profile } = useAuthStore();
  const [records, setRecords] = useState<IceMeasurementRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<IceMeasurementRecord | null>(null);

  useEffect(() => {
    loadHistory();
  }, [profile]);

  const loadHistory = async () => {
    if (!profile?.organization_id) return;

    setIsLoading(true);
    try {
      const response = await apiEndpoints.iceMeasurements.getAll(profile.organization_id, {
        limit: 30,
        sort: 'measured_at:desc',
      });
      setRecords(response.data.data || []);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDepthColor = (depth: number | null) => {
    if (depth === null) return 'bg-gray-100';
    if (depth < 0.75) return 'bg-red-500';
    if (depth < 1.0) return 'bg-orange-400';
    if (depth < 1.5) return 'bg-green-400';
    if (depth < 2.0) return 'bg-blue-400';
    return 'bg-blue-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ice Depth History</h1>
          <p className="text-sm text-gray-600 mt-1">
            View past ice depth measurements and trends
          </p>
        </div>
        <Link to="/ice-depth" className="btn-primary px-4 py-2">
          New Measurement
        </Link>
      </div>

      {isLoading ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">Loading history...</p>
        </div>
      ) : records.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-600">No measurements recorded yet</p>
          <Link to="/ice-depth" className="btn-primary mt-4 inline-block">
            Take First Measurement
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Records List */}
          <div className="lg:col-span-1 space-y-3">
            {records.map((record) => (
              <button
                key={record.id}
                onClick={() => setSelectedRecord(record)}
                className={`card p-4 w-full text-left hover:shadow-md transition-shadow ${
                  selectedRecord?.id === record.id ? 'ring-2 ring-primary-500' : ''
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {format(new Date(record.measured_at), 'MMM d, yyyy')}
                    </p>
                    <p className="text-xs text-gray-600">
                      {format(new Date(record.measured_at), 'h:mm a')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-600">Avg</p>
                    <p className="text-sm font-semibold">{record.avg_depth.toFixed(2)}"</p>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  By {record.measured_by_name}
                </p>
                {record.notes && (
                  <p className="text-xs text-gray-500 mt-1 truncate">
                    {record.notes}
                  </p>
                )}
              </button>
            ))}
          </div>

          {/* Selected Record Detail */}
          <div className="lg:col-span-2">
            {selectedRecord ? (
              <div className="card p-6 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Measurement Details
                  </h2>
                  <p className="text-sm text-gray-600">
                    {format(new Date(selectedRecord.measured_at), 'MMMM d, yyyy')} at{' '}
                    {format(new Date(selectedRecord.measured_at), 'h:mm a')}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="card p-4 bg-gray-50">
                    <p className="text-sm text-gray-600">Average Depth</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {selectedRecord.avg_depth.toFixed(2)}"
                    </p>
                  </div>
                  <div className="card p-4 bg-gray-50">
                    <p className="text-sm text-gray-600">Min Depth</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {selectedRecord.min_depth.toFixed(2)}"
                    </p>
                  </div>
                  <div className="card p-4 bg-gray-50">
                    <p className="text-sm text-gray-600">Max Depth</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {selectedRecord.max_depth.toFixed(2)}"
                    </p>
                  </div>
                </div>

                {selectedRecord.notes && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 mb-2">Notes</h3>
                    <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded">
                      {selectedRecord.notes}
                    </p>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Heat Map Visualization
                  </h3>
                  <div className="bg-ice-50 p-4 rounded-lg">
                    <div
                      className="grid gap-2"
                      style={{ gridTemplateColumns: `repeat(10, minmax(0, 1fr))` }}
                    >
                      {selectedRecord.measurements.map((m: any, idx: number) => (
                        <div
                          key={idx}
                          className={`aspect-square rounded ${getDepthColor(m.depth)} flex items-center justify-center text-xs font-semibold ${
                            m.depth !== null && m.depth < 1.0 ? 'text-white' : 'text-gray-700'
                          }`}
                          title={`Row ${m.row + 1}, Col ${m.col + 1}: ${m.depth?.toFixed(2) || 'N/A'}`}
                        >
                          {m.depth !== null && m.depth.toFixed(1)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <p className="text-xs text-gray-600">
                    Measured by {selectedRecord.measured_by_name}
                  </p>
                </div>
              </div>
            ) : (
              <div className="card p-12 text-center">
                <p className="text-gray-600">
                  Select a measurement record to view details
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
