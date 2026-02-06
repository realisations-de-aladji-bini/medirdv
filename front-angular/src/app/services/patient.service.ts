import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface PatientProfile {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  date_naissance?: string;
  created_at: string;
  last_login?: string;
}

export interface PatientStats {
  total_rdv: number;
  rdv_planifies: number;
  rdv_termines: number;
  rdv_annules: number;
}

export interface PatientProfileResponse {
  profile: PatientProfile;
  stats: PatientStats;
}

export interface UpdateProfileRequest {
  telephone?: string;
  date_naissance?: string;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  data: PatientProfile;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrl = 'http://localhost:3000/api/patient';

  constructor(private http: HttpClient) {}

  // Récupérer le profil du patient avec statistiques
  getProfile(): Observable<PatientProfileResponse> {
    return this.http.get<PatientProfileResponse>(`${this.apiUrl}/profile`);
  }

  // Mettre à jour le profil du patient
  updateProfile(data: UpdateProfileRequest): Observable<UpdateProfileResponse> {
    return this.http.put<UpdateProfileResponse>(`${this.apiUrl}/profile`, data);
  }

  // Changer le mot de passe
  changePassword(data: ChangePasswordRequest): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiUrl}/change-password`, data);
  }

  // Exporter les données (RGPD)
  exportData(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/export-data`, {
      responseType: 'blob'
    });
  }

  // Supprimer le compte
  deleteAccount(password: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiUrl}/account`, {
      body: { password }
    });
  }
}
