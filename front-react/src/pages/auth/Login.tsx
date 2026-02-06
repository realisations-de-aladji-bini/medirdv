import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Paper,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import type { AxiosError } from '../../types';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Tentative de connexion avec:', email);
      await login(email, password);
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      console.log('Utilisateur connecté:', user);
      
      if (user.role === 'patient') {
        console.log('Redirection vers dashboard patient');
        navigate('/patient/dashboard');
      } else if (user.role === 'medecin') {
        console.log('Redirection vers dashboard médecin');
        navigate('/medecin/dashboard');
      } else if (user.role === 'admin') {
        console.log('Redirection vers dashboard admin');
        navigate('/medecin/dashboard');
      } else {
        setError('Rôle utilisateur non reconnu');
      }
    } catch (err) {
      console.error('Erreur de connexion:', err);
      const message = err instanceof Error && 'response' in err 
        ? ((err as AxiosError).response?.data?.message || 'Erreur de connexion')
        : 'Erreur de connexion';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#1976d2',
        px: 2,
      }}
    >
      <Box sx={{ width: '100%', maxWidth: 450 }}>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
          }}
        >
          <Typography variant="h4" align="center" gutterBottom fontWeight={700}>
            MediRDV
          </Typography>
          <Typography variant="body1" align="center" color="text.secondary" mb={3}>
            Connectez-vous à votre compte
          </Typography>

          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 2 }}
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              autoComplete="email"
            />

            <TextField
              fullWidth
              label="Mot de passe"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              autoComplete="current-password"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              fullWidth
              type="submit"
              variant="contained"
              size="large"
              disabled={loading}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                borderRadius: 2,
                textTransform: 'none',
                fontSize: '1rem',
                fontWeight: 600,
              }}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>

            <Box textAlign="center">
              <Typography variant="body2" color="text.secondary">
                Pas encore de compte ?{' '}
                <Link to="/register" style={{ color: '#667eea', textDecoration: 'none' }}>
                  S'inscrire
                </Link>
              </Typography>
            </Box>
          </form>
        </Paper>
      </Box>
    </Box>
  );
};
