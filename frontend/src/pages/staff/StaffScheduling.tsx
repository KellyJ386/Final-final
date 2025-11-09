import { useState } from 'react';
import { format, startOfWeek, addDays } from 'date-fns';

const SHIFTS = ['Morning (6AM-2PM)', 'Afternoon (2PM-10PM)', 'Evening (10PM-6AM)'];
const STAFF_MEMBERS = [
  { id: '1', name: 'John Smith', role: 'Ice Technician' },
  { id: '2', name: 'Sarah Johnson', role: 'Operations Manager' },
  { id: '3', name: 'Mike Davis', role: 'Supervisor' },
  { id: '4', name: 'Emily Chen', role: 'Staff' },
  { id: '5', name: 'David Wilson', role: 'Ice Technician' },
];

export default function StaffScheduling() {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }); // Monday
  const [schedule, setSchedule] = useState<Record<string, Record<string, string>>>({});

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const handleShiftAssignment = (day: string, shift: string, staffId: string) => {
    const key = `${day}-${shift}`;
    setSchedule(prev => ({
      ...prev,
      [key]: staffId
    }));
  };

  const getAssignedStaff = (day: string, shift: string) => {
    const key = `${day}-${shift}`;
    return schedule[key];
  };

  const handlePreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7));
  };

  const handleNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7));
  };

  const handleSaveSchedule = () => {
    console.log('Saving schedule:', schedule);
    alert('Schedule saved successfully!');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Staff Scheduling</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage weekly staff schedules and shift assignments
          </p>
        </div>
        <button onClick={handleSaveSchedule} className="btn-primary px-6 py-2">
          Save Schedule
        </button>
      </div>

      {/* Week Navigator */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <button onClick={handlePreviousWeek} className="btn-secondary px-4 py-2">
            ← Previous Week
          </button>
          <div className="text-center">
            <p className="text-lg font-semibold">
              {format(weekStart, 'MMMM d')} - {format(addDays(weekStart, 6), 'MMMM d, yyyy')}
            </p>
            <p className="text-sm text-gray-600">Week of {format(weekStart, 'MMM d')}</p>
          </div>
          <button onClick={handleNextWeek} className="btn-secondary px-4 py-2">
            Next Week →
          </button>
        </div>
      </div>

      {/* Schedule Grid */}
      <div className="card p-6 overflow-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-4 font-semibold">Shift</th>
              {weekDays.map(day => (
                <th key={day.toISOString()} className="text-center py-3 px-4 font-semibold">
                  <div>{format(day, 'EEE')}</div>
                  <div className="text-xs text-gray-600">{format(day, 'MMM d')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SHIFTS.map(shift => (
              <tr key={shift} className="border-b">
                <td className="py-3 px-4 font-medium text-sm">{shift}</td>
                {weekDays.map(day => {
                  const dayKey = format(day, 'yyyy-MM-dd');
                  const assignedStaffId = getAssignedStaff(dayKey, shift);
                  const assignedStaff = STAFF_MEMBERS.find(s => s.id === assignedStaffId);

                  return (
                    <td key={day.toISOString()} className="py-3 px-2">
                      <select
                        className="input text-xs w-full"
                        value={assignedStaffId || ''}
                        onChange={(e) => handleShiftAssignment(dayKey, shift, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {STAFF_MEMBERS.map(staff => (
                          <option key={staff.id} value={staff.id}>
                            {staff.name}
                          </option>
                        ))}
                      </select>
                      {assignedStaff && (
                        <p className="text-[10px] text-gray-500 mt-1">{assignedStaff.role}</p>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Staff Summary */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Staff Summary</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {STAFF_MEMBERS.map(staff => {
            const shiftsThisWeek = Object.entries(schedule).filter(
              ([_, staffId]) => staffId === staff.id
            ).length;

            return (
              <div key={staff.id} className="card p-4 bg-gray-50">
                <p className="font-semibold text-gray-900">{staff.name}</p>
                <p className="text-sm text-gray-600">{staff.role}</p>
                <p className="text-sm text-primary-600 mt-2">
                  {shiftsThisWeek} shifts this week
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <button className="btn-secondary p-4 text-left">
            <p className="font-semibold">View Time Off Requests</p>
            <p className="text-xs text-gray-600 mt-1">2 pending requests</p>
          </button>
          <button className="btn-secondary p-4 text-left">
            <p className="font-semibold">Staff Availability</p>
            <p className="text-xs text-gray-600 mt-1">Manage availability</p>
          </button>
          <button className="btn-secondary p-4 text-left">
            <p className="font-semibold">Export Schedule</p>
            <p className="text-xs text-gray-600 mt-1">Download as PDF</p>
          </button>
        </div>
      </div>
    </div>
  );
}
