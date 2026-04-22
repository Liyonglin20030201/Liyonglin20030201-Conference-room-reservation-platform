package com.conference.service;

import com.conference.entity.Reservation;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private final DateTimeFormatter timeFormatter = DateTimeFormatter.ofPattern("HH:mm");

    @Async
    public void sendReservationCreatedNotification(Reservation reservation) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(reservation.getUser().getEmail());
        message.setSubject("Meeting Room Reservation Submitted - " + reservation.getTitle());

        String body = String.format(
                "Dear %s,\n\n" +
                "Your meeting room reservation has been submitted successfully and is pending approval.\n\n" +
                "Reservation Details:\n" +
                "Meeting Title: %s\n" +
                "Room: %s\n" +
                "Date: %s\n" +
                "Time: %s - %s\n" +
                "Attendees: %d\n" +
                "Projector Needed: %s\n\n" +
                "You will receive another email once your reservation is approved or rejected.\n\n" +
                "Best regards,\n" +
                "Conference Room Reservation System",
                reservation.getUser().getUsername(),
                reservation.getTitle(),
                reservation.getRoom().getName(),
                reservation.getDate().format(dateFormatter),
                reservation.getStartTime().format(timeFormatter),
                reservation.getEndTime().format(timeFormatter),
                reservation.getAttendees(),
                reservation.getNeedsProjector() ? "Yes" : "No"
        );

        message.setText(body);
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    @Async
    public void sendReservationApprovedNotification(Reservation reservation) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(reservation.getUser().getEmail());
        message.setSubject("Meeting Room Reservation Approved - " + reservation.getTitle());

        String body = String.format(
                "Dear %s,\n\n" +
                "Your meeting room reservation has been APPROVED!\n\n" +
                "Reservation Details:\n" +
                "Meeting Title: %s\n" +
                "Room: %s\n" +
                "Date: %s\n" +
                "Time: %s - %s\n" +
                "Attendees: %d\n\n" +
                "Please arrive 5 minutes before the meeting starts.\n\n" +
                "Best regards,\n" +
                "Conference Room Reservation System",
                reservation.getUser().getUsername(),
                reservation.getTitle(),
                reservation.getRoom().getName(),
                reservation.getDate().format(dateFormatter),
                reservation.getStartTime().format(timeFormatter),
                reservation.getEndTime().format(timeFormatter),
                reservation.getAttendees()
        );

        message.setText(body);
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }

    @Async
    public void sendReservationRejectedNotification(Reservation reservation, String reason) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(reservation.getUser().getEmail());
        message.setSubject("Meeting Room Reservation Rejected - " + reservation.getTitle());

        String body = String.format(
                "Dear %s,\n\n" +
                "Your meeting room reservation has been REJECTED.\n\n" +
                "Reservation Details:\n" +
                "Meeting Title: %s\n" +
                "Room: %s\n" +
                "Date: %s\n" +
                "Time: %s - %s\n\n" +
                "Reject Reason: %s\n\n" +
                "Please submit a new reservation with different time slot or contact administrator.\n\n" +
                "Best regards,\n" +
                "Conference Room Reservation System",
                reservation.getUser().getUsername(),
                reservation.getTitle(),
                reservation.getRoom().getName(),
                reservation.getDate().format(dateFormatter),
                reservation.getStartTime().format(timeFormatter),
                reservation.getEndTime().format(timeFormatter),
                reason
        );

        message.setText(body);
        try {
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Failed to send email: " + e.getMessage());
        }
    }
}
