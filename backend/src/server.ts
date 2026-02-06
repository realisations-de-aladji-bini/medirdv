import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.routes';
import authRoutes from './routes/auth.routes';
import patientRoutes from './routes/patient.routes';
import { scheduleStatusUpdate } from './utils/statusUpdater';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api', apiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'MediRDV API is running' });
  console.log('\n');
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  
  // Démarrer la mise à jour automatique des statuts des RDV
  scheduleStatusUpdate();
});