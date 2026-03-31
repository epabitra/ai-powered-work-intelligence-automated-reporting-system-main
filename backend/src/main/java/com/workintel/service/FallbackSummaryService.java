package com.workintel.service;

import com.workintel.domain.entity.WorkLog;
import com.workintel.domain.enums.WorkLogStatus;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class FallbackSummaryService {

    public String buildTeamSummary(List<WorkLog> logs, LocalDate date) {
        String structured = WorkLogFormatter.toStructuredInput(logs);
        long blocked =
                logs.stream().filter(w -> w.getStatus() == WorkLogStatus.BLOCKED).count();
        String alerts =
                blocked > 0
                        ? "**Alerts:** "
                                + blocked
                                + " task(s) marked BLOCKED — please review.\n\n"
                        : "**Alerts:** No blockers recorded.\n\n";
        return "## Summary\n"
                + "Daily team activity for "
                + date
                + " (template summary — set OPENAI_API_KEY for an AI narrative).\n\n"
                + "## Employee-wise breakdown\n"
                + structured
                + "\n\n"
                + alerts
                + "## Overall\n"
                + "Total log entries: "
                + logs.size();
    }
}
