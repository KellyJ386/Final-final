import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';

export default function RefrigerationLog() {
  const { profile } = useAuthStore();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    brine_temp_supply: '',
    brine_temp_return: '',
    compressor_1_status: 'running',
    compressor_2_status: 'running',
    condenser_temp: '',
    evaporator_temp: '',
    refrigerant_pressure_high: '',
    refrigerant_pressure_low: '',
    pump_1_status: 'running',
    pump_2_status: 'running',
    alarm_status: 'none',
    alarm_description: '',
    maintenance_needed: false,
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Refrigeration Log:', formData);
    alert('Refrigeration log saved successfully!');
    // Reset measurement fields
    setFormData({
      ...formData,
      brine_temp_supply: '',
      brine_temp_return: '',
      condenser_temp: '',
      evaporator_temp: '',
      refrigerant_pressure_high: '',
      refrigerant_pressure_low: '',
      alarm_description: '',
      maintenance_needed: false,
      notes: '',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Refrigeration Room Log</h1>
        <p className="text-sm text-gray-600 mt-1">
          Monitor refrigeration system performance and equipment status
        </p>
      </div>

      {/* System Status Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="card p-4">
          <p className="text-xs text-gray-600">Compressor 1</p>
          <p className={`text-lg font-semibold ${
            formData.compressor_1_status === 'running' ? 'text-green-600' : 'text-red-600'
          }`}>
            {formData.compressor_1_status.toUpperCase()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-600">Compressor 2</p>
          <p className={`text-lg font-semibold ${
            formData.compressor_2_status === 'running' ? 'text-green-600' : 'text-red-600'
          }`}>
            {formData.compressor_2_status.toUpperCase()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-600">Pump 1</p>
          <p className={`text-lg font-semibold ${
            formData.pump_1_status === 'running' ? 'text-green-600' : 'text-red-600'
          }`}>
            {formData.pump_1_status.toUpperCase()}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-gray-600">Pump 2</p>
          <p className={`text-lg font-semibold ${
            formData.pump_2_status === 'running' ? 'text-green-600' : 'text-red-600'
          }`}>
            {formData.pump_2_status.toUpperCase()}
          </p>
        </div>
      </div>

      {/* Data Entry Form */}
      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Record System Readings</h2>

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

        {/* Brine Temperature */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Brine Temperature</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Supply (°F)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="16.0"
                value={formData.brine_temp_supply}
                onChange={(e) => setFormData({ ...formData, brine_temp_supply: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Return (°F)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="22.0"
                value={formData.brine_temp_return}
                onChange={(e) => setFormData({ ...formData, brine_temp_return: e.target.value })}
                required
              />
            </div>
          </div>
        </div>

        {/* Equipment Status */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Equipment Status</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Compressor 1</label>
              <select
                className="input mt-1"
                value={formData.compressor_1_status}
                onChange={(e) => setFormData({ ...formData, compressor_1_status: e.target.value })}
              >
                <option value="running">Running</option>
                <option value="off">Off</option>
                <option value="maintenance">Maintenance</option>
                <option value="alarm">Alarm</option>
              </select>
            </div>
            <div>
              <label className="label">Compressor 2</label>
              <select
                className="input mt-1"
                value={formData.compressor_2_status}
                onChange={(e) => setFormData({ ...formData, compressor_2_status: e.target.value })}
              >
                <option value="running">Running</option>
                <option value="off">Off</option>
                <option value="maintenance">Maintenance</option>
                <option value="alarm">Alarm</option>
              </select>
            </div>
            <div>
              <label className="label">Pump 1</label>
              <select
                className="input mt-1"
                value={formData.pump_1_status}
                onChange={(e) => setFormData({ ...formData, pump_1_status: e.target.value })}
              >
                <option value="running">Running</option>
                <option value="off">Off</option>
                <option value="maintenance">Maintenance</option>
                <option value="alarm">Alarm</option>
              </select>
            </div>
            <div>
              <label className="label">Pump 2</label>
              <select
                className="input mt-1"
                value={formData.pump_2_status}
                onChange={(e) => setFormData({ ...formData, pump_2_status: e.target.value })}
              >
                <option value="running">Running</option>
                <option value="off">Off</option>
                <option value="maintenance">Maintenance</option>
                <option value="alarm">Alarm</option>
              </select>
            </div>
          </div>
        </div>

        {/* Temperatures & Pressures */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Temperatures & Pressures</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="label">Condenser Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="95.0"
                value={formData.condenser_temp}
                onChange={(e) => setFormData({ ...formData, condenser_temp: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Evaporator Temp (°F)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="12.0"
                value={formData.evaporator_temp}
                onChange={(e) => setFormData({ ...formData, evaporator_temp: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">High Pressure (PSI)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="175"
                value={formData.refrigerant_pressure_high}
                onChange={(e) => setFormData({ ...formData, refrigerant_pressure_high: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Low Pressure (PSI)</label>
              <input
                type="number"
                step="0.1"
                className="input mt-1"
                placeholder="35"
                value={formData.refrigerant_pressure_low}
                onChange={(e) => setFormData({ ...formData, refrigerant_pressure_low: e.target.value })}
                required
              />
            </div>
          </div>
        </div>

        {/* Alarms */}
        <div className="space-y-4">
          <h3 className="font-medium text-gray-900">Alarm Status</h3>
          <div>
            <select
              className="input"
              value={formData.alarm_status}
              onChange={(e) => setFormData({ ...formData, alarm_status: e.target.value })}
            >
              <option value="none">No Alarms</option>
              <option value="high_temp">High Temperature Alarm</option>
              <option value="low_pressure">Low Pressure Alarm</option>
              <option value="high_pressure">High Pressure Alarm</option>
              <option value="equipment_failure">Equipment Failure</option>
              <option value="other">Other Alarm</option>
            </select>
          </div>
          {formData.alarm_status !== 'none' && (
            <div>
              <label className="label">Alarm Description</label>
              <textarea
                className="input mt-1"
                placeholder="Describe the alarm condition..."
                value={formData.alarm_description}
                onChange={(e) => setFormData({ ...formData, alarm_description: e.target.value })}
                rows={2}
              />
            </div>
          )}
        </div>

        <div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.maintenance_needed}
              onChange={(e) => setFormData({ ...formData, maintenance_needed: e.target.checked })}
              className="rounded border-gray-300 text-primary-600"
            />
            <span className="text-sm">Maintenance or service needed</span>
          </label>
        </div>

        <div>
          <label className="label">Notes</label>
          <textarea
            className="input mt-1 min-h-[100px]"
            placeholder="Any observations, maintenance performed, or concerns..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          />
        </div>

        <button type="submit" className="btn-primary w-full">
          Save Refrigeration Log
        </button>
      </form>

      {/* Operating Parameters Card */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">Normal Operating Parameters</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
          <div>
            <p>✓ <strong>Brine Supply Temp:</strong> 14-18°F</p>
            <p>✓ <strong>Brine Return Temp:</strong> 20-24°F</p>
            <p>✓ <strong>Condenser Temp:</strong> 85-100°F</p>
            <p>✓ <strong>Evaporator Temp:</strong> 10-15°F</p>
          </div>
          <div>
            <p>✓ <strong>High Pressure:</strong> 150-200 PSI</p>
            <p>✓ <strong>Low Pressure:</strong> 30-45 PSI</p>
            <p>⚠️ <strong>Alert:</strong> Contact maintenance if readings are outside normal range</p>
          </div>
        </div>
      </div>
    </div>
  );
}
