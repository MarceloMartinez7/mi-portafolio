import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import LandingPage from './features/auth/pages/LandingPage.jsx';
import AdultHomePage from './features/personal/pages/AdultHomePage.jsx';
import KidsHomePage from './features/infantil/pages/KidsHomePage.jsx';
import PsychologistDashboard from './features/psychologist/pages/PsychologistDashboard.jsx';
import AdminDashboard from './features/admin/pages/AdminDashboard.jsx';
import NotFoundPage from './components/common/NotFoundPage.jsx';
export default function App() {
  return <HashRouter><AuthProvider><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/demo/psicologa" element={<PsychologistDashboard demo />} />
    <Route path="/demo/adultos" element={<AdultHomePage demo />} />
    <Route path="/demo/kids" element={<KidsHomePage demo />} />
    <Route path="/demo/admin" element={<AdminDashboard demo />} />
    <Route path="/login" element={<Navigate to="/" replace />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></AuthProvider></HashRouter>;
}
