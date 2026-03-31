package com.workintel.web.controller;

import com.workintel.service.DailyReportJobService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

import static com.workintel.common.constants.ApiConstants.API_BASE;

@RestController
@RequestMapping(API_BASE + "/admin/jobs")
@RequiredArgsConstructor
public class AdminJobController {

    private final DailyReportJobService dailyReportJobService;

    @PostMapping("/daily-report")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> triggerDailyReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        LocalDate target = date != null ? date : LocalDate.now();
        dailyReportJobService.runForDate(target);
        return ResponseEntity.accepted().build();
    }
}
