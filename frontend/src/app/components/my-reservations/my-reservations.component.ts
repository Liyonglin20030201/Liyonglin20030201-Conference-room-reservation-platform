import { Component, OnInit } from '@angular/core';
import { ReservationService } from '../services/reservation.service';
import { AuthService } from '../services/auth.service';
import { Reservation, ReservationStatus } from '../models/models';

@Component({
  selector: 'app-my-reservations',
  template: `
    <div class="container mt-4">
      <h2>My Reservations</h2>
      
      <div *ngIf="loading" class="text-center mt-5">
        <div class="spinner-border" role="status">
          <span class="sr-only">Loading...</span>
        </div>
      </div>

      <div *ngIf="!loading && reservations.length === 0" class="alert alert-info mt-4">
        You have no reservations yet.
      </div>

      <div class="row" *ngIf="!loading">
        <div class="col-md-6" *ngFor="let reservation of reservations">
          <div class="card mb-3" [class.border-success]="reservation.status === 'APPROVED'" 
               [class.border-warning]="reservation.status === 'PENDING'"
               [class.border-danger]="reservation.status === 'REJECTED'">
            <div class="card-body">
              <h5 class="card-title">{{ reservation.title }}</h5>
              <p class="card-text"><strong>Room:</strong> {{ reservation.room.name }}</p>
              <p class="card-text"><strong>Date:</strong> {{ reservation.date }}</p>
              <p class="card-text"><strong>Time:</strong> {{ reservation.startTime }} - {{ reservation.endTime }}</p>
              <p class="card-text"><strong>Attendees:</strong> {{ reservation.attendees }}</p>
              <p class="card-text"><strong>Projector:</strong> {{ reservation.needsProjector ? 'Yes' : 'No' }}</p>
              <p class="card-text">
                <strong>Status:</strong> 
                <span [class]="getStatusClass(reservation.status)">{{ reservation.status }}</span>
              </p>
              <p *ngIf="reservation.rejectReason" class="card-text text-danger">
                <strong>Reject Reason:</strong> {{ reservation.rejectReason }}
              </p>
              <button *ngIf="reservation.status === 'PENDING'" 
                      class="btn btn-danger btn-sm" 
                      (click)="cancelReservation(reservation.id)">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class MyReservationsComponent implements OnInit {
  reservations: Reservation[] = [];
  loading = false;

  constructor(
    private reservationService: ReservationService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    const user = this.authService.currentUserValue;
    if (user) {
      this.loading = true;
      this.reservationService.getReservationsByUserId(user.id).subscribe({
        next: (reservations) => {
          this.reservations = reservations.sort((a, b) => {
            if (a.date !== b.date) return b.date.localeCompare(a.date);
            return b.startTime.localeCompare(a.startTime);
          });
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        }
      });
    }
  }

  getStatusClass(status: ReservationStatus): string {
    switch (status) {
      case ReservationStatus.APPROVED:
        return 'badge badge-success';
      case ReservationStatus.PENDING:
        return 'badge badge-warning';
      case ReservationStatus.REJECTED:
        return 'badge badge-danger';
      default:
        return 'badge badge-secondary';
    }
  }

  cancelReservation(id: number): void {
    if (confirm('Are you sure you want to cancel this reservation?')) {
      this.reservationService.cancelReservation(id).subscribe({
        next: () => {
          this.loadReservations();
          alert('Reservation cancelled successfully');
        },
        error: (err) => {
          alert(err.error?.message || 'Failed to cancel reservation');
        }
      });
    }
  }
}
