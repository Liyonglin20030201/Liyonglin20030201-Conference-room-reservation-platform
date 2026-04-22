import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../models/models';

const API_URL = 'http://localhost:8080/api/rooms/';

@Injectable({
  providedIn: 'root'
})
export class RoomService {

  constructor(private http: HttpClient) { }

  getAllRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(API_URL);
  }

  getRoomById(id: number): Observable<Room> {
    return this.http.get<Room>(`${API_URL}${id}`);
  }

  createRoom(room: Room): Observable<Room> {
    return this.http.post<Room>(API_URL, room);
  }

  updateRoom(id: number, room: Room): Observable<Room> {
    return this.http.put<Room>(`${API_URL}${id}`, room);
  }

  deleteRoom(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}${id}`);
  }
}
