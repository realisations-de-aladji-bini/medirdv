export interface User {
  id: number;
  email: string;
  role: 'admin' | 'medecin' | 'patient';
  patient_id?: number;
  medecin_id?: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  role: 'patient' | 'medecin';
  telephone?: string;
  date_naissance?: string;
  specialite?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface UserProfile {
  id: number;
  email: string;
  role: string;
  is_active: boolean;
  last_login?: Date;
  patient?: any;
  medecin?: any;
}
