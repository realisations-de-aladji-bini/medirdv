export interface Patient {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  date_naissance?: string;
}

export interface Medecin {
  id: number;
  nom: string;
  prenom: string;
  specialite: string;
  email: string;
}

export interface RendezVous {
  id: number;
  patient_id: number;
  medecin_id: number;
  date_rdv: string;
  type_visite: 'consultation' | 'prevention' | 'suivi';
  statut: 'planifie' | 'termine' | 'annule';
  notes?: string;
  created_at?: string;
}

export interface RendezVousDetail extends RendezVous {
  patient_nom?: string;
  patient_prenom?: string;
  patient_email?: string;
  medecin_nom?: string;
  medecin_prenom?: string;
  medecin_specialite?: string;
}

export interface Stats {
  total_rdv: string;
  rdv_planifies: string;
  rdv_termines: string;
  total_patients: string;
}

export interface CreateRdvRequest {
  patient_id: number;
  medecin_id: number;
  date_rdv: string;
  type_visite: string;
  notes?: string;
}
