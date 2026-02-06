export interface Role {
  id: number;
  nom: 'admin' | 'medecin' | 'patient';
  description?: string;
  created_at?: Date;
}

export interface User {
  id: number;
  email: string;
  password_hash?: string;
  oauth_provider?: 'google' | 'local';
  oauth_id?: string;
  role_id: number;
  is_active: boolean;
  last_login?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export interface UserWithRole extends User {
  role_nom?: string;
  role_description?: string;
}

export interface UserPatient {
  id: number;
  user_id: number;
  patient_id: number;
  created_at?: Date;
}

export interface UserMedecin {
  id: number;
  user_id: number;
  medecin_id: number;
  created_at?: Date;
}

export interface Session {
  id: number;
  user_id: number;
  refresh_token: string;
  expires_at: Date;
  created_at?: Date;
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
  user: {
    id: number;
    email: string;
    role: string;
    patient_id?: number;
    medecin_id?: number;
  };
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  userId: number;
  email: string;
  role: string;
  patientId?: number;
  medecinId?: number;
}
