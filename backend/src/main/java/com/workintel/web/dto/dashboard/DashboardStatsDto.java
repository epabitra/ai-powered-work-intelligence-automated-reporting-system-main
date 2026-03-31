package com.workintel.web.dto.dashboard;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.util.List;

@Value
@Builder
public class DashboardStatsDto {
    BigDecimal totalHours;
    long tasksCompleted;
    long tasksInProgress;
    long tasksBlocked;
    List<ProductivityTrendPointDto> productivityTrend;
}
