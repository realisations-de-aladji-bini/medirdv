import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RendezVousDetail, Patient, Medecin } from '../../models/rdv.model';
import { RdvService } from '../../services/rdv.service';

@Component({
  selector: 'app-rdv-edit-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './rdv-edit-dialog.component.html',
  styleUrl: './rdv-edit-dialog.component.css'
})
export class RdvEditDialogComponent implements OnInit {
  editForm: FormGroup;
  patients: Patient[] = [];
  medecins: Medecin[] = [];
  loading = false;
  loadingData = true;
  minDate = new Date();

  constructor(
    private fb: FormBuilder,
    private rdvService: RdvService,
    public dialogRef: MatDialogRef<RdvEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { rdv: RendezVousDetail }
  ) {
    // Extraire date et heure du RDV
    const rdvDate = new Date(this.data.rdv.date_rdv);
    const dateOnly = new Date(rdvDate.getFullYear(), rdvDate.getMonth(), rdvDate.getDate());
    const heureStr = `${rdvDate.getHours().toString().padStart(2, '0')}:${rdvDate.getMinutes().toString().padStart(2, '0')}`;

    this.editForm = this.fb.group({
      patient_id: [this.data.rdv.patient_id, Validators.required],
      medecin_id: [this.data.rdv.medecin_id, Validators.required],
      date: [dateOnly, Validators.required],
      heure: [heureStr, [Validators.required, Validators.pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)]],
      type_visite: [this.data.rdv.type_visite, Validators.required],
      statut: [this.data.rdv.statut, Validators.required],
      notes: [this.data.rdv.notes || '']
    });
  }

  ngOnInit() {
    this.loadPatients();
    this.loadMedecins();
  }

  loadPatients() {
    this.rdvService.getAllPatients().subscribe({
      next: (data) => {
        this.patients = data;
        this.checkDataLoaded();
      },
      error: (err) => {
        console.error('Erreur patients:', err);
        this.checkDataLoaded();
      }
    });
  }

  loadMedecins() {
    this.rdvService.getAllMedecins().subscribe({
      next: (data) => {
        this.medecins = data;
        this.checkDataLoaded();
      },
      error: (err) => {
        console.error('Erreur médecins:', err);
        this.checkDataLoaded();
      }
    });
  }

  checkDataLoaded() {
    if (this.patients.length > 0 && this.medecins.length > 0) {
      this.loadingData = false;
    }
  }

  onSubmit() {
    if (this.editForm.valid) {
      // Si changement de statut vers "annule", demander confirmation
    if (this.editForm.value.statut === 'annule' && this.data.rdv.statut !== 'annule') {
      if (!confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
        return;
      }
    }
    
      this.loading = true;

      const formValue = this.editForm.value;
      const dateRdv = new Date(formValue.date);
      const [hours, minutes] = formValue.heure.split(':');
      dateRdv.setHours(parseInt(hours), parseInt(minutes), 0);

      const updatedData = {
        patient_id: formValue.patient_id,
        medecin_id: formValue.medecin_id,
        date_rdv: dateRdv.toISOString(),
        type_visite: formValue.type_visite,
        statut: formValue.statut,
        notes: formValue.notes || ''
      };

      this.rdvService.updateRendezVous(this.data.rdv.id, updatedData).subscribe({
        next: (response) => {
          this.dialogRef.close({ success: true, data: response });
        },
        error: (err) => {
          console.error('Erreur modification RDV:', err);
          this.dialogRef.close({ success: false, error: err });
        }
      });
    }
  }

  onCancel() {
    this.dialogRef.close({ success: false });
  }
}
