import { Component, OnInit } from '@angular/core';
import { RoomService } from '../services/room.service';
import { Room } from '../models/models';
import { Router } from '@angular/router';

@Component({
  selector: 'app-room-list',
  template: `
    <div class="container mt-4">
      <h2>Conference Rooms</h2>
      <div class="row">
        <div class="col-md-4" *ngFor="let room of rooms">
          <div class="card mb-4">
            <img [src]="room.photoUrl || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20conference%20room%20interior%20with%20table%20and%20chairs&image_size=landscape_16_9'" 
                 class="card-img-top" alt="{{ room.name }}" style="height: 200px; object-fit: cover;">
            <div class="card-body">
              <h5 class="card-title">{{ room.name }}</h5>
              <p class="card-text"><strong>Capacity:</strong> {{ room.capacity }} people</p>
              <p class="card-text"><strong>Equipment:</strong> {{ room.equipment }}</p>
              <p class="card-text">{{ room.description }}</p>
              <button class="btn btn-primary mr-2" (click)="viewRoom(room.id)">View Details</button>
              <button class="btn btn-success" (click)="bookRoom(room.id)">Book Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class RoomListComponent implements OnInit {
  rooms: Room[] = [];

  constructor(
    private roomService: RoomService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRooms();
  }

  loadRooms(): void {
    this.roomService.getAllRooms().subscribe(rooms => {
      this.rooms = rooms;
    });
  }

  viewRoom(id: number): void {
    this.router.navigate(['/rooms', id]);
  }

  bookRoom(id: number): void {
    this.router.navigate(['/calendar'], { queryParams: { room: id } });
  }
}
