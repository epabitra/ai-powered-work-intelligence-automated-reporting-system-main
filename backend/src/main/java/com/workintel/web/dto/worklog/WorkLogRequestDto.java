package com.workintel.web.dto.worklog;

import com.workintel.domain.enums.WorkLogStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class WorkLogRequestDto {

    @NotBlank
    @Size(max = 500)
    private String taskName;

    private String description;

    @NotNull
    @DecimalMin(value = "0.01")
    private BigDecimal hoursSpent;

    @NotNull
    private WorkLogStatus status;

    @NotNull
    private LocalDate logDate;
}
