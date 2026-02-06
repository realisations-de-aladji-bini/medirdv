import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  IconButton,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  ArrowBack,
  EventAvailable,
  History,
  Cancel,
  SwapHoriz,
} from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import { useAuth } from '../../hooks/useAuth';
import type { RdvStats } from '../../types';

export const PatientStats = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState<RdvStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    if (!user?.patient_id) {
      setError('Utilisateur non identifié');
      setLoading(false);
      return;
    }

    try {
      const data = await rdvService.getPatientStats(user.patient_id);
      setStats(data);
    } catch (err) {
      console.error('Erreur chargement stats:', err);
      setError('Erreur lors du chargement des statistiques');
    } finally {
      setLoading(false);
    }
  }, [user?.patient_id]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const maxFutursActifs = 3;
  const canBookMore = stats && stats.futurs_actifs < maxFutursActifs;

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 3 }}>
      <Container maxWidth="lg">
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <IconButton
                onClick={() => navigate('/patient/dashboard')}
                sx={{ background: '#f5f5f5', '&:hover': { background: '#e0e0e0' } }}
              >
                <ArrowBack />
              </IconButton>
              <Typography variant="h4" fontWeight={700}>
                Mes statistiques
              </Typography>
            </Box>

            {stats && (
              <Box display="flex" flexWrap="wrap" gap={3}>
                {/* RDV Futurs Actifs */}
                <Box
                  flex="1 1 calc(25% - 18px)"
                  minWidth="250px"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: canBookMore ? '#1976d2' : '#d32f2f',
                    color: 'white',
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <EventAvailable sx={{ fontSize: 48 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {stats.futurs_actifs} / {maxFutursActifs}
                      </Typography>
                      <Typography variant="body2">RDV futurs actifs</Typography>
                    </Box>
                  </Box>
                  {!canBookMore && (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      Limite atteinte ! Vous devez annuler ou attendre la fin d'un RDV pour en prendre un nouveau.
                    </Alert>
                  )}
                </Box>

                {/* Historique */}
                <Box
                  flex="1 1 calc(25% - 18px)"
                  minWidth="250px"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    color: 'white',
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <History sx={{ fontSize: 48 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {stats.historique}
                      </Typography>
                      <Typography variant="body2">RDV terminés</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* RDV Annulés */}
                <Box
                  flex="1 1 calc(25% - 18px)"
                  minWidth="250px"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                    color: 'white',
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <Cancel sx={{ fontSize: 48 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {stats.annules}
                      </Typography>
                      <Typography variant="body2">RDV annulés</Typography>
                    </Box>
                  </Box>
                </Box>

                {/* RDV Déplacés */}
                <Box
                  flex="1 1 calc(25% - 18px)"
                  minWidth="250px"
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    background: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
                    color: 'white',
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <SwapHoriz sx={{ fontSize: 48 }} />
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {stats.deplaces}
                      </Typography>
                      <Typography variant="body2">RDV déplacés</Typography>
                    </Box>
                  </Box>
                </Box>
              </Box>
            )}

            <Box mt={4}>
              <Typography variant="h6" gutterBottom fontWeight={600}>
                Règles de réservation
              </Typography>
              <Box component="ul" sx={{ pl: 2 }}>
                <Typography component="li" variant="body2" color="text.secondary">
                  Maximum 3 rendez-vous futurs actifs simultanés
                </Typography>
                <Typography component="li" variant="body2" color="text.secondary">
                  1 seul rendez-vous par jour autorisé
                </Typography>
                <Typography component="li" variant="body2" color="text.secondary">
                  1 rendez-vous actif par spécialité à la fois
                </Typography>
                <Typography component="li" variant="body2" color="text.secondary">
                  Historique illimité conservé
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
