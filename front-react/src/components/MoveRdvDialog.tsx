import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Alert,
  Stack,
} from '@mui/material';
import type { MoveRdvDialogProps } from '../types';

export const MoveRdvDialog = ({ open, rdv, onClose, onMove }: MoveRdvDialogProps) => {
  const [newDate, setNewDate] = useState('');
  const [motif, setMotif] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!newDate) {
      setError('Veuillez sélectionner une nouvelle date');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onMove(newDate, motif);
      onClose();
      setNewDate('');
      setMotif('');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { details?: string[] } } };
      setError(error.response?.data?.details?.join(', ') || 'Erreur lors du déplacement');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setNewDate('');
    setMotif('');
    setError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>Déplacer le rendez-vous</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {rdv && (
            <Alert severity="info">
              Date actuelle : {new Date(rdv.date_rdv).toLocaleString('fr-FR')}
            </Alert>
          )}

          <TextField
            label="Nouvelle date et heure"
            type="datetime-local"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
          />

          <TextField
            label="Motif du déplacement"
            multiline
            rows={3}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder="Ex: Contrainte professionnelle, maladie, etc."
            fullWidth
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} disabled={loading}>
          Annuler
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          color="primary"
        >
          {loading ? 'Déplacement...' : 'Déplacer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
