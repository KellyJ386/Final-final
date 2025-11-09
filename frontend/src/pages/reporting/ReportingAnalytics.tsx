import { useState } from 'react';

export default function ReportingAnalytics() {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reporting & Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            View comprehensive facility metrics and generate reports
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary px-4 py-2">Export Report</button>
          <button className="btn-primary px-4 py-2">Generate Custom Report</button>
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="card p-6">
        <div className="flex items-center gap-4">
          <div>
            <label className="label text-sm">From</label>
            <input
              type="date"
              className="input mt-1"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
            />
          </div>
          <div>
            <label className="label text-sm">To</label>
            <input
              type="date"
              className="input mt-1"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
            />
          </div>
          <button className="btn-secondary px-4 py-2 mt-6">Apply</button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid md:grid-cols-4 gap-4">
        <div className="card p-6">
          <p className="text-sm text-gray-600">Total Ice Sessions</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">248</p>
          <p className="text-xs text-green-600 mt-2">↑ 12% from last month</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Incidents Reported</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">18</p>
          <p className="text-xs text-red-600 mt-2">↑ 3 from last month</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Avg Ice Quality</p>
          <p className="text-3xl font-bold text-green-600 mt-2">Excellent</p>
          <p className="text-xs text-gray-600 mt-2">1.28" average depth</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Checklists Completed</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">94%</p>
          <p className="text-xs text-green-600 mt-2">Above target (90%)</p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Ice Depth Trend</h2>
          <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
            <p className="text-gray-500">[Chart: Ice depth over time]</p>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Incident Types</h2>
          <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
            <p className="text-gray-500">[Chart: Incident distribution]</p>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Facility Utilization</h2>
          <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
            <p className="text-gray-500">[Chart: Utilization by day/hour]</p>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Maintenance Activity</h2>
          <div className="h-64 bg-gray-100 rounded flex items-center justify-center">
            <p className="text-gray-500">[Chart: Maintenance tasks]</p>
          </div>
        </div>
      </div>

      {/* Module-Specific Reports */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Available Reports</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'Ice Quality Report', icon: '❄️', description: 'Depth measurements & trends' },
            { name: 'Incident Summary', icon: '⚠️', description: 'Safety & accident analysis' },
            { name: 'Checklist Compliance', icon: '✓', description: 'Completion rates & history' },
            { name: 'Ice Operations', icon: '🏒', description: 'Ice make & maintenance logs' },
            { name: 'Air Quality', icon: '🌬️', description: 'Environmental monitoring' },
            { name: 'Refrigeration', icon: '❄️', description: 'System performance data' },
            { name: 'Staff Schedule', icon: '👥', description: 'Labor hours & costs' },
            { name: 'Custom Report', icon: '📊', description: 'Build your own report' },
          ].map((report) => (
            <button
              key={report.name}
              className="card p-4 text-left hover:shadow-md transition-shadow"
            >
              <div className="text-2xl mb-2">{report.icon}</div>
              <p className="font-semibold text-gray-900">{report.name}</p>
              <p className="text-xs text-gray-600 mt-1">{report.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {[
            { action: 'Ice depth measured', user: 'John Smith', time: '2 hours ago', type: 'ice' },
            { action: 'Incident reported', user: 'Sarah Johnson', time: '5 hours ago', type: 'incident' },
            { action: 'Morning checklist completed', user: 'Mike Davis', time: '8 hours ago', type: 'checklist' },
            { action: 'Refrigeration log updated', user: 'Emily Chen', time: '1 day ago', type: 'refrigeration' },
            { action: 'Air quality check', user: 'David Wilson', time: '1 day ago', type: 'air' },
          ].map((activity, idx) => (
            <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-primary-600"></div>
                <div>
                  <p className="text-sm font-medium">{activity.action}</p>
                  <p className="text-xs text-gray-600">{activity.user}</p>
                </div>
              </div>
              <p className="text-xs text-gray-500">{activity.time}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Export Options */}
      <div className="card p-6 bg-blue-50 border-blue-200">
        <h3 className="font-semibold text-gray-900 mb-3">Export Options</h3>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <button className="btn-secondary p-3">
            <p className="font-medium">PDF Report</p>
            <p className="text-xs text-gray-600 mt-1">Formatted for printing</p>
          </button>
          <button className="btn-secondary p-3">
            <p className="font-medium">Excel Spreadsheet</p>
            <p className="text-xs text-gray-600 mt-1">Raw data for analysis</p>
          </button>
          <button className="btn-secondary p-3">
            <p className="font-medium">CSV Export</p>
            <p className="text-xs text-gray-600 mt-1">Import into other tools</p>
          </button>
        </div>
      </div>
    </div>
  );
}
