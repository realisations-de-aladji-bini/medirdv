// Types centralisés pour l'application MEDIRDV

export interface User {
  id: number;
  email: string;
  role: string;
  patient_id?: number;
  medecin_id?: number;
  nom?: string;
  prenom?: string;
}

export interface SecurityFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  error: string;
  success: string;
  isChanging: boolean;
}

export interface NotificationsState {
  email: boolean;
  sms: boolean;
  reminders: boolean;
}

export interface PreferencesState {
  language: string;
  timezone: string;
  theme: 'light' | 'dark' | 'auto';
}

export interface DeleteAccountState {
  dialogOpen: boolean;
  password: string;
  error: string;
}

export interface RendezVous {
  id: number;
  patient_id: number;
  medecin_id: number;
  date_rdv: string;
  type_visite: 'consultation' | 'suivi' | 'urgence' | 'controle' | 'prevention';
  statut: 'planifie' | 'confirme' | 'termine' | 'annule' | 'deplace';
  notes?: string;
  rdv_parent_id?: number | null;
  created_at?: string;
  updated_at?: string;
  // Props plates (retournées par le backend)
  patient_nom?: string;
  patient_prenom?: string;
  medecin_nom?: string;
  medecin_prenom?: string;
  medecin_specialite?: string;
  // Objets imbriqués (pour compatibilité)
  patient?: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
  };
  medecin?: {
    id: number;
    nom: string;
    prenom: string;
    specialite: string;
  };
}

export interface PatientProfile {
  patient: {
    id: number;
    nom: string;
    prenom: string;
    email: string;
    telephone?: string;
    date_naissance?: string;
  };
  user: {
    id: number;
    email: string;
    role: string;
  };
  stats: {
    total_rdv: number;
    rdv_a_venir: number;
    rdv_termines: number;
  };
}

export interface Stats {
  total_rdv: number;
  rdv_a_venir: number;
  rdv_termines: number;
  prochain_rdv?: RendezVous;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  telephone?: string;
  date_naissance?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileUpdateData {
  nom: string;
  prenom: string;
  telephone?: string;
  date_naissance?: string;
}

export interface RdvStats {
  futurs_actifs: number;
  historique: number;
  annules: number;
  deplaces: number;
}

export interface CreneauIndisponible {
  id: number;
  medecin_id: number;
  date_debut: string;
  date_fin: string;
  motif: string;
}

export interface MoveRdvData {
  new_date: string;
  motif?: string;
}

// Auth-related interfaces
export interface AuthFormState {
  email: string;
  password: string;
  showPassword: boolean;
  error: string;
  loading: boolean;
}

export interface RegisterFormState extends AuthFormState {
  confirmPassword: string;
  nom: string;
  prenom: string;
  telephone: string;
  date_naissance: string;
}

export interface AxiosError extends Error {
  response?: {
    data?: {
      message?: string;
    };
  };
}

// Medecin-related interfaces
export interface MedecinInfo {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  specialite?: string;
}

// Patient-related interfaces
export interface Patient {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  date_naissance?: string;
  created_at?: string;
}

export interface Medecin {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  specialite?: string;
}

// Component Props interfaces
export interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export interface MoveRdvDialogProps {
  open: boolean;
  rdv: RendezVous | null;
  onClose: () => void;
  onMove: (newDate: string, motif: string) => Promise<void>;
}
