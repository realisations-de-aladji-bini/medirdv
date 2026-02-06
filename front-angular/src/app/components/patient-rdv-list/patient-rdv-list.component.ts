import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RdvService } from '../../services/rdv.service';
import { RendezVousDetail } from '../../models/rdv.model';

@Component({
  selector: 'app-patient-rdv-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatTooltipModule
  ],
  templateUrl: './patient-rdv-list.component.html',
  styleUrls: ['./patient-rdv-list.component.css']
})
export class PatientRdvListComponent implements OnInit {
  allRdv: RendezVousDetail[] = [];
  planifiedRdv: RendezVousDetail[] = [];
  completedRdv: RendezVousDetail[] = [];
  cancelledRdv: RendezVousDetail[] = [];
  loading = true;

  displayedColumns: string[] = ['date', 'medecin', 'type', 'statut', 'actions'];

  constructor(
    private rdvService: RdvService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadRendezVous();
  }

  loadRendezVous(): void {
    this.loading = true;
    this.rdvService.getPatientRendezVous().subscribe({
      next: (data) => {
        // Tous les RDV triés du plus récent au plus ancien
        this.allRdv = [...data].sort((a, b) =>
          new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime()
        );

        // RDV planifiés triés du plus proche au plus lointain
        this.planifiedRdv = data.filter(rdv => rdv.statut === 'planifie')
          .sort((a, b) => new Date(a.date_rdv).getTime() - new Date(b.date_rdv).getTime());

        // RDV terminés triés du plus récent au plus ancien
        this.completedRdv = data.filter(rdv => rdv.statut === 'termine')
          .sort((a, b) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime());

        // RDV annulés triés du plus récent au plus ancien
        this.cancelledRdv = data.filter(rdv => rdv.statut === 'annule')
          .sort((a, b) => new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime());

        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement RDV:', error);
        this.snackBar.open('Erreur lors du chargement des rendez-vous', 'Fermer', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  viewDetails(id: number): void {
    this.router.navigate(['/patient/rendez-vous', id]);
  }

  createNewRdv(): void {
    this.router.navigate(['/patient/rendez-vous/nouveau']);
  }

  goBack(): void {
    this.router.navigate(['/patient/dashboard']);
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
}
