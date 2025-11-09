import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';

const GRID_ROWS = 6;
const GRID_COLS = 10;

interface MeasurementPoint {
  row: number;
  col: number;
  depth: number | null;
}

export default function IceDepthMeasurement() {
  const { profile } = useAuthStore();
  const [measurements, setMeasurements] = useState<MeasurementPoint[]>(() => {
    const points: MeasurementPoint[] = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        points.push({ row, col, depth: null });
      }
    }
    return points;
  });
  const [selectedPoint, setSelectedPoint] = useState<{ row: number; col: number } | null>(null);
  const [inputDepth, setInputDepth] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const getPointIndex = (row: number, col: number) => row * GRID_COLS + col;

  const updateDepth = (row: number, col: number, depth: number | null) => {
    const newMeasurements = [...measurements];
    const index = getPointIndex(row, col);
    newMeasurements[index] = { row, col, depth };
    setMeasurements(newMeasurements);
  };

  const handleCellClick = (row: number, col: number) => {
    setSelectedPoint({ row, col });
    const index = getPointIndex(row, col);
    const currentDepth = measurements[index].depth;
    setInputDepth(currentDepth !== null ? currentDepth.toString() : '');
  };

  const handleDepthSubmit = () => {
    if (selectedPoint && inputDepth) {
      const depth = parseFloat(inputDepth);
      if (!isNaN(depth) && depth >= 0 && depth <= 5) {
        updateDepth(selectedPoint.row, selectedPoint.col, depth);
        setInputDepth('');
        setSelectedPoint(null);
      }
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

  const handleSave = async () => {
    if (!profile?.organization_id) return;

    setIsSaving(true);
    try {
      const measurementData = {
        organization_id: profile.organization_id,
        measured_by: profile.id,
        measurements: measurements.map((m) => ({
          row: m.row,
          col: m.col,
          depth: m.depth,
        })),
        notes,
        avg_depth: calculateAverage(),
        min_depth: calculateMin(),
        max_depth: calculateMax(),
      };

      await apiEndpoints.iceMeasurements.create(measurementData);
      alert('Ice depth measurements saved successfully!');

      // Reset form
      setMeasurements(measurements.map(m => ({ ...m, depth: null })));
      setNotes('');
    } catch (error: any) {
      console.error('Error saving measurements:', error);
      alert('Failed to save measurements. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const calculateAverage = () => {
    const validMeasurements = measurements.filter(m => m.depth !== null);
    if (validMeasurements.length === 0) return 0;
    const sum = validMeasurements.reduce((acc, m) => acc + (m.depth || 0), 0);
    return sum / validMeasurements.length;
  };

  const calculateMin = () => {
    const validMeasurements = measurements.filter(m => m.depth !== null);
    if (validMeasurements.length === 0) return 0;
    return Math.min(...validMeasurements.map(m => m.depth || 0));
  };

  const calculateMax = () => {
    const validMeasurements = measurements.filter(m => m.depth !== null);
    if (validMeasurements.length === 0) return 0;
    return Math.max(...validMeasurements.map(m => m.depth || 0));
  };

  const completedCount = measurements.filter(m => m.depth !== null).length;
  const totalCount = measurements.length;
  const progress = (completedCount / totalCount) * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ice Depth Measurement</h1>
          <p className="text-sm text-gray-600 mt-1">
            Click on grid cells to enter ice depth measurements
          </p>
        </div>
        <Link
          to="/ice-depth/history"
          className="btn-secondary px-4 py-2"
        >
          View History
        </Link>
      </div>

      {/* Progress and Stats */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Measurement Progress</h2>
          <span className="text-sm text-gray-600">
            {completedCount} of {totalCount} points
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600">Average Depth</p>
            <p className="text-2xl font-bold text-gray-900">
              {calculateAverage().toFixed(2)}"
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Min Depth</p>
            <p className="text-2xl font-bold text-orange-600">
              {calculateMin().toFixed(2)}"
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Max Depth</p>
            <p className="text-2xl font-bold text-blue-600">
              {calculateMax().toFixed(2)}"
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ice Rink Grid */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="text-lg font-semibold mb-4">Ice Surface Grid</h2>
          <div className="bg-ice-50 p-4 rounded-lg">
            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}>
              {measurements.map((point) => (
                <button
                  key={`${point.row}-${point.col}`}
                  onClick={() => handleCellClick(point.row, point.col)}
                  className={`aspect-square rounded ${getDepthColor(point.depth)} border-2 ${
                    selectedPoint?.row === point.row && selectedPoint?.col === point.col
                      ? 'border-primary-600 ring-2 ring-primary-300'
                      : 'border-gray-300'
                  } hover:ring-2 hover:ring-primary-200 transition-all flex items-center justify-center text-xs font-semibold ${
                    point.depth !== null && point.depth < 1.0 ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {point.depth !== null && point.depth.toFixed(2)}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="mt-4 flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300"></div>
                <span>No data</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-red-500"></div>
                <span>&lt; 0.75"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-orange-400"></div>
                <span>0.75" - 1.0"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-green-400"></div>
                <span>1.0" - 1.5"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-400"></div>
                <span>1.5" - 2.0"</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-600"></div>
                <span>&gt; 2.0"</span>
              </div>
            </div>
          </div>
        </div>

        {/* Input Panel */}
        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Enter Measurement</h2>
            {selectedPoint ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Selected Position</p>
                  <p className="text-lg font-semibold">
                    Row {selectedPoint.row + 1}, Column {selectedPoint.col + 1}
                  </p>
                </div>
                <div>
                  <label className="label">Depth (inches)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="5"
                    className="input mt-1"
                    value={inputDepth}
                    onChange={(e) => setInputDepth(e.target.value)}
                    placeholder="1.25"
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleDepthSubmit}
                  className="btn-primary w-full"
                  disabled={!inputDepth}
                >
                  Save Measurement
                </button>
                <button
                  onClick={() => {
                    setSelectedPoint(null);
                    setInputDepth('');
                  }}
                  className="btn-secondary w-full"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <p className="text-sm text-gray-600">
                Click on a grid cell to enter a depth measurement
              </p>
            )}
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Notes</h2>
            <textarea
              className="input min-h-[100px] resize-none"
              placeholder="Enter any observations or notes about ice conditions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={completedCount === 0 || isSaving}
            className="btn-primary w-full h-12 text-base"
          >
            {isSaving ? 'Saving...' : 'Save All Measurements'}
          </button>
        </div>
      </div>
    </div>
  );
}
