import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import Layout from './components/Layout';
import Login from './pages/auth/Login';
import Dashboard from './pages/Dashboard';
import IceDepthMeasurement from './pages/ice-depth/IceDepthMeasurement';
import IceDepthHistory from './pages/ice-depth/IceDepthHistory';
import IncidentReport from './pages/incidents/IncidentReport';
import IncidentList from './pages/incidents/IncidentList';
import IncidentDetail from './pages/incidents/IncidentDetail';
import ChecklistDashboard from './pages/checklists/ChecklistDashboard';
import ChecklistExecution from './pages/checklists/ChecklistExecution';
import ChecklistTemplates from './pages/checklists/ChecklistTemplates';
import IceOperations from './pages/ice-operations/IceOperations';
import AirQualityLog from './pages/air-quality/AirQualityLog';
import RefrigerationLog from './pages/refrigeration/RefrigerationLog';
import StaffScheduling from './pages/staff/StaffScheduling';
import ReportingAnalytics from './pages/reporting/ReportingAnalytics';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  const { user } = useAuthStore();

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />

          {/* Ice Depth Measurement Module */}
          <Route path="ice-depth">
            <Route index element={<IceDepthMeasurement />} />
            <Route path="history" element={<IceDepthHistory />} />
          </Route>

          {/* Incident Reporting Module */}
          <Route path="incidents">
            <Route index element={<IncidentList />} />
            <Route path="new" element={<IncidentReport />} />
            <Route path=":id" element={<IncidentDetail />} />
          </Route>

          {/* Facility Checklist Module */}
          <Route path="checklists">
            <Route index element={<ChecklistDashboard />} />
            <Route path="execute/:id" element={<ChecklistExecution />} />
            <Route path="templates" element={<ChecklistTemplates />} />
          </Route>

          {/* Ice Operations Module */}
          <Route path="ice-operations" element={<IceOperations />} />

          {/* Air Quality Log Module */}
          <Route path="air-quality" element={<AirQualityLog />} />

          {/* Refrigeration Room Log Module */}
          <Route path="refrigeration" element={<RefrigerationLog />} />

          {/* Staff Scheduling Module */}
          <Route path="staff" element={<StaffScheduling />} />

          {/* Reporting & Analytics Module */}
          <Route path="reports" element={<ReportingAnalytics />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
