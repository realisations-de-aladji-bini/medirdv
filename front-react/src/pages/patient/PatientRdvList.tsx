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
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack,
  AddCircle,
  Visibility,
  CalendarMonth,
  EventAvailable,
  CheckCircle,
  Cancel,
  MedicalServices,
  HealthAndSafety,
  MonitorHeart,
} from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { RendezVous } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export const PatientRdvList = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [allRdv, setAllRdv] = useState<RendezVous[]>([]);
  const [planifiedRdv, setPlanifiedRdv] = useState<RendezVous[]>([]);
  const [completedRdv, setCompletedRdv] = useState<RendezVous[]>([]);
  const [cancelledRdv, setCancelledRdv] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [patientName, setPatientName] = useState<string>('');

  useEffect(() => {
    loadRendezVous();
    loadPatientInfo();
  }, []);

  const loadPatientInfo = async () => {
    try {
      const userStr = localStorage.getItem('user');
      console.log('User from localStorage:', userStr);
      if (userStr) {
        const user = JSON.parse(userStr);
        console.log('Parsed user:', user);
        if (user.patient_id) {
          const patients = await rdvService.getAllPatients();
          console.log('All patients:', patients);
          const currentPatient = patients.find((p: any) => p.id === user.patient_id);
          console.log('Current patient found:', currentPatient);
          if (currentPatient) {
            const fullName = `${currentPatient.prenom} ${currentPatient.nom}`;
            console.log('Setting patient name to:', fullName);
            setPatientName(fullName);
          }
        }
      }
    } catch (error) {
      console.error('Erreur chargement info patient:', error);
    }
  };

  const loadRendezVous = async () => {
    try {
      const data = await rdvService.getPatientRendezVous();
      
      setAllRdv([...data].sort((a: RendezVous, b: RendezVous) => 
        new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime()
      ));

      setPlanifiedRdv(
        data
          .filter((rdv: RendezVous) => ['planifie', 'confirme'].includes(rdv.statut))
          .sort((a: RendezVous, b: RendezVous) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime())
      );

      setCompletedRdv(
        data
          .filter((rdv: RendezVous) => rdv.statut === 'termine')
          .sort((a: RendezVous, b: RendezVous) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime())
      );

      setCancelledRdv(
        data
          .filter((rdv: RendezVous) => ['annule', 'deplace'].includes(rdv.statut))
          .sort((a: RendezVous, b: RendezVous) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime())
      );
    } catch (error) {
      console.error('Erreur chargement RDV:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'planifie': return 'primary';
      case 'confirme': return 'info';
      case 'termine': return 'success';
      case 'annule': return 'error';
      case 'deplace': return 'warning';
      default: return 'default';
    }
  };

  const getStatutLabel = (statut: string) => {
    switch (statut) {
      case 'planifie': return 'Planifié';
      case 'confirme': return 'Confirmé';
      case 'termine': return 'Terminé';
      case 'annule': return 'Annulé';
      case 'deplace': return 'Déplacé';
      default: return statut;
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

  const renderTable = (data: RendezVous[]) => {
    if (data.length === 0) {
      return (
        <Box textAlign="center" py={6}>
          <Typography color="text.secondary" mb={2}>Aucun rendez-vous</Typography>
          <Button
            variant="contained"
            startIcon={<AddCircle />}
            onClick={() => navigate('/patient/rendez-vous/nouveau')}
          >
            Prendre un rendez-vous
          </Button>
        </Box>
      );
    }

    return (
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
            {data.map((rdv) => (
              <TableRow key={rdv.id} hover>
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
                  <Chip label={getStatutLabel(rdv.statut)} color={getStatutColor(rdv.statut)} size="small" />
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
    );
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
        <Card sx={{ mb: 3, borderRadius: 2 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <IconButton
                onClick={() => navigate('/patient/dashboard')}
                sx={{ background: '#f5f5f5', '&:hover': { background: '#e0e0e0' } }}
              >
                <ArrowBack />
              </IconButton>
              <Box flex={1}>
                <Typography variant="h4" fontWeight={700}>
                  {patientName ? `Rendez-vous de ${patientName}` : 'Mes rendez-vous'}
                </Typography>
                <Typography color="text.secondary">
                  Consultez tous vos rendez-vous médicaux
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddCircle />}
                onClick={() => navigate('/patient/rendez-vous/nouveau')}
                sx={{ borderRadius: 3, textTransform: 'none', fontWeight: 600 }}
              >
                Nouveau rendez-vous
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 2 }}>
          <Tabs
            value={tabValue}
            onChange={(_, newValue) => setTabValue(newValue)}
            sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
          >
            <Tab
              icon={<CalendarMonth />}
              label={`Tous (${allRdv.length})`}
              iconPosition="start"
            />
            <Tab
              icon={<EventAvailable />}
              label={`Planifiés (${planifiedRdv.length})`}
              iconPosition="start"
            />
            <Tab
              icon={<CheckCircle />}
              label={`Terminés (${completedRdv.length})`}
              iconPosition="start"
            />
            <Tab
              icon={<Cancel />}
              label={`Annulés (${cancelledRdv.length})`}
              iconPosition="start"
            />
          </Tabs>

          <CardContent>
            {tabValue === 0 && renderTable(allRdv)}
            {tabValue === 1 && renderTable(planifiedRdv)}
            {tabValue === 2 && renderTable(completedRdv)}
            {tabValue === 3 && renderTable(cancelledRdv)}
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
