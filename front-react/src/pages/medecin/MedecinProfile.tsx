import { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  TextField,
  Avatar,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Person, Email, Phone, MedicalServices } from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { rdvService } from '../../services/rdvService';
import type { MedecinInfo } from '../../types';

export const MedecinProfile = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [medecinInfo, setMedecinInfo] = useState<MedecinInfo | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadMedecinInfo = async () => {
      if (user?.medecin_id) {
        try {
          const medecins = await rdvService.getAllMedecins();
          const currentMedecin = medecins.find((m: MedecinInfo) => m.id === user.medecin_id);
          if (currentMedecin) {
            setMedecinInfo(currentMedecin);
          }
        } catch (error) {
          console.error('Erreur chargement profil médecin:', error);
          setError('Erreur lors du chargement du profil');
        } finally {
          setLoading(false);
        }
      }
    };
    loadMedecinInfo();
  }, [user]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  const initials = medecinInfo 
    ? `${medecinInfo.prenom?.[0] || ''}${medecinInfo.nom?.[0] || ''}`.toUpperCase() 
    : 'M';

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box display="flex" alignItems="center" gap={3} mb={4}>
          <Avatar
            sx={{
              width: 100,
              height: 100,
              background: 'linear-gradient(135deg, #1976d2 0%, #0288d1 100%)',
              fontSize: '2rem',
            }}
          >
            {initials}
          </Avatar>
          <Box>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              Dr {medecinInfo?.prenom} {medecinInfo?.nom}
            </Typography>
            <Typography variant="h6" color="text.secondary">
              {medecinInfo?.specialite || 'Médecin'}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 3 }} />

        {error && (
          <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
            {success}
          </Alert>
        )}

        <Typography variant="h5" fontWeight={600} gutterBottom>
          Informations personnelles
        </Typography>

        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Prénom"
              value={medecinInfo?.prenom || ''}
              InputProps={{
                readOnly: true,
                startAdornment: <Person sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Nom"
              value={medecinInfo?.nom || ''}
              InputProps={{
                readOnly: true,
                startAdornment: <Person sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Email"
              value={medecinInfo?.email || ''}
              InputProps={{
                readOnly: true,
                startAdornment: <Email sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Téléphone"
              value={medecinInfo?.telephone || 'Non renseigné'}
              InputProps={{
                readOnly: true,
                startAdornment: <Phone sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
          </Grid>

          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="Spécialité"
              value={medecinInfo?.specialite || 'Non renseignée'}
              InputProps={{
                readOnly: true,
                startAdornment: <MedicalServices sx={{ mr: 1, color: 'action.active' }} />,
              }}
            />
          </Grid>
        </Grid>

        <Box mt={4}>
          <Typography variant="body2" color="text.secondary">
            Pour modifier vos informations, veuillez contacter l'administrateur du système.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};
