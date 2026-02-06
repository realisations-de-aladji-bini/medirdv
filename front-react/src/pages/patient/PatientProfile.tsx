import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  TextField,
  Avatar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import { patientService } from '../../services/patientService';
import type { PatientProfile as PatientProfileData } from '../../services/patientService';
import type { AxiosError } from '../../types';

export const PatientProfile = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<PatientProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    telephone: '',
    date_naissance: '',
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      console.log('Chargement du profil patient...');
      const data = await patientService.getProfile();
      console.log('Profil reçu:', data);
      setProfile(data);
      setFormData({
        nom: data.patient.nom,
        prenom: data.patient.prenom,
        telephone: data.patient.telephone || '',
        date_naissance: data.patient.date_naissance || '',
      });
    } catch (err) {
      console.error('Erreur lors du chargement du profil:', err);
      setError('Erreur lors du chargement du profil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      await patientService.updateProfile(formData);
      setSuccess('Profil mis à jour avec succès');
      setEditMode(false);
      loadProfile();
    } catch (err) {
      const message = err instanceof Error && 'response' in err 
        ? ((err as AxiosError).response?.data?.message || 'Erreur lors de la mise à jour')
        : 'Erreur lors de la mise à jour';
      setError(message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!profile) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">
          Impossible de charger le profil. {error || 'Veuillez réessayer.'}
        </Alert>
        <Button onClick={() => navigate('/patient/dashboard')} sx={{ mt: 2 }}>
          Retour au tableau de bord
        </Button>
      </Container>
    );
  }

  const initials = `${profile.patient.prenom[0]}${profile.patient.nom[0]}`.toUpperCase();

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 3 }}>
      <Container maxWidth="md">
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <IconButton
                onClick={() => navigate('/patient/dashboard')}
                sx={{ background: '#f5f5f5', '&:hover': { background: '#e0e0e0' } }}
              >
                <ArrowBack />
              </IconButton>
              <Box flex={1}>
                <Typography variant="h4" fontWeight={700}>
                  Mon profil
                </Typography>
              </Box>
              {!editMode ? (
                <Button variant="contained" onClick={() => setEditMode(true)}>
                  Modifier
                </Button>
              ) : (
                <Box display="flex" gap={1}>
                  <Button onClick={() => { setEditMode(false); loadProfile(); }}>
                    Annuler
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                </Box>
              )}
            </Box>

            <Box display="flex" flexDirection="column" alignItems="center" mb={4}>
              <Avatar
                sx={{
                  width: 120,
                  height: 120,
                  fontSize: '3rem',
                  background: '#1976d2',
                  mb: 2,
                }}
              >
                {initials}
              </Avatar>
              <Typography variant="h5" fontWeight={600}>
                {profile.patient.prenom} {profile.patient.nom}
              </Typography>
              <Typography color="text.secondary">{profile.user.email}</Typography>
            </Box>

            <Box display="flex" flexWrap="wrap" gap={3}>
              <Box flex="1 1 calc(50% - 12px)" minWidth="300px">
                <TextField
                  fullWidth
                  label="Nom"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  disabled={!editMode}
                />
              </Box>
              <Box flex="1 1 calc(50% - 12px)" minWidth="300px">
                <TextField
                  fullWidth
                  label="Prénom"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  disabled={!editMode}
                />
              </Box>
              <Box width="100%">
                <TextField
                  fullWidth
                  label="Email"
                  value={profile.patient.email}
                  disabled
                  helperText="L'email ne peut pas être modifié"
                />
              </Box>
              <Box flex="1 1 calc(50% - 12px)" minWidth="300px">
                <TextField
                  fullWidth
                  label="Téléphone"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  disabled={!editMode}
                />
              </Box>
              <Box flex="1 1 calc(50% - 12px)" minWidth="300px">
                <TextField
                  fullWidth
                  label="Date de naissance"
                  type="date"
                  name="date_naissance"
                  value={formData.date_naissance}
                  onChange={handleChange}
                  disabled={!editMode}
                  InputLabelProps={{ shrink: true }}
                />
              </Box>
            </Box>

            <Box mt={4} p={3} sx={{ background: '#f5f7fa', borderRadius: 2 }}>
              <Typography variant="h6" fontWeight={600} mb={3}>
                Statistiques
              </Typography>
              <Box display="grid" gridTemplateColumns="repeat(4, 1fr)" gap={3}>
                <Box textAlign="center" p={2} sx={{ background: 'white', borderRadius: 2 }}>
                  <Typography variant="h3" color="primary" fontWeight={700}>
                    {profile.stats.total_rdv}
                  </Typography>
                  <Typography color="text.secondary" fontSize="0.875rem" mt={1}>
                    Total rendez-vous
                  </Typography>
                </Box>
                <Box textAlign="center" p={2} sx={{ background: 'white', borderRadius: 2 }}>
                  <Typography variant="h3" color="info.main" fontWeight={700}>
                    {profile.stats.rdv_a_venir}
                  </Typography>
                  <Typography color="text.secondary" fontSize="0.875rem" mt={1}>
                    À venir
                  </Typography>
                </Box>
                <Box textAlign="center" p={2} sx={{ background: 'white', borderRadius: 2 }}>
                  <Typography variant="h3" color="success.main" fontWeight={700}>
                    {profile.stats.rdv_termines}
                  </Typography>
                  <Typography color="text.secondary" fontSize="0.875rem" mt={1}>
                    Terminés
                  </Typography>
                </Box>
                <Box textAlign="center" p={2} sx={{ background: 'white', borderRadius: 2 }}>
                  <Typography variant="h3" color="error.main" fontWeight={700}>
                    {profile.stats.rdv_annules}
                  </Typography>
                  <Typography color="text.secondary" fontSize="0.875rem" mt={1}>
                    Annulés
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
