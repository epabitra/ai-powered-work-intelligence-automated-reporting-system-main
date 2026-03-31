package com.workintel.service;

import com.workintel.domain.entity.Report;
import com.workintel.domain.entity.WorkLog;
import com.workintel.repository.ReportRepository;
import com.workintel.repository.WorkLogRepository;
import com.workintel.web.dto.report.ReportResponseDto;
import com.workintel.web.mapper.ReportMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ReportRepository reportRepository;
    private final ReportMapper reportMapper;
    private final WorkLogRepository workLogRepository;
    private final DailyReportMailService dailyReportMailService;

    @Transactional(readOnly = true)
    public Page<ReportResponseDto> list(Pageable pageable) {
        return reportRepository.findByActiveTrueOrderByReportDateDesc(pageable).map(reportMapper::toResponse);
    }

    @Transactional
    public Report saveOrUpdateDailyReport(LocalDate reportDate, String summaryText, String actorEmail) {
        return reportRepository
                .findByReportDateAndActiveTrue(reportDate)
                .map(
                        existing -> {
                            existing.setSummaryText(summaryText);
                            existing.setUpdatedBy(actorEmail);
                            return reportRepository.save(existing);
                        })
                .orElseGet(
                        () -> {
                            Report r = new Report();
                            r.setReportDate(reportDate);
                            r.setSummaryText(summaryText);
                            r.setCreatedBy(actorEmail);
                            r.setUpdatedBy(actorEmail);
                            r.setActive(true);
                            return reportRepository.save(r);
                        });
    }

    /**
     * Sends the team daily report email using the provided summary text and the same breakdown as the
     * scheduler (work logs for that date). Requires {@code workintel.mail.enabled=true} and valid SMTP
     * settings.
     */
    @Transactional(readOnly = true)
    public void sendDailyReportEmail(LocalDate reportDate, String summaryText) {
        List<WorkLog> logs = workLogRepository.findByActiveTrueAndLogDate(reportDate);
        dailyReportMailService.sendDailyTeamReport(reportDate, summaryText, logs, true);
    }
}
