package com.conference.service;

import com.conference.dto.ReservationRequest;
import com.conference.entity.Reservation;
import com.conference.entity.ReservationStatus;
import com.conference.entity.Room;
import com.conference.entity.User;
import com.conference.repository.ReservationRepository;
import com.conference.repository.RoomRepository;
import com.conference.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class ReservationService {

    @Autowired
    private ReservationRepository reservationRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    public List<Reservation> getAllReservations() {
        return reservationRepository.findAll();
    }

    public Optional<Reservation> getReservationById(Long id) {
        return reservationRepository.findById(id);
    }

    public List<Reservation> getReservationsByRoomId(Long roomId) {
        return reservationRepository.findByRoomId(roomId);
    }

    public List<Reservation> getReservationsByUserId(Long userId) {
        return reservationRepository.findByUserId(userId);
    }

    public List<Reservation> getPendingReservations() {
        return reservationRepository.findByStatus(ReservationStatus.PENDING);
    }

    public List<Reservation> getReservationsByRoomAndDate(Long roomId, LocalDate date) {
        return reservationRepository.findByRoomIdAndDateAndStatus(roomId, date, ReservationStatus.APPROVED);
    }

    public boolean hasConflict(Long roomId, LocalDate date, LocalTime startTime, LocalTime endTime) {
        List<Reservation> conflicts = reservationRepository.findConflictingReservations(roomId, date, startTime, endTime);
        return !conflicts.isEmpty();
    }

    public boolean hasConflictExcludingId(Long roomId, LocalDate date, LocalTime startTime, LocalTime endTime, Long excludeId) {
        List<Reservation> conflicts = reservationRepository.findConflictingReservationsExcludingId(roomId, date, startTime, endTime, excludeId);
        return !conflicts.isEmpty();
    }

    @Transactional
    public Reservation createReservation(ReservationRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new RuntimeException("Room not found"));

        if (request.getAttendees() > room.getCapacity()) {
            throw new RuntimeException("Number of attendees exceeds room capacity");
        }

        if (request.getStartTime().isAfter(request.getEndTime()) || request.getStartTime().equals(request.getEndTime())) {
            throw new RuntimeException("Start time must be before end time");
        }

        if (request.getDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Cannot reserve for past dates");
        }

        if (hasConflict(request.getRoomId(), request.getDate(), request.getStartTime(), request.getEndTime())) {
            throw new RuntimeException("Time slot conflicts with an existing reservation");
        }

        Reservation reservation = new Reservation();
        reservation.setUser(user);
        reservation.setRoom(room);
        reservation.setTitle(request.getTitle());
        reservation.setDate(request.getDate());
        reservation.setStartTime(request.getStartTime());
        reservation.setEndTime(request.getEndTime());
        reservation.setAttendees(request.getAttendees());
        reservation.setNeedsProjector(request.getNeedsProjector());
        reservation.setStatus(ReservationStatus.PENDING);

        Reservation saved = reservationRepository.save(reservation);
        
        emailService.sendReservationCreatedNotification(saved);

        return saved;
    }

    @Transactional
    public Reservation approveReservation(Long id) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        if (hasConflictExcludingId(
                reservation.getRoom().getId(),
                reservation.getDate(),
                reservation.getStartTime(),
                reservation.getEndTime(),
                reservation.getId())) {
            throw new RuntimeException("Time slot now conflicts with an approved reservation");
        }

        reservation.setStatus(ReservationStatus.APPROVED);
        Reservation saved = reservationRepository.save(reservation);
        
        emailService.sendReservationApprovedNotification(saved);

        return saved;
    }

    @Transactional
    public Reservation rejectReservation(Long id, String reason) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        reservation.setStatus(ReservationStatus.REJECTED);
        reservation.setRejectReason(reason);
        Reservation saved = reservationRepository.save(reservation);
        
        emailService.sendReservationRejectedNotification(saved, reason);

        return saved;
    }

    @Transactional
    public void cancelReservation(Long id, String username) {
        Reservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reservation not found"));

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!reservation.getUser().getId().equals(user.getId()) && !user.getRole().equals("ADMIN")) {
            throw new RuntimeException("You are not authorized to cancel this reservation");
        }

        reservationRepository.delete(reservation);
    }
}
