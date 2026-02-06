import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { PatientDashboard } from './pages/patient/PatientDashboard';
import { PatientRdvList } from './pages/patient/PatientRdvList';
import { PatientProfile } from './pages/patient/PatientProfile';
import { PatientSettings } from './pages/patient/PatientSettings';
import { PatientRdvCreate } from './pages/patient/PatientRdvCreate';
import { PatientStats } from './pages/patient/PatientStats';
import { RdvDetail } from './pages/patient/RdvDetail';
import { MedecinLayout } from './components/MedecinLayout';
import { MedecinDashboard } from './pages/medecin/MedecinDashboard';
import { MedecinRdvList } from './pages/medecin/MedecinRdvList';
import { MedecinPatients } from './pages/medecin/MedecinPatients';
import { MedecinProfile } from './pages/medecin/MedecinProfile';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#0288d1',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Patient routes */}
            <Route
              path="/patient/dashboard"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/rendez-vous"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientRdvList />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/rendez-vous/nouveau"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientRdvCreate />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/rendez-vous/:id"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <RdvDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/profile"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/settings"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientSettings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/stats"
              element={
                <ProtectedRoute allowedRoles={['patient']}>
                  <PatientStats />
                </ProtectedRoute>
              }
            />

            {/* Medecin routes */}
            <Route
              path="/medecin"
              element={
                <ProtectedRoute allowedRoles={['medecin']}>
                  <MedecinLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/medecin/dashboard" replace />} />
              <Route path="dashboard" element={<MedecinDashboard />} />
              <Route path="rendez-vous" element={<MedecinRdvList />} />
              <Route path="rendez-vous/:id" element={<RdvDetail />} />
              <Route path="patients" element={<MedecinPatients />} />
              <Route path="profile" element={<MedecinProfile />} />
            </Route>

            {/* Default routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
