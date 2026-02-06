import api from './api';

export interface PatientProfile {
  patient: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    date_naissance: string;
  };
  user: {
    email: string;
    role: string;
  };
  stats: {
    total_rdv: number;
    rdv_a_venir: number;
    rdv_termines: number;
    rdv_annules: number;
  };
}

export const patientService = {
  getProfile: async (): Promise<PatientProfile> => {
    const response = await api.get('/patient/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<PatientProfile['patient']>) => {
    const response = await api.put('/patient/profile', data);
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const response = await api.post('/patient/change-password', data);
    return response.data;
  },

  exportData: async () => {
    const response = await api.get('/patient/export-data', {
      responseType: 'blob',
    });
    return response.data;
  },

  deleteAccount: async (password: string) => {
    const response = await api.delete('/patient/account', {
      data: { password },
    });
    return response.data;
  },
};
