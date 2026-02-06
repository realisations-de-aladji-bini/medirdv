import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { Patient } from '../../models/rdv.model';

@Component({
  selector: 'app-patients-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatDividerModule
  ],
  templateUrl: './patients-dialog.component.html',
  styleUrl: './patients-dialog.component.css'
})
export class PatientsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<PatientsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { patients: Patient[] }
  ) {}

  close() {
    this.dialogRef.close();
  }

  getAge(dateNaissance?: string): number | null {
    if (!dateNaissance) return null;
    const today = new Date();
    const birthDate = new Date(dateNaissance);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
}
