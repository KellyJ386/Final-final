import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { apiEndpoints } from '../../lib/api';

// Grid configuration options (25, 35, 47 points)
const GRID_CONFIGS = [
  { points: 25, rows: 5, cols: 5, name: '25 Point Grid (5x5)' },
  { points: 35, rows: 5, cols: 7, name: '35 Point Grid (5x7)' },
  { points: 47, rows: 47, cols: 1, name: '47 Point Grid (Line)' },
];

interface MeasurementPoint {
  row: number;
  col: number;
  depth: number | null;
}

export default function IceDepthMeasurement() {
  const { profile } = useAuthStore();
  const [selectedGrid, setSelectedGrid] = useState(GRID_CONFIGS[0]);
  const [measurements, setMeasurements] = useState<MeasurementPoint[]>(() =>
    initializeMeasurements(GRID_CONFIGS[0])
  );
  const [selectedPoint, setSelectedPoint] = useState<{ row: number; col: number } | null>(null);
  const [inputDepth, setInputDepth] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function initializeMeasurements(config: typeof GRID_CONFIGS[0]): MeasurementPoint[] {
    const points: MeasurementPoint[] = [];
    for (let row = 0; row < config.rows; row++) {
      for (let col = 0; col < config.cols; col++) {
        points.push({ row, col, depth: null });
      }
    }
    return points;
  }

  const handleGridChange = (config: typeof GRID_CONFIGS[0]) => {
    const confirmChange = measurements.some(m => m.depth !== null)
      ? window.confirm('Changing grid size will clear all current measurements. Continue?')
      : true;

    if (confirmChange) {
      setSelectedGrid(config);
      setMeasurements(initializeMeasurements(config));
      setSelectedPoint(null);
      setInputDepth('');
    }
  };

  const getPointIndex = (row: number, col: number) => row * selectedGrid.cols + col;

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
        // Auto-advance to next point
        const nextRow = selectedPoint.row;
        const nextCol = selectedPoint.col + 1;
        if (nextCol < selectedGrid.cols) {
          setSelectedPoint({ row: nextRow, col: nextCol });
          const nextIndex = getPointIndex(nextRow, nextCol);
          setInputDepth(measurements[nextIndex].depth?.toString() || '');
        } else if (nextRow + 1 < selectedGrid.rows) {
          setSelectedPoint({ row: nextRow + 1, col: 0 });
          const nextIndex = getPointIndex(nextRow + 1, 0);
          setInputDepth(measurements[nextIndex].depth?.toString() || '');
        } else {
          setInputDepth('');
          setSelectedPoint(null);
        }
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleDepthSubmit();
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
        grid_size: selectedGrid.points,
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
      setMeasurements(initializeMeasurements(selectedGrid));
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
            Select grid size and enter ice depth measurements
          </p>
        </div>
        <Link to="/ice-depth/history" className="btn-secondary px-4 py-2">
          View History
        </Link>
      </div>

      {/* Grid Size Selector */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Grid Configuration</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {GRID_CONFIGS.map((config) => (
            <button
              key={config.points}
              onClick={() => handleGridChange(config)}
              className={`card p-4 text-left transition-all ${
                selectedGrid.points === config.points
                  ? 'ring-2 ring-primary-600 bg-primary-50'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{config.points} Points</p>
                  <p className="text-sm text-gray-600">{config.name}</p>
                </div>
                {selectedGrid.points === config.points && (
                  <div className="w-6 h-6 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs">
                    ✓
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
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
          <h2 className="text-lg font-semibold mb-4">
            Ice Surface - {selectedGrid.name}
          </h2>
          <div className="bg-ice-50 p-4 rounded-lg overflow-auto max-h-[600px]">
            <div className="grid gap-2" style={{
              gridTemplateColumns: selectedGrid.cols === 1
                ? '1fr'
                : `repeat(${selectedGrid.cols}, minmax(0, 1fr))`
            }}>
              {measurements.map((point) => (
                <button
                  key={`${point.row}-${point.col}`}
                  onClick={() => handleCellClick(point.row, point.col)}
                  className={`${selectedGrid.cols === 1 ? 'h-8' : 'aspect-square'} rounded ${getDepthColor(point.depth)} border-2 ${
                    selectedPoint?.row === point.row && selectedPoint?.col === point.col
                      ? 'border-primary-600 ring-2 ring-primary-300'
                      : 'border-gray-300'
                  } hover:ring-2 hover:ring-primary-200 transition-all flex ${selectedGrid.cols === 1 ? 'flex-row justify-between px-3' : 'flex-col'} items-center justify-center text-xs font-semibold ${
                    point.depth !== null && point.depth < 1.0 ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  <span className="text-[10px] text-gray-600">
                    #{point.row * selectedGrid.cols + point.col + 1}
                  </span>
                  {point.depth !== null && (
                    <span className="text-sm">{point.depth.toFixed(2)}"</span>
                  )}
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
                    Point #{selectedPoint.row * selectedGrid.cols + selectedPoint.col + 1}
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
                    onKeyPress={handleKeyPress}
                    placeholder="1.25"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Press Enter to save and advance to next point
                  </p>
                </div>
                <button
                  onClick={handleDepthSubmit}
                  className="btn-primary w-full"
                  disabled={!inputDepth}
                >
                  Save & Next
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
                Click on a grid point to enter a depth measurement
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
