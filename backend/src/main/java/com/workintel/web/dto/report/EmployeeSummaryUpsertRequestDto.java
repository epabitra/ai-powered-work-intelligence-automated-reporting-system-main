package com.workintel.web.dto.report;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class EmployeeSummaryUpsertRequestDto {

    @NotNull(message = "Summary date is required")
    private LocalDate summaryDate;

    @NotBlank(message = "Summary text is required")
    private String summaryText;

    /** Required when caller is MANAGER or ADMIN (which employee to attach the snapshot to). */
    private Long userId;
}
