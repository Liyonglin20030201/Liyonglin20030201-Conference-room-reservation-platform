package com.conference.repository;

import com.conference.entity.Reservation;
import com.conference.entity.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByRoomId(Long roomId);

    List<Reservation> findByUserId(Long userId);

    List<Reservation> findByStatus(ReservationStatus status);

    @Query("SELECT r FROM Reservation r WHERE r.room.id = :roomId AND r.date = :date AND r.status = :status")
    List<Reservation> findByRoomIdAndDateAndStatus(
            @Param("roomId") Long roomId,
            @Param("date") LocalDate date,
            @Param("status") ReservationStatus status
    );

    @Query("SELECT r FROM Reservation r WHERE r.room.id = :roomId AND r.date = :date " +
           "AND r.status IN ('PENDING', 'APPROVED') " +
           "AND ((r.startTime < :endTime AND r.endTime > :startTime))")
    List<Reservation> findConflictingReservations(
            @Param("roomId") Long roomId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime
    );

    @Query("SELECT r FROM Reservation r WHERE r.room.id = :roomId AND r.date = :date " +
           "AND r.status IN ('PENDING', 'APPROVED') " +
           "AND r.id <> :excludeId " +
           "AND ((r.startTime < :endTime AND r.endTime > :startTime))")
    List<Reservation> findConflictingReservationsExcludingId(
            @Param("roomId") Long roomId,
            @Param("date") LocalDate date,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("excludeId") Long excludeId
    );

    List<Reservation> findByDate(LocalDate date);
}
