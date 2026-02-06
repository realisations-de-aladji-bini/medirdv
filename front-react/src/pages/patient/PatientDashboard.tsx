import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
} from '@mui/material';
import {
  EventAvailable,
  CalendarMonth,
  CheckCircle,
  Schedule,
  WavingHand,
  AccountCircle,
  Person,
  Settings,
  Logout,
  AddCircle,
  Visibility,
  MedicalServices,
  HealthAndSafety,
  MonitorHeart,
  BarChart,
} from '@mui/icons-material';
import { useAuth } from '../../hooks/useAuth';
import { rdvService } from '../../services/rdvService';
import type { RendezVous } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [upcomingRdv, setUpcomingRdv] = useState<RendezVous[]>([]);
  const [pastRdv, setPastRdv] = useState<RendezVous[]>([]);
  const [nextRdv, setNextRdv] = useState<RendezVous | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRendezVous();
  }, []);

  // Recharger les données quand on revient sur la page
  useEffect(() => {
    const handleFocus = () => {
      loadRendezVous();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const [patientName, setPatientName] = useState('Patient');

  const loadPatientInfo = useCallback(async () => {
    if (user?.patient_id) {
      try {
        const patients = await rdvService.getAllPatients();
        const currentPatient = patients.find((p: { id: number; prenom: string }) => p.id === user.patient_id);
        if (currentPatient) {
          setPatientName(currentPatient.prenom);
        }
      } catch (error) {
        console.error('Erreur chargement info patient:', error);
      }
    }
  }, [user]);

  useEffect(() => {
    loadPatientInfo();
  }, [loadPatientInfo]);

  const loadRendezVous = async () => {
    try {
      const data = await rdvService.getPatientRendezVous();
      setRendezVous(data);

      const now = new Date();
      const upcoming = data
        .filter((rdv: RendezVous) => new Date(rdv.date_rdv) >= now && ['planifie', 'confirme'].includes(rdv.statut))
        .sort((a: RendezVous, b: RendezVous) => 
          new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime()
        );

      setNextRdv(upcoming[0] || null);
      setUpcomingRdv(upcoming.slice(0, 5));

      const past = data
        .filter((rdv: RendezVous) => ['termine', 'annule'].includes(rdv.statut))
        .sort((a: RendezVous, b: RendezVous) => 
          new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime()
        )
        .slice(0, 20);

      setPastRdv(past);
    } catch (error) {
      console.error('Erreur chargement RDV:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'planifie': return 'primary';
      case 'termine': return 'success';
      case 'annule': return 'error';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'consultation': return <MedicalServices />;
      case 'prevention': return <HealthAndSafety />;
      case 'suivi': return <MonitorHeart />;
      default: return <CalendarMonth />;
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
      <Container maxWidth="xl">
        {/* En-tête */}
        <Paper sx={{ p: 3, mb: 3, borderRadius: 2 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="h4" fontWeight={700} color="primary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <WavingHand sx={{ color: '#ffa726' }} />
                Bonjour, {patientName} !
              </Typography>
              <Typography color="text.secondary">Bienvenue sur votre espace santé personnel</Typography>
            </Box>
            <Box display="flex" gap={2} alignItems="center">
              <Button
                variant="contained"
                startIcon={<AddCircle />}
                onClick={() => navigate('/patient/rendez-vous/nouveau')}
                sx={{ borderRadius: 3, textTransform: 'none', fontWeight: 600 }}
              >
                Nouveau rendez-vous
              </Button>
              <IconButton
                onClick={handleMenuOpen}
                sx={{
                  width: 56,
                  height: 56,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  '&:hover': { transform: 'scale(1.1)' },
                }}
              >
                <AccountCircle fontSize="large" />
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
                <Box sx={{ px: 2, py: 1 }}>
                  <Typography fontWeight={600}>{user?.email}</Typography>
                  <Chip label="Patient" size="small" color="primary" />
                </Box>
                <Divider />
                <MenuItem onClick={() => { navigate('/patient/profile'); handleMenuClose(); }}>
                  <Person sx={{ mr: 1 }} /> Mon profil
                </MenuItem>
                <MenuItem onClick={() => { navigate('/patient/stats'); handleMenuClose(); }}>
                  <BarChart sx={{ mr: 1 }} /> Statistiques
                </MenuItem>
                <MenuItem onClick={() => { navigate('/patient/settings'); handleMenuClose(); }}>
                  <Settings sx={{ mr: 1 }} /> Paramètres
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <Logout sx={{ mr: 1 }} color="error" /> Déconnexion
                </MenuItem>
              </Menu>
            </Box>
          </Box>
        </Paper>

        {/* Statistiques */}
        <Box display="flex" flexWrap="wrap" gap={3} mb={3}>
          <Box flex="1 1 calc(25% - 18px)" minWidth="250px">
            <Card
              sx={{ cursor: 'pointer', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}
              onClick={() => navigate('/patient/rendez-vous')}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: '#1976d2',
                      color: 'white',
                    }}
                  >
                    <EventAvailable fontSize="large" />
                  </Box>
                  <Box>
                    <Typography variant="h3" fontWeight={700}>{upcomingRdv.length}</Typography>
                    <Typography color="text.secondary" fontSize="0.875rem">RDV à venir</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Box flex="1 1 calc(25% - 18px)" minWidth="250px">
            <Card
              sx={{ cursor: 'pointer', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}
              onClick={() => navigate('/patient/rendez-vous')}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      color: 'white',
                    }}
                  >
                    <CalendarMonth fontSize="large" />
                  </Box>
                  <Box>
                    <Typography variant="h3" fontWeight={700}>{rendezVous.length}</Typography>
                    <Typography color="text.secondary" fontSize="0.875rem">Tous mes RDV</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          <Box flex="1 1 calc(25% - 18px)" minWidth="250px">
            <Card
              sx={{ cursor: 'pointer', transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}
              onClick={() => document.querySelector('#historique')?.scrollIntoView({ behavior: 'smooth' })}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      color: 'white',
                    }}
                  >
                    <CheckCircle fontSize="large" />
                  </Box>
                  <Box>
                    <Typography variant="h3" fontWeight={700}>{pastRdv.length}</Typography>
                    <Typography color="text.secondary" fontSize="0.875rem">RDV terminés</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Box>

          {nextRdv && (
            <Box flex="1 1 calc(25% - 18px)" minWidth="250px">
              <Card sx={{ transition: 'all 0.3s', '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 } }}>
                <CardContent>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Box
                      sx={{
                        width: 64,
                        height: 64,
                        borderRadius: 2,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                        color: 'white',
                      }}
                    >
                      <Schedule fontSize="large" />
                    </Box>
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {format(new Date(nextRdv.date_rdv), 'dd/MM', { locale: fr })}
                      </Typography>
                      <Typography color="text.secondary" fontSize="0.875rem">Prochain RDV</Typography>
                      <Typography color="text.secondary" fontSize="0.75rem">
                        {format(new Date(nextRdv.date_rdv), 'HH:mm', { locale: fr })}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          )}
        </Box>

        {/* Prochains rendez-vous */}
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" fontWeight={600} mb={3}>
              Prochains rendez-vous
            </Typography>
            {upcomingRdv.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Typography color="text.secondary">Aucun rendez-vous à venir</Typography>
                <Button
                  variant="contained"
                  startIcon={<AddCircle />}
                  onClick={() => navigate('/patient/rendez-vous/nouveau')}
                  sx={{ mt: 2 }}
                >
                  Prendre un rendez-vous
                </Button>
              </Box>
            ) : (
              <Box display="flex" flexDirection="column" gap={2}>
                {upcomingRdv.map((rdv) => (
                  <Paper
                    key={rdv.id}
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      '&:hover': { transform: 'translateX(4px)', boxShadow: 3 },
                    }}
                    onClick={() => navigate(`/patient/rendez-vous/${rdv.id}`)}
                  >
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          minWidth: 80,
                          textAlign: 'center',
                          p: 1,
                          borderRadius: 2,
                          background: '#1976d2',
                          color: 'white',
                        }}
                      >
                        <Typography variant="caption">
                          {format(new Date(rdv.date_rdv), 'MMM', { locale: fr })}
                        </Typography>
                        <Typography variant="h4" fontWeight={700}>
                          {format(new Date(rdv.date_rdv), 'dd', { locale: fr })}
                        </Typography>
                        <Typography variant="caption">
                          {format(new Date(rdv.date_rdv), 'HH:mm', { locale: fr })}
                        </Typography>
                      </Box>
                      <Box flex={1}>
                        <Typography variant="h6" fontWeight={600}>
                          Dr {rdv.medecin_nom} {rdv.medecin_prenom}
                        </Typography>
                        <Typography color="text.secondary" fontSize="0.875rem">
                          {rdv.medecin_specialite}
                        </Typography>
                        <Chip
                          icon={getTypeIcon(rdv.type_visite)}
                          label={rdv.type_visite}
                          size="small"
                          sx={{ mt: 0.5 }}
                        />
                      </Box>
                      <IconButton>
                        <Visibility />
                      </IconButton>
                    </Box>
                  </Paper>
                ))}
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Historique */}
        <Card id="historique" sx={{ borderRadius: 2 }}>
          <CardContent>
            <Typography variant="h5" fontWeight={600} mb={3}>
              Historique
            </Typography>
            {pastRdv.length === 0 ? (
              <Typography color="text.secondary" textAlign="center" py={4}>
                Aucun rendez-vous terminé
              </Typography>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Date</strong></TableCell>
                      <TableCell><strong>Médecin</strong></TableCell>
                      <TableCell><strong>Type</strong></TableCell>
                      <TableCell><strong>Statut</strong></TableCell>
                      <TableCell><strong>Actions</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pastRdv.map((rdv) => (
                      <TableRow key={rdv.id} hover sx={{ cursor: 'pointer' }}>
                        <TableCell>
                          {format(new Date(rdv.date_rdv), 'dd/MM/yyyy HH:mm', { locale: fr })}
                        </TableCell>
                        <TableCell>
                          <Typography fontWeight={600}>
                            Dr {rdv.medecin_nom} {rdv.medecin_prenom}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {rdv.medecin_specialite}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getTypeIcon(rdv.type_visite)}
                            {rdv.type_visite}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip label={rdv.statut} color={getStatutColor(rdv.statut)} size="small" />
                        </TableCell>
                        <TableCell>
                          <IconButton onClick={() => navigate(`/patient/rendez-vous/${rdv.id}`)}>
                            <Visibility />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
