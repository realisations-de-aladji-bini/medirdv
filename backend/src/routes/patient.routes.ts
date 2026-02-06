import { Router } from 'express';
import {
  getPatientProfile,
  updatePatientProfile,
  changePassword,
  exportPatientData,
  deletePatientAccount
} from '../controllers/patient.controller';
import { authenticateToken, checkRole } from '../middlewares/auth.middleware';

const router = Router();

// Routes protégées pour les patients uniquement
router.get('/profile', authenticateToken, checkRole('patient'), getPatientProfile);
router.put('/profile', authenticateToken, checkRole('patient'), updatePatientProfile);
router.post('/change-password', authenticateToken, checkRole('patient'), changePassword);
router.get('/export-data', authenticateToken, checkRole('patient'), exportPatientData);
router.delete('/account', authenticateToken, checkRole('patient'), deletePatientAccount);

export default router;
