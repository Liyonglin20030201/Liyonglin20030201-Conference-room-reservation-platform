package com.conference;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ConferenceReservationApplication {
    public static void main(String[] args) {
        SpringApplication.run(ConferenceReservationApplication.class, args);
    }
}
