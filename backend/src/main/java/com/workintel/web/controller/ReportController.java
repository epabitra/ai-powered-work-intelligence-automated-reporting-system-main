package com.workintel.web.controller;

import com.workintel.security.SecurityFacade;
import com.workintel.service.ReportService;
import com.workintel.web.dto.report.DailyReportContentRequestDto;
import com.workintel.web.dto.report.ReportResponseDto;
import com.workintel.web.mapper.ReportMapper;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import static com.workintel.common.constants.ApiConstants.REPORTS;

@RestController
@RequestMapping(REPORTS)
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final ReportMapper reportMapper;
    private final SecurityFacade securityFacade;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<Page<ReportResponseDto>> list(
            @PageableDefault(size = 20, sort = "reportDate", direction = Sort.Direction.DESC)
                    Pageable pageable) {
        return ResponseEntity.ok(reportService.list(pageable));
    }

    /** Upserts the stored team daily report for a date (same row the scheduler writes). */
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<ReportResponseDto> upsertDaily(@Valid @RequestBody DailyReportContentRequestDto body) {
        var actor = securityFacade.currentUser().getEmail();
        var saved =
                reportService.saveOrUpdateDailyReport(
                        body.getReportDate(), body.getSummaryText(), actor);
        return ResponseEntity.ok(reportMapper.toResponse(saved));
    }

    /**
     * Emails managers and admins the team report for a date using the supplied summary text and current
     * work logs for that date. Requires mail to be enabled and configured.
     */
    @PostMapping("/email")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ResponseEntity<Void> emailDaily(@Valid @RequestBody DailyReportContentRequestDto body) {
        reportService.sendDailyReportEmail(body.getReportDate(), body.getSummaryText());
        return ResponseEntity.accepted().build();
    }
}
