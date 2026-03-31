package com.workintel.web.dto.report;

import lombok.Builder;
import lombok.Value;

import java.time.LocalDate;

@Value
@Builder
public class ReportResponseDto {
    Long id;
    String uuid;
    LocalDate reportDate;
    String summaryText;
}
