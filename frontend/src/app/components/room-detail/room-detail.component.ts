import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../services/room.service';
import { ReservationService } from '../services/reservation.service';
import { Room, Reservation, ReservationStatus } from '../models/models';

@Component({
  selector: 'app-room-detail',
  template: `
    <div class="container mt-4" *ngIf="room">
      <button class="btn btn-secondary mb-3" (click)="goBack()">← Back to Rooms</button>
      
      <div class="card">
        <div class="row no-gutters">
          <div class="col-md-6">
            <img [src]="room.photoUrl || defaultPhotoUrl" class="card-img" alt="{{ room.name }}" style="height: 400px; object-fit: cover;">
          </div>
          <div class="col-md-6">
            <div class="card-body">
              <h2 class="card-title">{{ room.name }}</h2>
              <p class="card-text"><strong>Capacity:</strong> {{ room.capacity }} people</p>
              <p class="card-text"><strong>Description:</strong> {{ room.description }}</p>
              
              <h4>Equipment:</h4>
              <ul>
                <li *ngFor="let item of equipmentList">{{ item }}</li>
              </ul>

              <button class="btn btn-primary btn-lg" (click)="bookRoom()">Book This Room</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-4">
        <div class="card-header">
          <h3>Upcoming Reservations</h3>
        </div>
        <div class="card-body">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Time</th>
                <th>Meeting Title</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let reservation of upcomingReservations">
                <td>{{ reservation.date }}</td>
                <td>{{ reservation.startTime }} - {{ reservation.endTime }}</td>
                <td>{{ reservation.title }}</td>
                <td>
                  <span [class]="getStatusClass(reservation.status)">{{ reservation.status }}</span>
                </td>
              </tr>
              <tr *ngIf="upcomingReservations.length === 0">
                <td colspan="4" class="text-center">No upcoming reservations</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RoomDetailComponent implements OnInit {
  room: Room | null = null;
  reservations: Reservation[] = [];
  defaultPhotoUrl = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20conference%20room%20interior%20with%20table%20and%20chairs&image_size=landscape_16_9';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private reservationService: ReservationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadRoom(+id);
      this.loadReservations(+id);
    }
  }

  loadRoom(id: number): void {
    this.roomService.getRoomById(id).subscribe(room => {
      this.room = room;
    });
  }

  loadReservations(id: number): void {
    this.reservationService.getReservationsByRoomId(id).subscribe(reservations => {
      this.reservations = reservations;
    });
  }

  get equipmentList(): string[] {
    if (this.room?.equipment) {
      return this.room.equipment.split(',').map(s => s.trim());
    }
    return [];
  }

  get upcomingReservations(): Reservation[] {
    const today = new Date().toISOString().split('T')[0];
    return this.reservations
      .filter(r => r.status === ReservationStatus.APPROVED && r.date >= today)
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startTime.localeCompare(b.startTime);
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

  goBack(): void {
    this.router.navigate(['/rooms']);
  }

  bookRoom(): void {
    if (this.room) {
      this.router.navigate(['/calendar'], { queryParams: { room: this.room.id } });
    }
  }
}
