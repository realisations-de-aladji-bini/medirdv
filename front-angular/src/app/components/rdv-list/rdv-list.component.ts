import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { RdvService } from '../../services/rdv.service';
import { RendezVousDetail } from '../../models/rdv.model';

@Component({
  selector: 'app-rdv-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatFormFieldModule,
    MatSelectModule,
    FormsModule
  ],
  templateUrl: './rdv-list.component.html',
  styleUrl: './rdv-list.component.css'
})
export class RdvListComponent implements OnInit {
  rendezVous: RendezVousDetail[] = [];
  filteredRdv: RendezVousDetail[] = [];
  loading = true;

  // Filtres
  selectedStatut: string = 'tous';
  selectedType: string = 'tous';

  displayedColumns: string[] = ['date', 'patient', 'medecin', 'type', 'statut', 'actions'];

  constructor(
    private rdvService: RdvService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    // Récupérer les query params et appliquer les filtres
    this.route.queryParams.subscribe(params => {
      if (params['statut']) {
        this.selectedStatut = params['statut'];
      }
      if (params['type']) {
        this.selectedType = params['type'];
      }
      this.loadRendezVous();
    });
  }

  loadRendezVous() {
    this.loading = true;
    this.rdvService.getAllRendezVous().subscribe({
      next: (data) => {
        this.rendezVous = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement RDV:', err);
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredRdv = this.rendezVous.filter(rdv => {
      const matchStatut = this.selectedStatut === 'tous' || rdv.statut === this.selectedStatut;
      const matchType = this.selectedType === 'tous' || rdv.type_visite === this.selectedType;
      return matchStatut && matchType;
    });
  }

  onFilterChange() {
    this.applyFilters();
  }

  getStatutClass(statut: string): string {
    switch (statut) {
      case 'planifie': return 'statut-planifie';
      case 'termine': return 'statut-termine';
      case 'annule': return 'statut-annule';
      default: return '';
    }
  }

  getStatutLabel(statut: string): string {
    switch (statut) {
      case 'planifie': return 'Planifié';
      case 'termine': return 'Terminé';
      case 'annule': return 'Annulé';
      default: return statut;
    }
  }

  getTypeIcon(type: string): string {
    switch (type) {
      case 'consultation': return 'medical_services';
      case 'prevention': return 'health_and_safety';
      case 'suivi': return 'assignment';
      default: return 'event';
    }
  }

  getTypeLabel(type: string): string {
    switch (type) {
      case 'consultation': return 'Consultation';
      case 'prevention': return 'Prévention';
      case 'suivi': return 'Suivi';
      default: return type;
    }
  }
}
