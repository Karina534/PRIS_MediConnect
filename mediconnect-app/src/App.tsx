import { BrowserRouter, Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { DoctorPatientCardPage } from './pages/doctor/DoctorPatientCardPage';
import { DoctorPatientsPage } from './pages/doctor/DoctorPatientsPage';
import { DoctorProfilePage } from './pages/doctor/DoctorProfilePage';
import { NewVisitPage } from './pages/doctor/NewVisitPage';
import './App.css';

function DoctorLayout() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <h1>MediConnect - Кабинет врача</h1>
        <nav className="topnav" aria-label="Навигация врача">
          <Link to="/doctor/profile">Профиль</Link>
          <Link to="/doctor/patients">Пациенты</Link>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/doctor/profile" replace />} />
        <Route path="/doctor" element={<DoctorLayout />}>
          <Route path="profile" element={<DoctorProfilePage />} />
          <Route path="patients" element={<DoctorPatientsPage />} />
          <Route path="patient/:id" element={<DoctorPatientCardPage />} />
          <Route path="patient/:id/new-visit" element={<NewVisitPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/doctor/profile" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
