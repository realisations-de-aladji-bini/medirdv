export interface Patient {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  date_naissance?: Date;
  created_at?: Date;
}

export interface Medecin {
  id: number;
  nom: string;
  prenom: string;
  specialite?: string;
  email: string;
  created_at?: Date;
}

export interface RendezVous {
  id: number;
  patient_id: number;
  medecin_id: number;
  date_rdv: Date;
  type_visite: 'consultation' | 'prevention' | 'suivi';
  statut: 'planifie' | 'termine' | 'annule';
  notes?: string;
  created_at?: Date;
}

export interface RendezVousDetail extends RendezVous {
  patient_nom?: string;
  patient_prenom?: string;
  medecin_nom?: string;
  medecin_prenom?: string;
  medecin_specialite?: string;
}

export interface Stats {
  total_rdv: number;
  rdv_planifies: number;
  rdv_termines: number;
  total_patients: number;
}