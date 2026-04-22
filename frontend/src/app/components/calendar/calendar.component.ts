import { Component, OnInit } from '@angular/core';
import { CalendarOptions, DateSelectArg, EventClickArg } from '@fullcalendar/angular';
import { RoomService } from '../services/room.service';
import { ReservationService } from '../services/reservation.service';
import { AuthService } from '../services/auth.service';
import { Room, Reservation, ReservationStatus, ReservationRequest } from '../models/models';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

@Component({
  selector: 'app-calendar',
  template: `
    <div class="container mt-4">
      <div class="row mb-3">
        <div class="col-md-4">
          <label for="roomSelect" class="form-label">Select Room</label>
          <select id="roomSelect" class="form-control" [(ngModel)]="selectedRoomId" (change)="onRoomChange()">
            <option *ngFor="let room of rooms" [value]="room.id">{{ room.name }} (Capacity: {{ room.capacity }})</option>
          </select>
        </div>
        <div class="col-md-8 d-flex align-items-end">
          <button class="btn btn-primary mr-2" (click)="goToRoomDetail()">View Room Details</button>
          <button class="btn btn-success" (click)="openReservationModal()">Make New Reservation</button>
        </div>
      </div>
      
      <full-calendar [options]="calendarOptions"></full-calendar>
    </div>

    <div *ngIf="showReservationModal" class="modal" (click)="closeModal()">
      <div class="modal-dialog" (click)="$event.stopPropagation()">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">New Reservation</h5>
            <button type="button" class="close" (click)="closeModal()">
              <span>&times;</span>
            </button>
          </div>
          <div class="modal-body">
            <form [formGroup]="reservationForm">
              <div class="form-group">
                <label>Meeting Title *</label>
                <input type="text" class="form-control" formControlName="title" placeholder="Enter meeting title">
                <div *ngIf="submitted && f['title'].errors" class="text-danger">
                  <div *ngIf="f['title'].errors['required']">Title is required</div>
                </div>
              </div>
              <div class="form-group">
                <label>Date *</label>
                <input type="date" class="form-control" formControlName="date">
                <div *ngIf="submitted && f['date'].errors" class="text-danger">
                  <div *ngIf="f['date'].errors['required']">Date is required</div>
                </div>
              </div>
              <div class="form-row">
                <div class="form-group col-md-6">
                  <label>Start Time *</label>
                  <input type="time" class="form-control" formControlName="startTime">
                  <div *ngIf="submitted && f['startTime'].errors" class="text-danger">
                    <div *ngIf="f['startTime'].errors['required']">Start time is required</div>
                  </div>
                </div>
                <div class="form-group col-md-6">
                  <label>End Time *</label>
                  <input type="time" class="form-control" formControlName="endTime">
                  <div *ngIf="submitted && f['endTime'].errors" class="text-danger">
                    <div *ngIf="f['endTime'].errors['required']">End time is required</div>
                  </div>
                </div>
              </div>
              <div class="form-group">
                <label>Attendees *</label>
                <input type="number" class="form-control" formControlName="attendees" min="1">
                <div *ngIf="submitted && f['attendees'].errors" class="text-danger">
                  <div *ngIf="f['attendees'].errors['required']">Attendees is required</div>
                  <div *ngIf="f['attendees'].errors['min']">Minimum 1 attendee</div>
                </div>
                <small class="text-muted">Room capacity: {{ selectedRoom?.capacity }} people</small>
              </div>
              <div class="form-group form-check">
                <input type="checkbox" class="form-check-input" formControlName="needsProjector" id="projectorCheck">
                <label class="form-check-label" for="projectorCheck">Need Projector</label>
              </div>
            </form>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="closeModal()">Cancel</button>
            <button type="button" class="btn btn-primary" (click)="onSubmit()" [disabled]="loading">
              {{ loading ? 'Submitting...' : 'Submit' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="showEventModal" class="modal" (click)="closeEventModal()">
      <div class="modal-dialog" (click)="$event.stopPropagation()">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">{{ selectedReservation?.title }}</h5>
            <button type="button" class="close" (click)="closeEventModal()">
              <span>&times;</span>
            </button>
          </div>
          <div class="modal-body" *ngIf="selectedReservation">
            <p><strong>Room:</strong> {{ selectedReservation.room.name }}</p>
            <p><strong>Date:</strong> {{ selectedReservation.date }}</p>
            <p><strong>Time:</strong> {{ selectedReservation.startTime }} - {{ selectedReservation.endTime }}</p>
            <p><strong>Attendees:</strong> {{ selectedReservation.attendees }}</p>
            <p><strong>Projector:</strong> {{ selectedReservation.needsProjector ? 'Yes' : 'No' }}</p>
            <p><strong>Status:</strong> 
              <span [class]="getStatusClass(selectedReservation.status)">{{ selectedReservation.status }}</span>
            </p>
            <p *ngIf="selectedReservation.rejectReason"><strong>Reject Reason:</strong> {{ selectedReservation.rejectReason }}</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" (click)="closeEventModal()">Close</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CalendarComponent implements OnInit {
  rooms: Room[] = [];
  selectedRoomId: number = 1;
  selectedRoom: Room | null = null;
  reservations: Reservation[] = [];
  showReservationModal = false;
  showEventModal = false;
  selectedReservation: Reservation | null = null;
  reservationForm!: FormGroup;
  submitted = false;
  loading = false;

  calendarOptions: CalendarOptions = {
    plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
    initialView: 'timeGridWeek',
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: 'dayGridMonth,timeGridWeek,timeGridDay'
    },
    selectable: true,
    selectMirror: true,
    dayMaxEvents: true,
    events: [],
    select: this.handleDateSelect.bind(this),
    eventClick: this.handleEventClick.bind(this),
    weekends: true,
    slotMinTime: '08:00:00',
    slotMaxTime: '22:00:00',
    height: 'auto'
  };

  constructor(
    private roomService: RoomService,
    private reservationService: ReservationService,
    public authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder
  ) {
    this.reservationForm = this.fb.group({
      title: ['', Validators.required],
      date: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      attendees: [1, [Validators.required, Validators.min(1)]],
      needsProjector: [false]
    });
  }

  get f() { return this.reservationForm.controls; }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['room']) {
        this.selectedRoomId = +params['room'];
      }
    });
    this.loadRooms();
  }

  loadRooms(): void {
    this.roomService.getAllRooms().subscribe(rooms => {
      this.rooms = rooms;
      if (rooms.length > 0) {
        if (!this.selectedRoomId) {
          this.selectedRoomId = rooms[0].id;
        }
        this.updateSelectedRoom();
        this.loadReservations();
      }
    });
  }

  updateSelectedRoom(): void {
    this.selectedRoom = this.rooms.find(r => r.id === this.selectedRoomId) || null;
  }

  onRoomChange(): void {
    this.updateSelectedRoom();
    this.loadReservations();
  }

  loadReservations(): void {
    if (this.selectedRoomId) {
      this.reservationService.getReservationsByRoomId(this.selectedRoomId).subscribe(reservations => {
        this.reservations = reservations;
        this.updateCalendarEvents();
      });
    }
  }

  updateCalendarEvents(): void {
    const events = this.reservations.map(r => ({
      id: r.id.toString(),
      title: r.title,
      start: `${r.date}T${r.startTime}`,
      end: `${r.date}T${r.endTime}`,
      backgroundColor: this.getEventColor(r.status),
      borderColor: this.getEventColor(r.status)
    }));
    this.calendarOptions.events = events;
  }

  getEventColor(status: ReservationStatus): string {
    switch (status) {
      case ReservationStatus.APPROVED:
        return '#28a745';
      case ReservationStatus.PENDING:
        return '#ffc107';
      case ReservationStatus.REJECTED:
        return '#dc3545';
      default:
        return '#6c757d';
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

  handleDateSelect(selectInfo: DateSelectArg): void {
    const dateStr = selectInfo.startStr.split('T')[0];
    const startTime = selectInfo.startStr.split('T')[1].substring(0, 5);
    const endTime = selectInfo.endStr.split('T')[1].substring(0, 5);

    this.reservationForm.patchValue({
      date: dateStr,
      startTime: startTime,
      endTime: endTime
    });
    this.showReservationModal = true;
  }

  handleEventClick(clickInfo: EventClickArg): void {
    const reservationId = parseInt(clickInfo.event.id);
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (reservation) {
      this.selectedReservation = reservation;
      this.showEventModal = true;
    }
  }

  openReservationModal(): void {
    const today = new Date().toISOString().split('T')[0];
    this.reservationForm.reset({
      date: today,
      startTime: '09:00',
      endTime: '10:00',
      attendees: 1,
      needsProjector: false,
      title: ''
    });
    this.submitted = false;
    this.showReservationModal = true;
  }

  closeModal(): void {
    this.showReservationModal = false;
    this.submitted = false;
  }

  closeEventModal(): void {
    this.showEventModal = false;
    this.selectedReservation = null;
  }

  onSubmit(): void {
    this.submitted = true;

    if (this.reservationForm.invalid) {
      return;
    }

    const formData = this.reservationForm.value;
    
    if (formData.startTime >= formData.endTime) {
      alert('End time must be after start time');
      return;
    }

    if (this.selectedRoom && formData.attendees > this.selectedRoom.capacity) {
      alert(`Number of attendees (${formData.attendees}) exceeds room capacity (${this.selectedRoom.capacity})`);
      return;
    }

    const request: ReservationRequest = {
      roomId: this.selectedRoomId,
      title: formData.title,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      attendees: formData.attendees,
      needsProjector: formData.needsProjector
    };

    this.loading = true;
    this.reservationService.createReservation(request).subscribe({
      next: () => {
        this.loadReservations();
        this.closeModal();
        this.loading = false;
        alert('Reservation submitted successfully! Waiting for admin approval.');
      },
      error: (err) => {
        this.loading = false;
        alert(err.error?.message || 'Failed to create reservation');
      }
    });
  }

  goToRoomDetail(): void {
    this.router.navigate(['/rooms', this.selectedRoomId]);
  }
}
