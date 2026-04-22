import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation, ReservationRequest } from '../models/models';

const API_URL = 'http://localhost:8080/api/reservations/';
const ADMIN_API_URL = 'http://localhost:8080/api/admin/';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  constructor(private http: HttpClient) { }

  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(API_URL);
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${API_URL}${id}`);
  }

  getReservationsByUserId(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${API_URL}user/${userId}`);
  }

  getReservationsByRoomId(roomId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${API_URL}room/${roomId}`);
  }

  getReservationsByRoomAndDate(roomId: number, date: string): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${API_URL}room/${roomId}/date/${date}`);
  }

  createReservation(request: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(API_URL, request);
  }

  cancelReservation(id: number): Observable<any> {
    return this.http.delete(`${API_URL}${id}`);
  }

  getPendingReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${ADMIN_API_URL}reservations/pending`);
  }

  approveReservation(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${ADMIN_API_URL}reservations/${id}/approve`, {});
  }

  rejectReservation(id: number, reason: string): Observable<Reservation> {
    return this.http.put<Reservation>(`${ADMIN_API_URL}reservations/${id}/reject`, { reason });
  }
}
