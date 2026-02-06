import { Router } from 'express';
import {
  getAllRendezVous,
  getRendezVousById,
  createRendezVous,
  updateRendezVous,
  getStats,
  getAllPatients,
  getAllMedecins,
  getPatientRendezVous,
  getMedecinRendezVous,
  moveRendezVous,
  getPatientRdvStats
} from '../controllers/rendezVous.controller';
import { authenticateToken, checkRole } from '../middlewares/auth.middleware';

const router = Router();

// Routes Rendez-vous - Protégées
router.get('/rendez-vous', authenticateToken, getAllRendezVous);
router.get('/rendez-vous/:id', authenticateToken, getRendezVousById);
router.post('/rendez-vous', authenticateToken, createRendezVous);
router.put('/rendez-vous/:id', authenticateToken, updateRendezVous);
router.post('/rendez-vous/:id/move', authenticateToken, moveRendezVous);

// Routes spécifiques pour les patients - voir ses propres RDV
router.get('/patient/rendez-vous', authenticateToken, checkRole('patient'), getPatientRendezVous);

// Routes spécifiques pour les médecins - voir ses propres RDV
router.get('/medecin/rendez-vous', authenticateToken, checkRole('medecin'), getMedecinRendezVous);

// Routes Stats - Médecins et admins uniquement
router.get('/stats', authenticateToken, checkRole('medecin', 'admin'), getStats);
router.get('/patients/:patientId/stats', authenticateToken, getPatientRdvStats);

// Routes Patients & Médecins - Accessible à tous les utilisateurs authentifiés
router.get('/patients', authenticateToken, getAllPatients);
router.get('/medecins', authenticateToken, getAllMedecins);

export default router;