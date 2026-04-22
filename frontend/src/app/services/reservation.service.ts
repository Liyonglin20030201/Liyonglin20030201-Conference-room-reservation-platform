import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Reservation, ReservationRequest } from '../models/models';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {

  constructor(private http: HttpClient) { }

  getAllReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${environment.apiBaseUrl}/reservations`);
  }

  getReservationById(id: number): Observable<Reservation> {
    return this.http.get<Reservation>(`${environment.apiBaseUrl}/reservations/${id}`);
  }

  getReservationsByUserId(userId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${environment.apiBaseUrl}/reservations/user/${userId}`);
  }

  getReservationsByRoomId(roomId: number): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${environment.apiBaseUrl}/reservations/room/${roomId}`);
  }

  getReservationsByRoomAndDate(roomId: number, date: string): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${environment.apiBaseUrl}/reservations/room/${roomId}/date/${date}`);
  }

  createReservation(request: ReservationRequest): Observable<Reservation> {
    return this.http.post<Reservation>(`${environment.apiBaseUrl}/reservations`, request);
  }

  cancelReservation(id: number): Observable<any> {
    return this.http.delete(`${environment.apiBaseUrl}/reservations/${id}`);
  }

  getPendingReservations(): Observable<Reservation[]> {
    return this.http.get<Reservation[]>(`${environment.apiBaseUrl}/admin/reservations/pending`);
  }

  approveReservation(id: number): Observable<Reservation> {
    return this.http.put<Reservation>(`${environment.apiBaseUrl}/admin/reservations/${id}/approve`, {});
  }

  rejectReservation(id: number, reason: string): Observable<Reservation> {
    return this.http.put<Reservation>(`${environment.apiBaseUrl}/admin/reservations/${id}/reject`, { reason });
  }
}
