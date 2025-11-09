import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

const modules = [
  {
    title: 'Ice Depth Measurement',
    description: 'Monitor ice quality with grid-based depth tracking and visual heat maps',
    icon: '❄️',
    href: '/ice-depth',
    color: 'from-ice-500 to-ice-600',
    stats: [
      { label: 'Last Check', value: '2 hours ago' },
      { label: 'Avg Depth', value: '1.25"' },
    ],
  },
  {
    title: 'Incident Reporting',
    description: 'Document and manage accidents, injuries, and safety incidents',
    icon: '⚠️',
    href: '/incidents',
    color: 'from-yellow-500 to-orange-600',
    stats: [
      { label: 'Open Incidents', value: '3' },
      { label: 'This Month', value: '12' },
    ],
  },
  {
    title: 'Facility Checklists',
    description: 'Complete opening, closing, and maintenance checklists',
    icon: '✓',
    href: '/checklists',
    color: 'from-green-500 to-green-600',
    stats: [
      { label: 'Due Today', value: '5' },
      { label: 'Completed', value: '92%' },
    ],
  },
];

const recentActivity = [
  {
    id: 1,
    type: 'ice_measurement',
    message: 'Ice depth measured - All zones within normal range',
    timestamp: '2 hours ago',
    user: 'John Smith',
  },
  {
    id: 2,
    type: 'incident',
    message: 'Minor injury reported - Skater fall in Zone B',
    timestamp: '5 hours ago',
    user: 'Sarah Johnson',
  },
  {
    id: 3,
    type: 'checklist',
    message: 'Morning opening checklist completed',
    timestamp: '8 hours ago',
    user: 'Mike Davis',
  },
];

export default function Dashboard() {
  const { profile } = useAuthStore();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="card p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'User'}!
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Here's what's happening at your facility today
        </p>
      </div>

      {/* Module Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <Link
            key={module.title}
            to={module.href}
            className="card p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${module.color} flex items-center justify-center text-2xl`}>
                {module.icon}
              </div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {module.title}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {module.description}
            </p>
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
              {module.stats.map((stat) => (
                <div key={stat.label}>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                  <p className="text-sm font-semibold text-gray-900">{stat.value}</p>
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Recent Activity
        </h2>
        <div className="space-y-4">
          {recentActivity.map((activity) => (
            <div
              key={activity.id}
              className="flex items-start space-x-3 pb-4 border-b border-gray-200 last:border-0 last:pb-0"
            >
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                  {activity.type === 'ice_measurement' && '❄️'}
                  {activity.type === 'incident' && '⚠️'}
                  {activity.type === 'checklist' && '✓'}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-900">{activity.message}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {activity.user} • {activity.timestamp}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-4">
        <div className="card p-6">
          <p className="text-sm text-gray-600">Today's Sessions</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">8</p>
          <p className="text-xs text-green-600 mt-2">↑ 2 from yesterday</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Active Staff</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">12</p>
          <p className="text-xs text-gray-500 mt-2">On shift now</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Ice Quality</p>
          <p className="text-3xl font-bold text-green-600 mt-2">Excellent</p>
          <p className="text-xs text-gray-500 mt-2">Last check: 2h ago</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-gray-600">Maintenance Due</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">3</p>
          <p className="text-xs text-yellow-600 mt-2">Tasks pending</p>
        </div>
      </div>
    </div>
  );
}
