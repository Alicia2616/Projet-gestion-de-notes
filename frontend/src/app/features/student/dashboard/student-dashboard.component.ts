import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-student-dashboard',
    templateUrl: './student-dashboard.component.html',
    styleUrls: ['./student-dashboard.component.scss']
})
export class StudentDashboardComponent implements OnInit {
    userId: number | null = null;
    userEmail: string | null = null;
    isSending = false;

    constructor(
        private reportService: ReportService,
        private authService: AuthService,
        private snackBar: MatSnackBar
    ) {
        const user = this.authService.getCurrentUser();
        if (user) {
            this.userId = user.id;
            this.userEmail = user.email;
        }
    }

    ngOnInit(): void {
        // ... existing code ...
    }

    sendPdfByEmail(): void {
        if (this.userId && this.userEmail) {
            this.isSending = true;
            this.reportService.sendStudentReportByEmail(this.userId, this.userEmail)
                .subscribe({
                    next: (response) => {
                        this.isSending = false;
                        this.snackBar.open(response.message || 'Relevé envoyé avec succès !', 'Fermer', {
                            duration: 3000,
                            horizontalPosition: 'center',
                            verticalPosition: 'bottom'
                        });
                    },
                    error: (error) => {
                        console.error('Erreur lors de l\'envoi:', error);
                        this.isSending = false;
                        this.snackBar.open(
                            error.error?.message || 'Erreur lors de l\'envoi du relevé',
                            'Fermer',
                            {
                                duration: 5000,
                                horizontalPosition: 'center',
                                verticalPosition: 'bottom',
                                panelClass: ['error-snackbar']
                            }
                        );
                    }
                });
        }
    }
} 