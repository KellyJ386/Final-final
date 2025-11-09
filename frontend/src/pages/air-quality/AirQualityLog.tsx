import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';

export default function AirQualityLog() {
  const { profile } = useAuthStore();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    temperature: '',
    humidity: '',
    co2_level: '',
    air_circulation: 'good',
    ventilation_status: 'normal',
    odor_present: false,
    odor_description: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Air Quality Log:', formData);
    alert('Air quality log saved successfully!');
    // Reset measurement fields
    setFormData({
      ...formData,
      temperature: '',
      humidity: '',
      co2_level: '',
      odor_present: false,
      odor_description: '',
      notes: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Air Quality Log</h1>
        <p className="text-sm text-gray-600 mt-1">
          Monitor and record air quality conditions in the facility
        </p>
      </div>

      {/* Current Readings Card */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="card p-6">
          <p className="text-sm text-gray-600">Temperature</p>
          <p className="text-3xl font-bold text-gray-900">
            {formData.temperature || '--'}°F
          </p>
          <p className="text-xs text-gray-500 mt-1">Optimal: 55-60°F</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Humidity</p>
          <p className="text-3xl font-bold text-gray-900">
            {formData.humidity || '--'}%
          </p>
          <p className="text-xs text-gray-500 mt-1">Optimal: 40-50%</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">CO₂ Level</p>
          <p className="text-3xl font-bold text-gray-900">
            {formData.co2_level || '--'} ppm
          </p>
          <p className="text-xs text-gray-500 mt-1">Safe: &lt;1000 ppm</p>
        </div>
      </div>

      {/* Data Entry Form */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Record Air Quality Measurements</h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input mt-1"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Time</label>
            <input
              type="time"
              className="input mt-1"
              value={formData.time}
              onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="label">Temperature (°F)</label>
            <input
              type="number"
              step="0.1"
              className="input mt-1"
              placeholder="58.5"
              value={formData.temperature}
              onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">Humidity (%)</label>
            <input
              type="number"
              step="0.1"
              className="input mt-1"
              placeholder="45"
              value={formData.humidity}
              onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
              required
            />
          </div>
          <div>
            <label className="label">CO₂ Level (ppm)</label>
            <input
              type="number"
              className="input mt-1"
              placeholder="800"
              value={formData.co2_level}
              onChange={(e) => setFormData({ ...formData, co2_level: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">Air Circulation</label>
            <select
              className="input mt-1"
              value={formData.air_circulation}
              onChange={(e) => setFormData({ ...formData, air_circulation: e.target.value })}
            >
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="poor">Poor</option>
            </select>
          </div>
          <div>
            <label className="label">Ventilation Status</label>
            <select
              className="input mt-1"
              value={formData.ventilation_status}
              onChange={(e) => setFormData({ ...formData, ventilation_status: e.target.value })}
            >
              <option value="normal">Normal Operation</option>
              <option value="reduced">Reduced Capacity</option>
              <option value="maintenance">Under Maintenance</option>
              <option value="off">Off</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.odor_present}
              onChange={(e) => setFormData({ ...formData, odor_present: e.target.checked })}
              className="rounded border-gray-300 text-primary-600"
            />
            <span className="text-sm">Unusual odor detected</span>
          </label>

          {formData.odor_present && (
            <div>
              <label className="label">Odor Description</label>
              <input
                type="text"
                className="input mt-1"
                placeholder="Describe the odor..."
                value={formData.odor_description}
                onChange={(e) => setFormData({ ...formData, odor_description: e.target.value })}
              />
            </div>
          )}
        </div>

        <div>
          <label className="label">Additional Notes</label>
          <textarea
            className="input mt-1 min-h-[100px]"
            placeholder="Any observations or concerns about air quality..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>

        <button type="submit" className="btn-primary w-full">
          Save Air Quality Log
        </button>
      </form>

      {/* Guidelines Card */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">Air Quality Guidelines</h3>
        <div className="space-y-2 text-sm text-gray-700">
          <p>✓ <strong>Temperature:</strong> Maintain between 55-60°F for optimal comfort</p>
          <p>✓ <strong>Humidity:</strong> Keep between 40-50% to prevent condensation</p>
          <p>✓ <strong>CO₂ Levels:</strong> Should remain below 1000 ppm</p>
          <p>✓ <strong>Ventilation:</strong> Ensure HVAC systems are running properly</p>
          <p>⚠️ <strong>Warning:</strong> CO₂ levels above 1500 ppm require immediate action</p>
        </div>
      </div>
    </div>
  );
}
