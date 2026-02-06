import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  Avatar,
} from '@mui/material';
import { CalendarMonth, CheckCircle, Schedule, People, Add } from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { RendezVous, Patient } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export const MedecinDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [rdvData, patientsData] = await Promise.all([
        rdvService.getAllRendezVous(),
        rdvService.getAllPatients(),
      ]);
      setRendezVous(rdvData);
      setPatients(patientsData);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  const now = new Date();
  const upcomingRdv = rendezVous.filter(
    (rdv) => rdv.statut === 'planifie' && new Date(rdv.date_rdv) >= now
  ).sort((a, b) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime());

  const completedRdv = rendezVous.filter((rdv) => rdv.statut === 'termine');
  const totalRdv = rendezVous.length;

  const stats = [
    {
      title: 'Rendez-vous à venir',
      value: upcomingRdv.length,
      icon: <Schedule sx={{ fontSize: 40 }} />,
      color: '#667eea',
    },
    {
      title: 'Total rendez-vous',
      value: totalRdv,
      icon: <CalendarMonth sx={{ fontSize: 40 }} />,
      color: '#764ba2',
    },
    {
      title: 'Rendez-vous terminés',
      value: completedRdv.length,
      icon: <CheckCircle sx={{ fontSize: 40 }} />,
      color: '#43a047',
    },
    {
      title: 'Patients',
      value: patients.length,
      icon: <People sx={{ fontSize: 40 }} />,
      color: '#fb8c00',
    },
  ];

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case 'planifie':
        return 'primary';
      case 'termine':
        return 'success';
      case 'annule':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (statut: string) => {
    switch (statut) {
      case 'planifie':
        return 'Planifié';
      case 'termine':
        return 'Terminé';
      case 'annule':
        return 'Annulé';
      default:
        return statut;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Container maxWidth="xl">
        <Box mb={4}>
          <Typography variant="h4" fontWeight={700} mb={1}>
            Tableau de bord
          </Typography>
          <Typography color="text.secondary">
            Bienvenue, Dr {user?.prenom} {user?.nom}
          </Typography>
        </Box>

        {/* Statistiques */}
        <Box display="flex" flexWrap="wrap" gap={3} mb={4}>
          {stats.map((stat, index) => (
            <Box flex="1 1 calc(25% - 18px)" minWidth="250px" key={index}>
              <Card
                sx={{
                  borderRadius: 2,
                  background: `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}dd 100%)`,
                  color: 'white',
                  cursor: 'pointer',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                  },
                }}
                onClick={() => {
                  if (stat.title === 'Patients') {
                    navigate('/medecin/patients');
                  } else {
                    navigate('/medecin/rendez-vous');
                  }
                }}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box>
                      <Typography variant="h3" fontWeight={700}>
                        {stat.value}
                      </Typography>
                      <Typography variant="body2" sx={{ opacity: 0.9 }}>
                        {stat.title}
                      </Typography>
                    </Box>
                    <Box sx={{ opacity: 0.7 }}>{stat.icon}</Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>

        {/* Rendez-vous à venir */}
        <Card sx={{ borderRadius: 2, mb: 3 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h6" fontWeight={600}>
                📅 Prochains rendez-vous
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/medecin/rendez-vous')}
              >
                Voir tout
              </Button>
            </Box>

            {upcomingRdv.length === 0 ? (
              <Box textAlign="center" py={4}>
                <Typography color="text.secondary">
                  Aucun rendez-vous à venir
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: '#f5f7fa' }}>
                      <TableCell><strong>Date</strong></TableCell>
                      <TableCell><strong>Patient</strong></TableCell>
                      <TableCell><strong>Type</strong></TableCell>
                      <TableCell><strong>Statut</strong></TableCell>
                      <TableCell align="right"><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {upcomingRdv.slice(0, 5).map((rdv) => (
                      <TableRow
                        key={rdv.id}
                        sx={{
                          '&:hover': { background: '#f5f7fa' },
                          cursor: 'pointer',
                        }}
                        onClick={() => navigate(`/medecin/rendez-vous/${rdv.id}`)}
                      >
                        <TableCell>
                          {format(parseISO(rdv.date_rdv), 'dd MMMM yyyy HH:mm', { locale: fr })}
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Avatar sx={{ width: 32, height: 32, fontSize: '0.875rem' }}>
                              {rdv.patient?.prenom?.[0]}{rdv.patient?.nom?.[0]}
                            </Avatar>
                            {rdv.patient?.prenom} {rdv.patient?.nom}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ textTransform: 'capitalize' }}>
                          {rdv.type_visite}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getStatusLabel(rdv.statut)}
                            color={getStatusColor(rdv.statut)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Button
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/medecin/rendez-vous/${rdv.id}`);
                            }}
                          >
                            Détails
                          </Button>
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
