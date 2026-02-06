import api from './api';
import type { RendezVous } from '../types';

export const rdvService = {
  // Récupérer tous les rendez-vous (médecin)
  getAllRendezVous: async (filters?: { statut?: string }) => {
    const params = new URLSearchParams();
    if (filters?.statut) params.append('statut', filters.statut);
    const response = await api.get(`/rendez-vous?${params.toString()}`);
    return response.data;
  },

  // Récupérer les rendez-vous du patient connecté
  getPatientRendezVous: async () => {
    const response = await api.get('/patient/rendez-vous');
    return response.data;
  },

  // Récupérer un rendez-vous par ID
  getRendezVousById: async (id: number) => {
    const response = await api.get(`/rendez-vous/${id}`);
    return response.data;
  },

  // Créer un rendez-vous
  createRendezVous: async (data: Partial<RendezVous>) => {
    const response = await api.post('/rendez-vous', data);
    return response.data;
  },

  // Mettre à jour un rendez-vous
  updateRendezVous: async (id: number, data: Partial<RendezVous>) => {
    const response = await api.put(`/rendez-vous/${id}`, data);
    return response.data;
  },

  // Supprimer un rendez-vous
  deleteRendezVous: async (id: number) => {
    const response = await api.delete(`/rendez-vous/${id}`);
    return response.data;
  },

  // Récupérer tous les patients (médecin)
  getAllPatients: async () => {
    const response = await api.get('/patients');
    return response.data;
  },

  // Récupérer tous les médecins
  getAllMedecins: async () => {
    const response = await api.get('/medecins');
    return response.data;
  },

  // Déplacer un rendez-vous
  moveRendezVous: async (id: number, newDate: string, motif?: string) => {
    const response = await api.post(`/rendez-vous/${id}/move`, {
      new_date: newDate,
      motif,
    });
    return response.data;
  },

  // Confirmer un rendez-vous
  confirmRendezVous: async (id: number) => {
    const response = await api.put(`/rendez-vous/${id}`, { statut: 'confirme' });
    return response.data;
  },

  // Récupérer les statistiques d'un patient
  getPatientStats: async (patientId: number) => {
    const response = await api.get(`/patients/${patientId}/stats`);
    return response.data;
  },
};
