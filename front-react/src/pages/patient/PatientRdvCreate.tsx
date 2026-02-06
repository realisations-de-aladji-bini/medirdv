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
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { ArrowBack, Save } from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { RendezVous, Medecin } from '../../types';

export const PatientRdvCreate = () => {
  const navigate = useNavigate();
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    medecin_id: '',
    date_rdv: '',
    type_visite: 'consultation',
    notes: '',
  });

  useEffect(() => {
    loadMedecins();
  }, []);

  const loadMedecins = async () => {
    try {
      const data = await rdvService.getAllMedecins();
      setMedecins(data);
    } catch {
      setError('Erreur lors du chargement des médecins');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.medecin_id || !formData.date_rdv) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Vérifier que la date est dans le futur
    const selectedDate = new Date(formData.date_rdv);
    const now = new Date();
    if (selectedDate < now) {
      setError('La date du rendez-vous doit être dans le futur');
      return;
    }

    setSaving(true);
    try {
      const rdvData = {
        medecin_id: Number(formData.medecin_id),
        date_rdv: formData.date_rdv,
        type_visite: formData.type_visite,
        notes: formData.notes || undefined,
      };
      
      const newRdv = await rdvService.createRendezVous(rdvData as unknown as Partial<RendezVous>);
      console.log('RDV créé avec succès:', newRdv);
      
      setSuccess('Rendez-vous créé avec succès ! Redirection...');
      setSaving(false);
      
      // Redirection avec un petit délai pour afficher le message de succès
      setTimeout(() => {
        navigate('/patient/dashboard', { replace: true });
      }, 1500);
    } catch (err: unknown) {
      console.error('Erreur création RDV:', err);
      const error = err as { response?: { data?: { details?: string[]; error?: string } } };
      const details = error.response?.data?.details;
      const message = details && Array.isArray(details)
        ? details.join(' • ')
        : error.response?.data?.error || 'Erreur lors de la création du rendez-vous';
      setError(message);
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

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 3 }}>
      <Container maxWidth="sm">
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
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
              <Typography variant="h4" fontWeight={700}>
                Nouveau rendez-vous
              </Typography>
            </Box>

            <form onSubmit={handleSubmit}>
              <Box display="flex" flexDirection="column" gap={3}>
                <TextField
                  fullWidth
                  select
                  label="Médecin *"
                  name="medecin_id"
                  value={formData.medecin_id}
                  onChange={handleChange}
                  required
                  helperText="Sélectionnez le médecin à consulter"
                >
                  {medecins.map((medecin) => (
                    <MenuItem key={medecin.id} value={medecin.id}>
                      Dr {medecin.prenom} {medecin.nom} - {medecin.specialite}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  type="datetime-local"
                  label="Date et heure *"
                  name="date_rdv"
                  value={formData.date_rdv}
                  onChange={handleChange}
                  required
                  InputLabelProps={{ shrink: true }}
                  helperText="Choisissez une date et heure future"
                />

                <TextField
                  fullWidth
                  select
                  label="Type de visite *"
                  name="type_visite"
                  value={formData.type_visite}
                  onChange={handleChange}
                  required
                >
                  <MenuItem value="consultation">Consultation</MenuItem>
                  <MenuItem value="prevention">Prévention</MenuItem>
                  <MenuItem value="suivi">Suivi</MenuItem>
                  <MenuItem value="urgence">Urgence</MenuItem>
                  <MenuItem value="controle">Contrôle</MenuItem>
                </TextField>

                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Notes (optionnel)"
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Ajoutez des informations complémentaires..."
                  helperText="Décrivez les symptômes ou la raison de la consultation"
                />

                <Box display="flex" gap={2} justifyContent="flex-end">
                  <Button onClick={() => navigate('/patient/dashboard')}>
                    Annuler
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    startIcon={<Save />}
                    disabled={saving}
                  >
                    {saving ? 'Création...' : 'Créer le rendez-vous'}
                  </Button>
                </Box>
              </Box>
            </form>
          </CardContent>
        </Card>

        {medecins.length === 0 && !loading && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Aucun médecin disponible pour le moment. Veuillez réessayer plus tard.
          </Alert>
        )}
      </Container>
    </Box>
  );
};
