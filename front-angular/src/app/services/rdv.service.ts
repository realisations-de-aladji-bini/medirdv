import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RendezVousDetail,
  Patient,
  Medecin,
  CreateRdvRequest
} from '../models/rdv.model';

@Injectable({
  providedIn: 'root'
})
export class RdvService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // Récupérer tous les rendez-vous
  getAllRendezVous(filters?: { statut?: string; type_visite?: string }): Observable<RendezVousDetail[]> {
    let params = new HttpParams();
    if (filters?.statut) {
      params = params.set('statut', filters.statut);
    }
    if (filters?.type_visite) {
      params = params.set('type_visite', filters.type_visite);
    }
    return this.http.get<RendezVousDetail[]>(`${this.apiUrl}/rendez-vous`, { params });
  }

  // Récupérer un RDV par ID
  getRendezVousById(id: number): Observable<RendezVousDetail> {
    return this.http.get<RendezVousDetail>(`${this.apiUrl}/rendez-vous/${id}`);
  }

  // Créer un RDV
  createRendezVous(data: CreateRdvRequest): Observable<RendezVousDetail> {
    return this.http.post<RendezVousDetail>(`${this.apiUrl}/rendez-vous`, data);
  }

  // Mettre à jour un RDV
  updateRendezVous(id: number, data: Partial<RendezVousDetail>): Observable<RendezVousDetail> {
    return this.http.put<RendezVousDetail>(`${this.apiUrl}/rendez-vous/${id}`, data);
  }

  // Récupérer tous les patients
  getAllPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrl}/patients`);
  }

  // Récupérer tous les médecins
  getAllMedecins(): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(`${this.apiUrl}/medecins`);
  }

  // Récupérer les RDV d'un patient (pour l'interface patient)
  getPatientRendezVous(): Observable<RendezVousDetail[]> {
    return this.http.get<RendezVousDetail[]>(`${this.apiUrl}/patient/rendez-vous`);
  }

  // Récupérer les RDV d'un médecin (pour l'interface médecin)
  getMedecinRendezVous(): Observable<RendezVousDetail[]> {
    return this.http.get<RendezVousDetail[]>(`${this.apiUrl}/medecin/rendez-vous`);
  }
}
