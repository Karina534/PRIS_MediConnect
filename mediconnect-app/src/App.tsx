import type { ReactElement } from 'react';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { DoctorPatientCardPage } from './pages/doctor/DoctorPatientCardPage';
import { DoctorPatientsPage } from './pages/doctor/DoctorPatientsPage';
import { DoctorProfilePage } from './pages/doctor/DoctorProfilePage';
import { NewVisitPage } from './pages/doctor/NewVisitPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterDoctorPage } from './pages/auth/RegisterDoctorPage';
import { RegisterPatientPage } from './pages/auth/RegisterPatientPage';
import { PatientHomePage } from './pages/patient/PatientHomePage';
import { PatientDoctorsPage } from './pages/patient/PatientDoctorsPage';
import { PatientBookAppointmentPage } from './pages/patient/PatientBookAppointmentPage';
import { clearAuthUser, getAuthUser } from './services/authService';
import './App.css';

function DoctorLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>MediConnect - Кабинет врача</h1>
        <nav className="topnav" aria-label="Навигация врача">
          <Link to="/doctor/profile">Профиль</Link>
          <Link to="/doctor/patients">Пациенты</Link>
          <Link
            to="/auth/login"
            onClick={() => {
              clearAuthUser();
            }}
          >
            Выход
          </Link>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

function RequireDoctorAuth({ children }: { children: ReactElement }) {
  const auth = getAuthUser();
  if (!auth || auth.role !== 'doctor') {
    return <Navigate to="/auth/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/auth/login" replace />} />
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register/doctor" element={<RegisterDoctorPage />} />
        <Route path="/auth/register/patient" element={<RegisterPatientPage />} />
        <Route path="/patient/home" element={<PatientHomePage />} />
        <Route path="/patient/doctors" element={<PatientDoctorsPage />} />
        <Route path="/patient/doctors/:id/booking" element={<PatientBookAppointmentPage />} />

        <Route
          path="/doctor"
          element={
            <RequireDoctorAuth>
              <DoctorLayout />
            </RequireDoctorAuth>
          }
        >
          <Route path="profile" element={<DoctorProfilePage />} />
          <Route path="patients" element={<DoctorPatientsPage />} />
          <Route path="patient/:id" element={<DoctorPatientCardPage />} />
          <Route path="patient/:id/new-visit" element={<NewVisitPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/auth/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
