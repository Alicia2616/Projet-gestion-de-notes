import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
    selector: 'app-course-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule
    ],
    template: `
        <h2 mat-dialog-title>{{data.isEdit ? 'Modifier le cours' : 'Nouveau cours'}}</h2>
        <form [formGroup]="data.form" (ngSubmit)="onSubmit()">
            <mat-dialog-content>
                <mat-form-field>
                    <mat-label>Code</mat-label>
                    <input matInput formControlName="code" required>
                    <mat-error *ngIf="data.form.get('code')?.hasError('required')">
                        Le code est requis
                    </mat-error>
                    <mat-error *ngIf="data.form.get('code')?.hasError('minlength')">
                        Le code doit contenir au moins 2 caractères
                    </mat-error>
                </mat-form-field>

                <mat-form-field>
                    <mat-label>Nom</mat-label>
                    <input matInput formControlName="name" required>
                    <mat-error *ngIf="data.form.get('name')?.hasError('required')">
                        Le nom est requis
                    </mat-error>
                    <mat-error *ngIf="data.form.get('name')?.hasError('minlength')">
                        Le nom doit contenir au moins 3 caractères
                    </mat-error>
                </mat-form-field>

                <mat-form-field>
                    <mat-label>Description</mat-label>
                    <textarea matInput formControlName="description" rows="3"></textarea>
                </mat-form-field>

                <mat-form-field>
                    <mat-label>Coefficient</mat-label>
                    <input matInput type="number" formControlName="coefficient" required min="0.1" step="0.1">
                    <mat-error *ngIf="data.form.get('coefficient')?.hasError('required')">
                        Le coefficient est requis
                    </mat-error>
                    <mat-error *ngIf="data.form.get('coefficient')?.hasError('min')">
                        Le coefficient doit être supérieur à 0
                    </mat-error>
                </mat-form-field>
            </mat-dialog-content>

            <mat-dialog-actions align="end">
                <button mat-button type="button" (click)="onCancel()">Annuler</button>
                <button mat-raised-button color="primary" type="submit" 
                        [disabled]="!data.form.valid">
                    {{data.isEdit ? 'Modifier' : 'Créer'}}
                </button>
            </mat-dialog-actions>
        </form>
    `,
    styles: [`
        mat-dialog-content {
            display: flex;
            flex-direction: column;
            gap: 16px;
            min-width: 400px;
        }
        mat-form-field {
            width: 100%;
        }
    `]
})
export class CourseDialogComponent {
    constructor(
        public dialogRef: MatDialogRef<CourseDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: {
            form: FormGroup;
            isEdit: boolean;
        }
    ) {}

    onSubmit() {
        if (this.data.form.valid) {
            this.dialogRef.close(this.data.form.value);
        }
    }

    onCancel() {
        this.dialogRef.close();
    }
} 