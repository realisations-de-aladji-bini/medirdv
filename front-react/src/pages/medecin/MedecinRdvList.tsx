import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  TextField,
  MenuItem,
  InputAdornment,
  CircularProgress,
  Button,
  Avatar,
} from '@mui/material';
import { Search, FilterList } from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { RendezVous } from '../../types';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export const MedecinRdvList = () => {
  const navigate = useNavigate();
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [filteredRdv, setFilteredRdv] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('tous');
  const [typeFilter, setTypeFilter] = useState('tous');
  const [sortBy, setSortBy] = useState('date_desc');

  useEffect(() => {
    loadRendezVous();
  }, []);

  const filterAndSortRdv = useCallback(() => {
    let filtered = [...rendezVous];

    // Filtre par statut
    if (statusFilter !== 'tous') {
      filtered = filtered.filter((rdv) => rdv.statut === statusFilter);
    }

    // Filtre par type de visite
    if (typeFilter !== 'tous') {
      filtered = filtered.filter((rdv) => rdv.type_visite === typeFilter);
    }

    // Filtre par recherche (nom du patient)
    if (searchTerm) {
      filtered = filtered.filter((rdv) => {
        const patientName = `${rdv.patient?.prenom} ${rdv.patient?.nom}`.toLowerCase();
        return patientName.includes(searchTerm.toLowerCase());
      });
    }

    // Tri
    filtered.sort((a, b) => {
      const dateA = new Date(a.date_rdv).getTime();
      const dateB = new Date(b.date_rdv).getTime();

      switch (sortBy) {
        case 'date_asc':
          return dateA - dateB;
        case 'date_desc':
          return dateB - dateA;
        case 'patient':
          return `${a.patient?.nom}`.localeCompare(`${b.patient?.nom}`);
        default:
          return dateB - dateA;
      }
    });

    setFilteredRdv(filtered);
  }, [rendezVous, searchTerm, statusFilter, typeFilter, sortBy]);

  useEffect(() => {
    filterAndSortRdv();
  }, [filterAndSortRdv]);

  const loadRendezVous = async () => {
    try {
      const data = await rdvService.getAllRendezVous();
      setRendezVous(data);
    } catch (error) {
      console.error('Erreur lors du chargement des rendez-vous:', error);
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Container maxWidth="xl">
        <Typography variant="h4" fontWeight={700} mb={3}>
          Tous les rendez-vous
        </Typography>

        <Card sx={{ borderRadius: 2, mb: 3 }}>
          <CardContent>
            <Box display="flex" gap={2} mb={3} flexWrap="wrap">
              <TextField
                placeholder="Rechercher un patient..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
                sx={{ flex: '1 1 300px', minWidth: '200px' }}
              />

              <TextField
                select
                label="Statut"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ minWidth: 150 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FilterList />
                    </InputAdornment>
                  ),
                }}
              >
                <MenuItem value="tous">Tous</MenuItem>
                <MenuItem value="planifie">Planifiés</MenuItem>
                <MenuItem value="termine">Terminés</MenuItem>
                <MenuItem value="annule">Annulés</MenuItem>
              </TextField>

              <TextField
                select
                label="Type de visite"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="tous">Tous</MenuItem>
                <MenuItem value="consultation">Consultation</MenuItem>
                <MenuItem value="suivi">Suivi</MenuItem>
                <MenuItem value="urgence">Urgence</MenuItem>
              </TextField>

              <TextField
                select
                label="Trier par"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{ minWidth: 150 }}
              >
                <MenuItem value="date_desc">Date (récent)</MenuItem>
                <MenuItem value="date_asc">Date (ancien)</MenuItem>
                <MenuItem value="patient">Patient (A-Z)</MenuItem>
              </TextField>
            </Box>

            <Typography variant="body2" color="text.secondary" mb={2}>
              {filteredRdv.length} rendez-vous trouvé(s)
            </Typography>

            {filteredRdv.length === 0 ? (
              <Box textAlign="center" py={6}>
                <Typography color="text.secondary" variant="h6">
                  Aucun rendez-vous trouvé
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Essayez de modifier vos filtres de recherche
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
                      <TableCell><strong>Notes</strong></TableCell>
                      <TableCell align="right"><strong>Action</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredRdv.map((rdv) => (
                      <TableRow
                        key={rdv.id}
                        sx={{
                          '&:hover': { background: '#f5f7fa' },
                          cursor: 'pointer',
                        }}
                        onClick={() => navigate(`/medecin/rendez-vous/${rdv.id}`)}
                      >
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {format(parseISO(rdv.date_rdv), 'dd MMM yyyy', { locale: fr })}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {format(parseISO(rdv.date_rdv), 'HH:mm', { locale: fr })}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={500}>
                              {rdv.patient?.prenom} {rdv.patient?.nom}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {rdv.patient?.email}
                            </Typography>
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
                        <TableCell>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              maxWidth: 200,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {rdv.notes || '-'}
                          </Typography>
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
