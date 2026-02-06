import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  Divider,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Delete,
  Person,
  CalendarMonth,
  MedicalServices,
  Description,
  SwapHoriz,
  CheckCircle,
  Cancel,
} from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { RendezVous, AxiosError } from '../../types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { MoveRdvDialog } from '../../components/MoveRdvDialog';
import { useAuth } from '../../hooks/useAuth';

export const RdvDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [rdv, setRdv] = useState<RendezVous | null>(null);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [moveDialogOpen, setMoveDialogOpen] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [editFormData, setEditFormData] = useState<{
    date_rdv: string;
    type_visite: string;
    notes: string;
  }>({
    date_rdv: '',
    type_visite: '',
    notes: '',
  });

  const loadRdv = useCallback(async () => {
    try {
      const data = await rdvService.getRendezVousById(Number(id));
      setRdv(data);
      setEditFormData({
        date_rdv: data.date_rdv,
        type_visite: data.type_visite,
        notes: data.notes || '',
      });
    } catch (error) {
      console.error('Erreur chargement RDV:', error);
      setError('Erreur lors du chargement du rendez-vous');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      loadRdv();
    }
  }, [id, loadRdv]);

  const handleEdit = async () => {
    try {
      await rdvService.updateRendezVous(Number(id), editFormData as unknown as Partial<RendezVous>);
      setEditDialogOpen(false);
      loadRdv();
    } catch (error) {
      const message = error instanceof Error && 'response' in error 
        ? ((error as AxiosError).response?.data?.message || 'Erreur lors de la mise à jour')
        : 'Erreur lors de la mise à jour';
      setError(message);
    }
  };

  const handleCancel = async () => {
    try {
      // Annuler le RDV en changeant son statut à 'annule'
      await rdvService.updateRendezVous(Number(id), { statut: 'annule' });
      setDeleteDialogOpen(false);
      setSuccessMessage('Rendez-vous annulé avec succès');
      loadRdv();
    } catch (error) {
      const message = error instanceof Error && 'response' in error 
        ? ((error as AxiosError).response?.data?.message || 'Erreur lors de l\'annulation')
        : 'Erreur lors de l\'annulation';
      setError(message);
      setDeleteDialogOpen(false);
    }
  };

  const handleDelete = async () => {
    try {
      await rdvService.deleteRendezVous(Number(id));
      navigate(user?.role === 'patient' ? '/patient/dashboard' : '/rendez-vous');
    } catch (error) {
      const message = error instanceof Error && 'response' in error 
        ? ((error as AxiosError).response?.data?.message || 'Erreur lors de la suppression')
        : 'Erreur lors de la suppression';
      setError(message);
    }
  };

  const handleMove = async (newDate: string, motif: string) => {
    await rdvService.moveRendezVous(Number(id), newDate, motif);
    setSuccessMessage('Rendez-vous déplacé avec succès');
    setMoveDialogOpen(false);
    loadRdv();
  };

  const handleConfirm = async () => {
    try {
      await rdvService.confirmRendezVous(Number(id));
      setSuccessMessage('Rendez-vous confirmé avec succès');
      loadRdv();
    } catch (error) {
      const message = error instanceof Error && 'response' in error 
        ? ((error as AxiosError).response?.data?.message || 'Erreur lors de la confirmation')
        : 'Erreur lors de la confirmation';
      setError(message);
    }
  };

  const getStatutLabel = (statut: string) => {
    switch (statut) {
      case 'planifie': return 'Planifié';
      case 'confirme': return 'Confirmé';
      case 'termine': return 'Terminé';
      case 'deplace': return 'Déplacé';
      case 'annule': return 'Annulé';
      default: return statut;
    }
  };

  const getStatutColor = (statut: string) => {
    switch (statut) {
      case 'planifie': return 'primary';
      case 'confirme': return 'info';
      case 'termine': return 'success';
      case 'deplace': return 'warning';
      case 'annule': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!rdv) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error">Rendez-vous introuvable</Alert>
      </Container>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 3 }}>
      <Container maxWidth="md">
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
        {successMessage && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccessMessage('')}>{successMessage}</Alert>}

        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <IconButton
                onClick={() => navigate(-1)}
                sx={{ background: '#f5f5f5', '&:hover': { background: '#e0e0e0' } }}
              >
                <ArrowBack />
              </IconButton>
              <Box flex={1}>
                <Typography variant="h4" fontWeight={700}>
                  Détails du rendez-vous
                </Typography>
              </Box>
              <Box display="flex" gap={1}>
                {user?.role === 'patient' && ['planifie', 'confirme'].includes(rdv.statut) && (
                  <>
                    {rdv.statut === 'planifie' && (
                      <Button
                        variant="outlined"
                        startIcon={<CheckCircle />}
                        onClick={handleConfirm}
                        color="success"
                      >
                        Confirmer
                      </Button>
                    )}
                    <Button
                      variant="outlined"
                      startIcon={<SwapHoriz />}
                      onClick={() => setMoveDialogOpen(true)}
                      color="primary"
                    >
                      Reprogrammer
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Cancel />}
                      onClick={() => {
                        const rdvDate = new Date(rdv.date_rdv);
                        const now = new Date();
                        const hoursDiff = (rdvDate.getTime() - now.getTime()) / (1000 * 60 * 60);
                        
                        if (hoursDiff < 24) {
                          setError('Annulation impossible : moins de 24h avant le RDV. Veuillez contacter le service.');
                        } else {
                          setDeleteDialogOpen(true);
                        }
                      }}
                      color="error"
                    >
                      Annuler
                    </Button>
                  </>
                )}
                {user?.role === 'medecin' && !['termine', 'annule'].includes(rdv.statut) && (
                  <>
                    {rdv.statut === 'planifie' && (
                      <Button
                        variant="contained"
                        startIcon={<CheckCircle />}
                        onClick={handleConfirm}
                        color="success"
                      >
                        Confirmer
                      </Button>
                    )}
                    <Button
                      variant="outlined"
                      startIcon={<SwapHoriz />}
                      onClick={() => setMoveDialogOpen(true)}
                      color="primary"
                    >
                      Reprogrammer
                    </Button>
                    <Button
                      variant="outlined"
                      startIcon={<Cancel />}
                      onClick={() => setDeleteDialogOpen(true)}
                      color="error"
                    >
                      Annuler
                    </Button>
                  </>
                )}
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box display="flex" flexDirection="column" gap={3}>
              <Box display="flex" alignItems="center" gap={2}>
                <CalendarMonth color="primary" fontSize="large" />
                <Box>
                  <Typography color="text.secondary" fontSize="0.875rem">
                    Date et heure
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {format(new Date(rdv.date_rdv), 'EEEE dd MMMM yyyy à HH:mm', { locale: fr })}
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" alignItems="center" gap={2}>
                <Person color="primary" fontSize="large" />
                <Box>
                  <Typography color="text.secondary" fontSize="0.875rem">
                    {user?.role === 'patient' ? 'Médecin' : 'Patient'}
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {user?.role === 'patient'
                      ? `Dr ${rdv.medecin_nom} ${rdv.medecin_prenom}`
                      : `${rdv.patient_nom} ${rdv.patient_prenom}`}
                  </Typography>
                  {user?.role === 'patient' && (
                    <Typography color="text.secondary" fontSize="0.875rem">
                      {rdv.medecin_specialite}
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box display="flex" alignItems="center" gap={2}>
                <MedicalServices color="primary" fontSize="large" />
                <Box>
                  <Typography color="text.secondary" fontSize="0.875rem">
                    Type de visite
                  </Typography>
                  <Typography variant="h6" fontWeight={600}>
                    {rdv.type_visite}
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" alignItems="center" gap={2}>
                <Chip
                  label={getStatutLabel(rdv.statut)}
                  color={getStatutColor(rdv.statut)}
                  sx={{ fontSize: '1rem', px: 2, py: 1.5, fontWeight: 500 }}
                />
              </Box>

              {rdv.notes && (
                <Box display="flex" alignItems="start" gap={2}>
                  <Description color="primary" fontSize="large" />
                  <Box>
                    <Typography color="text.secondary" fontSize="0.875rem">
                      Notes
                    </Typography>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap', mt: 1 }}>
                      {rdv.notes}
                    </Typography>
                  </Box>
                </Box>
              )}

              {/* Informations sur la traçabilité */}
              {['annule', 'deplace'].includes(rdv.statut) && (
                <Box 
                  sx={{ 
                    mt: 3, 
                    p: 2, 
                    background: rdv.statut === 'annule' ? '#ffebee' : '#fff8e1',
                    borderRadius: 2,
                    borderLeft: `4px solid ${rdv.statut === 'annule' ? '#d32f2f' : '#f57c00'}`
                  }}
                >
                  <Typography variant="body2" fontWeight={600} color={rdv.statut === 'annule' ? 'error' : 'warning.dark'}>
                    {rdv.statut === 'annule' ? '🔴 Rendez-vous annulé' : '🔄 Rendez-vous déplacé'}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" mt={0.5}>
                    Cet événement est conservé dans l'historique pour assurer la traçabilité complète.
                  </Typography>
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>

        {/* Dialog de modification */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Modifier le rendez-vous</DialogTitle>
          <DialogContent>
            <Box display="flex" flexDirection="column" gap={2} mt={1}>
              <TextField
                label="Date et heure"
                type="datetime-local"
                value={editFormData.date_rdv}
                onChange={(e) => setEditFormData({ ...editFormData, date_rdv: e.target.value })}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
              <TextField
                label="Type de visite"
                select
                value={editFormData.type_visite}
                onChange={(e) => setEditFormData({ ...editFormData, type_visite: e.target.value })}
                fullWidth
              >
                <MenuItem value="consultation">Consultation</MenuItem>
                <MenuItem value="prevention">Prévention</MenuItem>
                <MenuItem value="suivi">Suivi</MenuItem>
              </TextField>
              <TextField
                label="Notes"
                multiline
                rows={4}
                value={editFormData.notes}
                onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                fullWidth
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleEdit} variant="contained">
              Enregistrer
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog d'annulation */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Confirmer l'annulation</DialogTitle>
          <DialogContent>
            <Typography>
              Êtes-vous sûr de vouloir annuler ce rendez-vous ? {user?.role === 'medecin' && 'L\'historique sera conservé et le statut passera à "Annulé".'}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Retour</Button>
            <Button 
              onClick={handleCancel} 
              variant="contained" 
              color="error"
            >
              Annuler le RDV
            </Button>
          </DialogActions>
        </Dialog>

        {/* Dialog de déplacement */}
        <MoveRdvDialog
          open={moveDialogOpen}
          rdv={rdv}
          onClose={() => setMoveDialogOpen(false)}
          onMove={handleMove}
        />
      </Container>
    </Box>
  );
};
