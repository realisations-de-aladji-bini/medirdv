import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatRippleModule } from '@angular/material/core';
import { RdvService } from '../../services/rdv.service';
import { AuthService } from '../../services/auth.service';
import { RendezVousDetail } from '../../models/rdv.model';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatSnackBarModule,
    MatMenuModule,
    MatDividerModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatRippleModule
  ],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  rendezVous: RendezVousDetail[] = [];
  upcomingRdv: RendezVousDetail[] = [];
  pastRdv: RendezVousDetail[] = [];
  nextRdv: RendezVousDetail | null = null;
  loading = true;

  patientInfo: any = null;
  currentUser: any = null;

  displayedColumns: string[] = ['date', 'medecin', 'type', 'statut', 'actions'];

  constructor(
    private rdvService: RdvService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadUserInfo();
    this.loadRendezVous();
  }

  loadUserInfo(): void {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user?.patient_id) {
        this.loadPatientInfo(user.patient_id);
      }
    });
  }

  loadPatientInfo(patientId: number): void {
    // Simuler le chargement des infos patient depuis le profil
    this.authService.getProfile().subscribe({
      next: (profile) => {
        this.patientInfo = profile.patient || { prenom: 'Patient', nom: '' };
      },
      error: (error) => {
        console.error('Erreur chargement profil:', error);
      }
    });
  }

  loadRendezVous(): void {
    this.loading = true;
    this.rdvService.getPatientRendezVous().subscribe({
      next: (data) => {
        this.rendezVous = data;
        const now = new Date();

        // Rendez-vous à venir (date future ET statut planifié)
        this.upcomingRdv = data.filter(rdv =>
          new Date(rdv.date_rdv) >= now && rdv.statut === 'planifie'
        ).sort((a, b) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime());

        // Prochain RDV
        this.nextRdv = this.upcomingRdv.length > 0 ? this.upcomingRdv[0] : null;

        // Limiter à 5 RDV à venir pour l'affichage
        this.upcomingRdv = this.upcomingRdv.slice(0, 5);

        // Historique: uniquement les RDV terminés
        this.pastRdv = data.filter(rdv => rdv.statut === 'termine')
          .sort((a, b) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime())
          .slice(0, 20); // Limiter à 20 derniers pour éviter surcharge

        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement RDV:', error);
        this.snackBar.open('Erreur lors du chargement des rendez-vous', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  createNewRdv(): void {
    this.router.navigate(['/patient/rendez-vous/nouveau']);
  }

  viewDetails(id: number): void {
    this.router.navigate(['/patient/rendez-vous', id]);
  }

  getStatutColor(statut: string): string {
    switch (statut) {
      case 'planifie': return 'primary';
      case 'termine': return 'accent';
      case 'annule': return 'warn';
      default: return '';
    }
  }

  getTypeVisiteLabel(type: string): string {
    switch (type) {
      case 'consultation': return 'Consultation';
      case 'prevention': return 'Prévention';
      case 'suivi': return 'Suivi';
      default: return type;
    }
  }

  getTypeVisiteIcon(type: string): string {
    switch (type) {
      case 'consultation': return 'medical_services';
      case 'prevention': return 'health_and_safety';
      case 'suivi': return 'monitor_heart';
      default: return 'event';
    }
  }

  viewProfile(): void {
    this.router.navigate(['/patient/profile']);
  }

  viewSettings(): void {
    this.router.navigate(['/patient/settings']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Navigation depuis les cards statistiques
  viewUpcomingRdv(): void {
    this.router.navigate(['/patient/rendez-vous']);
  }

  viewAllRdv(): void {
    this.router.navigate(['/patient/rendez-vous']);
  }

  viewCompletedRdv(): void {
    // Afficher uniquement les RDV terminés en scrollant vers l'historique
    const historyCard = document.querySelector('.history-card');
    if (historyCard) {
      historyCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
