package com.workintel.web.dto.report;

import lombok.Builder;
import lombok.Value;

import java.time.LocalDate;

@Value
@Builder
public class EmployeeSummaryResponseDto {
    Long id;
    String uuid;
    LocalDate summaryDate;
    String summaryText;
    Long userId;
    String userName;
}
