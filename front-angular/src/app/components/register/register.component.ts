import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSnackBarModule
  ],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  registerForm: FormGroup;
  hidePassword = true;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      nom: ['', Validators.required],
      prenom: ['', Validators.required],
      role: ['patient', Validators.required],
      telephone: [''],
      date_naissance: [''],
      specialite: ['']
    });

    // Écouter les changements du rôle pour afficher les champs appropriés
    this.registerForm.get('role')?.valueChanges.subscribe((role) => {
      if (role === 'medecin') {
        this.registerForm.get('specialite')?.setValidators(Validators.required);
      } else {
        this.registerForm.get('specialite')?.clearValidators();
      }
      this.registerForm.get('specialite')?.updateValueAndValidity();
    });
  }

  get isPatient(): boolean {
    return this.registerForm.get('role')?.value === 'patient';
  }

  get isMedecin(): boolean {
    return this.registerForm.get('role')?.value === 'medecin';
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    const formValue = { ...this.registerForm.value };

    // Formater la date de naissance si présente
    if (formValue.date_naissance) {
      formValue.date_naissance = new Date(formValue.date_naissance).toISOString().split('T')[0];
    }

    this.authService.register(formValue).subscribe({
      next: (response) => {
        this.snackBar.open('Inscription réussie !', 'Fermer', { duration: 3000 });

        // Rediriger selon le rôle
        if (response.user.role === 'patient') {
          this.router.navigate(['/patient/dashboard']);
        } else if (response.user.role === 'medecin') {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        this.loading = false;
        this.snackBar.open(
          error.error?.error || 'Erreur lors de l\'inscription',
          'Fermer',
          { duration: 5000 }
        );
      }
    });
  }
}
