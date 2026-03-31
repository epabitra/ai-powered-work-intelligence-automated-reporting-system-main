package com.workintel.web.dto.report;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class DailyReportContentRequestDto {

    @NotNull(message = "Report date is required")
    private LocalDate reportDate;

    @NotBlank(message = "Summary text is required")
    private String summaryText;
}
