package com.workintel;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WorkIntelApplication {

    public static void main(String[] args) {
        SpringApplication.run(WorkIntelApplication.class, args);
    }
}
