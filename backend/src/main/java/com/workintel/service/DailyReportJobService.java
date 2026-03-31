package com.workintel.service;

import com.workintel.domain.entity.WorkLog;
import com.workintel.repository.WorkLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DailyReportJobService {

    private final WorkLogRepository workLogRepository;
    private final OpenAiSummaryService openAiSummaryService;
    private final ReportService reportService;
    private final DailyReportMailService dailyReportMailService;

    @Transactional
    public void runForDate(LocalDate date) {
        List<WorkLog> logs = workLogRepository.findByActiveTrueAndLogDate(date);
        String summary = openAiSummaryService.generateTeamSummary(logs, date);
        reportService.saveOrUpdateDailyReport(date, summary, "SYSTEM");
        dailyReportMailService.sendDailyTeamReport(date, summary, logs);
        log.info("Daily report job completed for {} ({} log entries)", date, logs.size());
    }
}
