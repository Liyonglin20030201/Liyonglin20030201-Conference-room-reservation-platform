export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface Room {
  id: number;
  name: string;
  capacity: number;
  equipment: string;
  photoUrl: string;
  description: string;
}

export interface Reservation {
  id: number;
  user: User;
  room: Room;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  needsProjector: boolean;
  status: ReservationStatus;
  rejectReason?: string;
}

export enum ReservationStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  id: number;
  username: string;
  email: string;
  role: string;
}

export interface ReservationRequest {
  roomId: number;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  attendees: number;
  needsProjector: boolean;
}
