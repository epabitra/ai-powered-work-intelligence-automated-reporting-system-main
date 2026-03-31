package com.workintel.service;

import com.workintel.domain.entity.WorkLog;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public final class WorkLogFormatter {

    private WorkLogFormatter() {}

    public static String toStructuredInput(List<WorkLog> logs) {
        if (logs.isEmpty()) {
            return "No work logs were submitted for this date.";
        }
        Map<String, List<WorkLog>> byEmployee =
                logs.stream().collect(Collectors.groupingBy(w -> w.getUser().getName()));
        StringBuilder sb = new StringBuilder();
        for (Map.Entry<String, List<WorkLog>> e : byEmployee.entrySet()) {
            sb.append("Employee: ").append(e.getKey()).append("\n");
            for (WorkLog w : e.getValue()) {
                sb.append("  - Task: ")
                        .append(w.getTaskName())
                        .append(", hours: ")
                        .append(w.getHoursSpent())
                        .append(", status: ")
                        .append(w.getStatus())
                        .append("\n");
                if (w.getDescription() != null && !w.getDescription().isBlank()) {
                    sb.append("    Description: ").append(w.getDescription().trim()).append("\n");
                }
            }
            sb.append("\n");
        }
        return sb.toString().trim();
    }
}
