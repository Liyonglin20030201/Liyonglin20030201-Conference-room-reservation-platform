import { Component, OnInit } from '@angular/core';
import { ReservationService } from '../services/reservation.service';
import { Reservation, ReservationStatus } from '../models/models';

@Component({
  selector: 'app-admin-panel',
  template: `
    <div class="container mt-4">
      <h2>Admin Panel - Pending Reservations</h2>
      
      <div *ngIf="loading" class="text-center mt-5">
        <div class="spinner-border" role="status">
          <span class="sr-only">Loading...</span>
        </div>
      </div>

      <div *ngIf="!loading && pendingReservations.length === 0" class="alert alert-info mt-4">
        No pending reservations to review.
      </div>

      <div class="card mb-3" *ngFor="let reservation of pendingReservations">
        <div class="card-header bg-warning text-dark">
          <strong>{{ reservation.title }}</strong> - Pending Approval
        </div>
        <div class="card-body">
          <div class="row">
            <div class="col-md-6">
              <p><strong>Requested By:</strong> {{ reservation.user.username }}</p>
              <p><strong>Email:</strong> {{ reservation.user.email }}</p>
              <p><strong>Room:</strong> {{ reservation.room.name }}</p>
              <p><strong>Capacity:</strong> {{ reservation.room.capacity }}</p>
            </div>
            <div class="col-md-6">
              <p><strong>Date:</strong> {{ reservation.date }}</p>
              <p><strong>Time:</strong> {{ reservation.startTime }} - {{ reservation.endTime }}</p>
              <p><strong>Attendees:</strong> {{ reservation.attendees }}</p>
              <p><strong>Projector Needed:</strong> {{ reservation.needsProjector ? 'Yes' : 'No' }}</p>
            </div>
          </div>
          <hr>
          <div class="form-group">
            <label for="rejectReason-{{reservation.id}}">Reject Reason (if rejecting):</label>
            <input type="text" 
                   class="form-control" 
                   id="rejectReason-{{reservation.id}}"
                   [(ngModel)]="rejectReasons[reservation.id]"
                   placeholder="Enter reason for rejection">
          </div>
          <div class="btn-group">
            <button class="btn btn-success mr-2" (click)="approve(reservation.id)">
              <i class="fa fa-check"></i> Approve
            </button>
            <button class="btn btn-danger" (click)="reject(reservation.id)">
              <i class="fa fa-times"></i> Reject
            </button>
          </div>
        </div>
      </div>

      <h3 class="mt-5">All Reservations</h3>
      <div class="card">
        <div class="card-body">
          <table class="table table-striped">
            <thead>
              <tr>
                <th>Title</th>
                <th>Room</th>
                <th>User</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let reservation of allReservations">
                <td>{{ reservation.title }}</td>
                <td>{{ reservation.room.name }}</td>
                <td>{{ reservation.user.username }}</td>
                <td>{{ reservation.date }}</td>
                <td>{{ reservation.startTime }} - {{ reservation.endTime }}</td>
                <td>
                  <span [class]="getStatusClass(reservation.status)">{{ reservation.status }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class AdminPanelComponent implements OnInit {
  pendingReservations: Reservation[] = [];
  allReservations: Reservation[] = [];
  loading = false;
  rejectReasons: { [key: number]: string } = {};

  constructor(private reservationService: ReservationService) {}

  ngOnInit(): void {
    this.loadPendingReservations();
    this.loadAllReservations();
  }

  loadPendingReservations(): void {
    this.loading = true;
    this.reservationService.getPendingReservations().subscribe({
      next: (reservations) => {
        this.pendingReservations = reservations;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAllReservations(): void {
    this.reservationService.getAllReservations().subscribe({
      next: (reservations) => {
        this.allReservations = reservations.sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return b.startTime.localeCompare(a.startTime);
        });
      },
      error: () => {}
    });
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

  approve(id: number): void {
    if (confirm('Are you sure you want to approve this reservation?')) {
      this.reservationService.approveReservation(id).subscribe({
        next: () => {
          alert('Reservation approved successfully! Email notification sent.');
          this.loadPendingReservations();
          this.loadAllReservations();
        },
        error: (err) => {
          alert(err.error?.message || 'Failed to approve reservation');
        }
      });
    }
  }

  reject(id: number): void {
    const reason = this.rejectReasons[id] || 'No reason provided';
    if (confirm('Are you sure you want to reject this reservation?')) {
      this.reservationService.rejectReservation(id, reason).subscribe({
        next: () => {
          alert('Reservation rejected successfully! Email notification sent.');
          this.rejectReasons[id] = '';
          this.loadPendingReservations();
          this.loadAllReservations();
        },
        error: (err) => {
          alert(err.error?.message || 'Failed to reject reservation');
        }
      });
    }
  }
}
