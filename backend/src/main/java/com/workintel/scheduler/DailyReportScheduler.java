package com.workintel.scheduler;

import com.workintel.config.WorkIntelProperties;
import com.workintel.service.DailyReportJobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;

@Component
@RequiredArgsConstructor
@Slf4j
public class DailyReportScheduler {

    private final DailyReportJobService dailyReportJobService;
    private final WorkIntelProperties workIntelProperties;

    @Scheduled(cron = "${workintel.scheduler.report-cron}", zone = "${workintel.scheduler.zone}")
    public void generateAndDistributeDailyReport() {
        ZoneId zone = ZoneId.of(workIntelProperties.getScheduler().getZone());
        LocalDate today = LocalDate.now(zone);
        try {
            dailyReportJobService.runForDate(today);
        } catch (Exception e) {
            log.error("Scheduled daily report failed for {}", today, e);
        }
    }
}
