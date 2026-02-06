import { useState, useEffect, useCallback } from 'react';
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
  TextField,
  InputAdornment,
  CircularProgress,
  Avatar,
  Chip,
} from '@mui/material';
import { Search, Email, Phone } from '@mui/icons-material';
import { rdvService } from '../../services/rdvService';
import type { Patient } from '../../types';

export const MedecinPatients = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPatients();
  }, []);

  const filterPatients = useCallback(() => {
    if (!searchTerm) {
      setFilteredPatients(patients);
      return;
    }

    const filtered = patients.filter((patient) => {
      const fullName = `${patient.prenom} ${patient.nom}`.toLowerCase();
      const email = patient.email.toLowerCase();
      const search = searchTerm.toLowerCase();
      return fullName.includes(search) || email.includes(search);
    });

    setFilteredPatients(filtered);
  }, [patients, searchTerm]);

  useEffect(() => {
    filterPatients();
  }, [filterPatients]);

  const loadPatients = async () => {
    try {
      const data = await rdvService.getAllPatients();
      setPatients(data);
    } catch (error) {
      console.error('Erreur lors du chargement des patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (prenom: string, nom: string) => {
    return `${prenom[0]}${nom[0]}`.toUpperCase();
  };

  const calculateAge = (dateNaissance?: string) => {
    if (!dateNaissance) return null;
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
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
          Liste des patients
        </Typography>

        <Card sx={{ borderRadius: 2 }}>
          <CardContent>
            <Box mb={3}>
              <TextField
                fullWidth
                placeholder="Rechercher un patient par nom ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Box>

            <Typography variant="body2" color="text.secondary" mb={2}>
              {filteredPatients.length} patient(s) trouvé(s)
            </Typography>

            {filteredPatients.length === 0 ? (
              <Box textAlign="center" py={6}>
                <Typography color="text.secondary" variant="h6">
                  Aucun patient trouvé
                </Typography>
                <Typography color="text.secondary" variant="body2">
                  Essayez de modifier votre recherche
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                  <TableHead>
                    <TableRow sx={{ background: '#f5f7fa' }}>
                      <TableCell><strong>Patient</strong></TableCell>
                      <TableCell><strong>Contact</strong></TableCell>
                      <TableCell><strong>Date de naissance</strong></TableCell>
                      <TableCell><strong>Âge</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredPatients.map((patient) => {
                      const age = calculateAge(patient.date_naissance);
                      return (
                        <TableRow
                          key={patient.id}
                          sx={{
                            '&:hover': { background: '#f5f7fa' },
                          }}
                        >
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={2}>
                              <Avatar
                                sx={{
                                  width: 40,
                                  height: 40,
                                  background: '#1976d2',
                                }}
                              >
                                {getInitials(patient.prenom, patient.nom)}
                              </Avatar>
                              <Box>
                                <Typography variant="body1" fontWeight={600}>
                                  {patient.prenom} {patient.nom}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box display="flex" flexDirection="column" gap={0.5}>
                              <Box display="flex" alignItems="center" gap={1}>
                                <Email fontSize="small" sx={{ color: 'text.secondary' }} />
                                <Typography variant="body2">{patient.email}</Typography>
                              </Box>
                              {patient.telephone && (
                                <Box display="flex" alignItems="center" gap={1}>
                                  <Phone fontSize="small" sx={{ color: 'text.secondary' }} />
                                  <Typography variant="body2">{patient.telephone}</Typography>
                                </Box>
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {patient.date_naissance ? (
                              <Typography variant="body2">
                                {new Date(patient.date_naissance).toLocaleDateString('fr-FR')}
                              </Typography>
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                -
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            {age !== null ? (
                              <Chip label={`${age} ans`} size="small" color="primary" />
                            ) : (
                              <Typography variant="body2" color="text.secondary">
                                -
                              </Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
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
