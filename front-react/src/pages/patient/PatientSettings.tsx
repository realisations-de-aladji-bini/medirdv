import { useState } from 'react';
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
  Switch,
  FormControlLabel,
  MenuItem,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { ArrowBack, Save, Download, Delete } from '@mui/icons-material';
import { patientService } from '../../services/patientService';
import { useAuth } from '../../hooks/useAuth';
import type { SecurityFormState, NotificationsState, PreferencesState, DeleteAccountState } from '../../types';

export const PatientSettings = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [security, setSecurity] = useState<SecurityFormState>({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
    error: '',
    success: '',
    isChanging: false,
  });

  const [notifications, setNotifications] = useState<NotificationsState>({
    email: true,
    sms: false,
    reminders: true,
  });

  const [preferences, setPreferences] = useState<PreferencesState>({
    language: 'fr',
    timezone: 'Europe/Paris',
    theme: 'light',
  });

  const [deleteAccount, setDeleteAccount] = useState<DeleteAccountState>({
    dialogOpen: false,
    password: '',
    error: '',
  });

  const [exporting, setExporting] = useState(false);

  const handlePasswordChange = async () => {
    setSecurity(prev => ({ ...prev, error: '', success: '' }));

    if (security.newPassword !== security.confirmPassword) {
      setSecurity(prev => ({ ...prev, error: 'Les mots de passe ne correspondent pas' }));
      return;
    }

    if (security.newPassword.length < 8) {
      setSecurity(prev => ({ ...prev, error: 'Le mot de passe doit contenir au moins 8 caractères' }));
      return;
    }

    setSecurity(prev => ({ ...prev, isChanging: true }));
    try {
      await patientService.changePassword({
        currentPassword: security.currentPassword,
        newPassword: security.newPassword,
      });
      setSecurity({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
        error: '',
        success: 'Mot de passe modifié avec succès',
        isChanging: false,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors du changement de mot de passe';
      setSecurity(prev => ({ ...prev, error: message, isChanging: false }));
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    try {
      const blob = await patientService.exportData();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mes-donnees-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch {
      alert('Erreur lors de l\'exportation des données');
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteAccount(prev => ({ ...prev, error: '' }));
    try {
      await patientService.deleteAccount(deleteAccount.password);
      logout();
      navigate('/login');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la suppression du compte';
      setDeleteAccount(prev => ({ ...prev, error: message }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', py: 3 }}>
      <Container maxWidth="md">
        <Card sx={{ borderRadius: 2, mb: 3 }}>
          <CardContent>
            <Box display="flex" alignItems="center" gap={2} mb={3}>
              <IconButton
                onClick={() => navigate('/patient/dashboard')}
                sx={{ background: '#f5f5f5', '&:hover': { background: '#e0e0e0' } }}
              >
                <ArrowBack />
              </IconButton>
              <Typography variant="h4" fontWeight={700}>
                Paramètres
              </Typography>
            </Box>

            {/* Sécurité */}
            <Box mb={4}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                🔒 Sécurité
              </Typography>
              {security.error && <Alert severity="error" sx={{ mb: 2 }}>{security.error}</Alert>}
              {security.success && <Alert severity="success" sx={{ mb: 2 }}>{security.success}</Alert>}
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  fullWidth
                  type="password"
                  label="Mot de passe actuel"
                  value={security.currentPassword}
                  onChange={(e) => setSecurity(prev => ({ ...prev, currentPassword: e.target.value }))}
                />
                <TextField
                  fullWidth
                  type="password"
                  label="Nouveau mot de passe"
                  value={security.newPassword}
                  onChange={(e) => setSecurity(prev => ({ ...prev, newPassword: e.target.value }))}
                  helperText="Minimum 8 caractères"
                />
                <TextField
                  fullWidth
                  type="password"
                  label="Confirmer le mot de passe"
                  value={security.confirmPassword}
                  onChange={(e) => setSecurity(prev => ({ ...prev, confirmPassword: e.target.value }))}
                />
                <Button
                  variant="contained"
                  startIcon={<Save />}
                  onClick={handlePasswordChange}
                  disabled={security.isChanging || !security.currentPassword || !security.newPassword || !security.confirmPassword}
                >
                  {security.isChanging ? 'Modification...' : 'Changer le mot de passe'}
                </Button>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Notifications */}
            <Box mb={4}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                🔔 Notifications
              </Typography>
              <Box display="flex" flexDirection="column" gap={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notifications.email}
                      onChange={(e) => setNotifications(prev => ({ ...prev, email: e.target.checked }))}
                    />
                  }
                  label="Notifications par email"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={notifications.sms}
                      onChange={(e) => setNotifications(prev => ({ ...prev, sms: e.target.checked }))}
                    />
                  }
                  label="Notifications par SMS"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={notifications.reminders}
                      onChange={(e) => setNotifications(prev => ({ ...prev, reminders: e.target.checked }))}
                    />
                  }
                  label="Rappels de rendez-vous"
                />
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Préférences */}
            <Box mb={4}>
              <Typography variant="h6" fontWeight={600} mb={2}>
                ⚙️ Préférences
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <TextField
                  fullWidth
                  select
                  label="Langue"
                  value={preferences.language}
                  onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value }))}
                >
                  <MenuItem value="fr">Français</MenuItem>
                  <MenuItem value="en">English</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  select
                  label="Fuseau horaire"
                  value={preferences.timezone}
                  onChange={(e) => setPreferences(prev => ({ ...prev, timezone: e.target.value }))}
                >
                  <MenuItem value="Europe/Paris">Europe/Paris (GMT+1)</MenuItem>
                  <MenuItem value="America/New_York">America/New_York (GMT-5)</MenuItem>
                </TextField>
                <TextField
                  fullWidth
                  select
                  label="Thème"
                  value={preferences.theme}
                  onChange={(e) => setPreferences(prev => ({ ...prev, theme: e.target.value as 'light' | 'dark' | 'auto' }))}
                >
                  <MenuItem value="light">Clair</MenuItem>
                  <MenuItem value="dark">Sombre</MenuItem>
                  <MenuItem value="auto">Automatique</MenuItem>
                </TextField>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* RGPD */}
            <Box>
              <Typography variant="h6" fontWeight={600} mb={2}>
                🛡️ RGPD & Confidentialité
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Conformément au RGPD, vous avez le droit d'exporter ou de supprimer vos données personnelles.
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Button
                  variant="outlined"
                  startIcon={<Download />}
                  onClick={handleExportData}
                  disabled={exporting}
                >
                  {exporting ? 'Exportation...' : 'Exporter mes données'}
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => setDeleteAccount(prev => ({ ...prev, dialogOpen: true }))}
                >
                  Supprimer mon compte
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* Dialog de confirmation de suppression */}
      <Dialog open={deleteAccount.dialogOpen} onClose={() => setDeleteAccount(prev => ({ ...prev, dialogOpen: false }))}>
        <DialogTitle>Supprimer mon compte</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" mb={2}>
            ⚠️ Cette action est irréversible. Toutes vos données seront définitivement supprimées.
          </Typography>
          {deleteAccount.error && <Alert severity="error" sx={{ mb: 2 }}>{deleteAccount.error}</Alert>}
          <TextField
            fullWidth
            type="password"
            label="Confirmez votre mot de passe"
            value={deleteAccount.password}
            onChange={(e) => setDeleteAccount(prev => ({ ...prev, password: e.target.value }))}
            autoFocus
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteAccount({ dialogOpen: false, password: '', error: '' });
          }}>
            Annuler
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteAccount}
            disabled={!deleteAccount.password}
          >
            Supprimer définitivement
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
