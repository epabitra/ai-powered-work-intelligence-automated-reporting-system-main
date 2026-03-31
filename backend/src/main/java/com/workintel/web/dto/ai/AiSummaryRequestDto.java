package com.workintel.web.dto.ai;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AiSummaryRequestDto {

    /** Target employee; required for employee summary. Ignored for team summary when caller is not admin/manager. */
    private Long userId;

    @NotNull
    private LocalDate date;
}
