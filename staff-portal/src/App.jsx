import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from '@/pages/auth/Login';
import MainLayout from '@/components/layout/MainLayout';
import RoleRoute from '@/components/layout/RoleRoute';
import { Toaster } from 'sonner';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import Departments from '@/pages/admin/Departments';
import Doctors from '@/pages/admin/Doctors';
import Patients from '@/pages/admin/Patients';

// Doctor Pages
import DoctorDashboard from '@/pages/doctor/DoctorDashboard';
import DoctorAppointments from '@/pages/doctor/DoctorAppointments';
import DoctorPrescriptions from '@/pages/doctor/DoctorPrescriptions';

// Reception Pages
import ReceptionDashboard from '@/pages/reception/ReceptionDashboard';
import CheckIn from '@/pages/reception/CheckIn';
import Billing from '@/pages/reception/Billing';

// Lab Pages
import LabDashboard from '@/pages/lab/LabDashboard';

// Shared
import Profile from '@/pages/profile/Profile';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route element={<MainLayout />}>
          {/* Admin Routes */}
          <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/departments" element={<Departments />} />
            <Route path="/admin/doctors" element={<Doctors />} />
            <Route path="/admin/patients" element={<Patients />} />
            <Route path="/admin/audit-logs" element={<div className="p-6">Audit Logs (Coming Soon)</div>} />
          </Route>

          {/* Doctor Routes */}
          <Route element={<RoleRoute allowedRoles={['DOCTOR']} />}>
            <Route path="/doctor" element={<DoctorDashboard />} />
            <Route path="/doctor/appointments" element={<DoctorAppointments />} />
            <Route path="/doctor/prescriptions" element={<DoctorPrescriptions />} />
            <Route path="/doctor/lab-orders" element={<div className="p-6">Lab Orders (Coming Soon)</div>} />
          </Route>

          {/* Reception Routes */}
          <Route element={<RoleRoute allowedRoles={['RECEPTION']} />}>
            <Route path="/reception" element={<ReceptionDashboard />} />
            <Route path="/reception/check-in" element={<CheckIn />} />
            <Route path="/reception/tokens" element={<div className="p-6">Tokens (Coming Soon)</div>} />
            <Route path="/reception/billing" element={<Billing />} />
          </Route>

          {/* Lab Routes */}
          <Route element={<RoleRoute allowedRoles={['LAB']} />}>
            <Route path="/lab" element={<LabDashboard />} />
            <Route path="/lab/orders" element={<LabDashboard />} />
          </Route>

          {/* Shared */}
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
