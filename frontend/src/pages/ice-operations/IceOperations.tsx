import { useState } from 'react';

type TabType = 'ice-make' | 'circle-check' | 'blade-change';

export default function IceOperations() {
  const [activeTab, setActiveTab] = useState<TabType>('ice-make');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ice Operations</h1>
        <p className="text-sm text-gray-600 mt-1">
          Manage ice making, circle checks, and blade maintenance
        </p>
      </div>

      {/* Tabs */}
      <div className="card p-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'ice-make', name: 'Ice Make', icon: '❄️' },
              { id: 'circle-check', name: 'Circle Check', icon: '⭕' },
              { id: 'blade-change', name: 'Blade Change', icon: '🔧' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-600 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'ice-make' && <IceMakeTab />}
      {activeTab === 'circle-check' && <CircleCheckTab />}
      {activeTab === 'blade-change' && <BladeChangeTab />}
    </div>
  );
}

// Ice Make Tab Component
function IceMakeTab() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    technician: '',
    water_temp: '',
    ice_temp: '',
    layers_applied: '',
    flood_time: '',
    drying_time: '',
    ice_quality: 'good',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Ice Make Log:', formData);
    alert('Ice make log saved successfully!');
    // Reset form
    setFormData({
      ...formData,
      water_temp: '',
      ice_temp: '',
      layers_applied: '',
      flood_time: '',
      drying_time: '',
      notes: '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-6">
      <h2 className="text-lg font-semibold">Ice Make Log</h2>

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

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="label">Water Temperature (°F)</label>
          <input
            type="number"
            step="0.1"
            className="input mt-1"
            placeholder="140"
            value={formData.water_temp}
            onChange={(e) => setFormData({ ...formData, water_temp: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Ice Temperature (°F)</label>
          <input
            type="number"
            step="0.1"
            className="input mt-1"
            placeholder="22"
            value={formData.ice_temp}
            onChange={(e) => setFormData({ ...formData, ice_temp: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div>
          <label className="label">Layers Applied</label>
          <input
            type="number"
            className="input mt-1"
            placeholder="3"
            value={formData.layers_applied}
            onChange={(e) => setFormData({ ...formData, layers_applied: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Flood Time (minutes)</label>
          <input
            type="number"
            className="input mt-1"
            placeholder="15"
            value={formData.flood_time}
            onChange={(e) => setFormData({ ...formData, flood_time: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Drying Time (minutes)</label>
          <input
            type="number"
            className="input mt-1"
            placeholder="45"
            value={formData.drying_time}
            onChange={(e) => setFormData({ ...formData, drying_time: e.target.value })}
            required
          />
        </div>
      </div>

      <div>
        <label className="label">Ice Quality</label>
        <select
          className="input mt-1"
          value={formData.ice_quality}
          onChange={(e) => setFormData({ ...formData, ice_quality: e.target.value })}
        >
          <option value="excellent">Excellent</option>
          <option value="good">Good</option>
          <option value="fair">Fair</option>
          <option value="poor">Poor</option>
        </select>
      </div>

      <div>
        <label className="label">Notes</label>
        <textarea
          className="input mt-1 min-h-[100px]"
          placeholder="Any observations about the ice making process..."
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
        />
      </div>

      <button type="submit" className="btn-primary w-full">
        Save Ice Make Log
      </button>
    </form>
  );
}

// Circle Check Tab Component
function CircleCheckTab() {
  const [circles, setCircles] = useState([
    { name: 'Center Ice', checked: false, condition: 'good', notes: '' },
    { name: 'Blue Line (Left)', checked: false, condition: 'good', notes: '' },
    { name: 'Blue Line (Right)', checked: false, condition: 'good', notes: '' },
    { name: 'Face-off Circle 1', checked: false, condition: 'good', notes: '' },
    { name: 'Face-off Circle 2', checked: false, condition: 'good', notes: '' },
    { name: 'Face-off Circle 3', checked: false, condition: 'good', notes: '' },
    { name: 'Face-off Circle 4', checked: false, condition: 'good', notes: '' },
  ]);

  const handleSubmit = () => {
    const allChecked = circles.every(c => c.checked);
    if (!allChecked) {
      if (!window.confirm('Not all circles have been checked. Submit anyway?')) return;
    }
    console.log('Circle Check:', circles);
    alert('Circle check submitted successfully!');
  };

  return (
    <div className="card p-6 space-y-6">
      <h2 className="text-lg font-semibold">Circle Check</h2>
      <p className="text-sm text-gray-600">
        Inspect each face-off circle and mark its condition
      </p>

      <div className="space-y-4">
        {circles.map((circle, index) => (
          <div key={index} className="card p-4 bg-gray-50">
            <div className="flex items-start gap-4">
              <input
                type="checkbox"
                checked={circle.checked}
                onChange={(e) => {
                  const newCircles = [...circles];
                  newCircles[index].checked = e.target.checked;
                  setCircles(newCircles);
                }}
                className="mt-1 w-5 h-5 rounded border-gray-300 text-primary-600"
              />
              <div className="flex-1 space-y-3">
                <div>
                  <p className="font-semibold text-gray-900">{circle.name}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <label className="label text-xs">Condition</label>
                    <select
                      className="input text-sm mt-1"
                      value={circle.condition}
                      onChange={(e) => {
                        const newCircles = [...circles];
                        newCircles[index].condition = e.target.value;
                        setCircles(newCircles);
                      }}
                    >
                      <option value="excellent">Excellent</option>
                      <option value="good">Good</option>
                      <option value="faded">Faded</option>
                      <option value="needs_repair">Needs Repair</option>
                    </select>
                  </div>
                  <div>
                    <label className="label text-xs">Notes</label>
                    <input
                      type="text"
                      className="input text-sm mt-1"
                      placeholder="Optional notes..."
                      value={circle.notes}
                      onChange={(e) => {
                        const newCircles = [...circles];
                        newCircles[index].notes = e.target.value;
                        setCircles(newCircles);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button onClick={handleSubmit} className="btn-primary w-full">
        Submit Circle Check
      </button>
    </div>
  );
}

// Blade Change Tab Component
function BladeChangeTab() {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    technician: '',
    blade_id: '',
    blade_type: 'standard',
    hours_used: '',
    reason_for_change: 'scheduled',
    sharpening_done: true,
    blade_condition_notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Blade Change Log:', formData);
    alert('Blade change logged successfully!');
    setFormData({
      ...formData,
      blade_id: '',
      hours_used: '',
      blade_condition_notes: '',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-6">
      <h2 className="text-lg font-semibold">Blade Change Log</h2>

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
          <label className="label">Technician Name</label>
          <input
            type="text"
            className="input mt-1"
            placeholder="John Smith"
            value={formData.technician}
            onChange={(e) => setFormData({ ...formData, technician: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="label">Blade ID/Number</label>
          <input
            type="text"
            className="input mt-1"
            placeholder="BLADE-2024-01"
            value={formData.blade_id}
            onChange={(e) => setFormData({ ...formData, blade_id: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Blade Type</label>
          <select
            className="input mt-1"
            value={formData.blade_type}
            onChange={(e) => setFormData({ ...formData, blade_type: e.target.value })}
          >
            <option value="standard">Standard</option>
            <option value="hockey">Hockey</option>
            <option value="figure">Figure Skating</option>
            <option value="multi-purpose">Multi-Purpose</option>
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="label">Hours Used</label>
          <input
            type="number"
            className="input mt-1"
            placeholder="120"
            value={formData.hours_used}
            onChange={(e) => setFormData({ ...formData, hours_used: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="label">Reason for Change</label>
          <select
            className="input mt-1"
            value={formData.reason_for_change}
            onChange={(e) => setFormData({ ...formData, reason_for_change: e.target.value })}
          >
            <option value="scheduled">Scheduled Maintenance</option>
            <option value="dull">Blade Dull</option>
            <option value="damaged">Blade Damaged</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={formData.sharpening_done}
            onChange={(e) => setFormData({ ...formData, sharpening_done: e.target.checked })}
            className="rounded border-gray-300 text-primary-600"
          />
          <span className="text-sm">Blade sharpening completed</span>
        </label>
      </div>

      <div>
        <label className="label">Blade Condition Notes</label>
        <textarea
          className="input mt-1 min-h-[100px]"
          placeholder="Condition of removed blade, any issues, etc..."
          value={formData.blade_condition_notes}
          onChange={(e) => setFormData({ ...formData, blade_condition_notes: e.target.value })}
        />
      </div>

      <button type="submit" className="btn-primary w-full">
        Log Blade Change
      </button>
    </form>
  );
}
