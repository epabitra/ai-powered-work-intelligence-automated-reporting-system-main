package com.workintel.web.dto.worklog;

import com.workintel.domain.enums.WorkLogStatus;
import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.LocalDate;

@Value
@Builder
public class WorkLogResponseDto {
    Long id;
    String uuid;
    Long userId;
    String userName;
    String taskName;
    String description;
    BigDecimal hoursSpent;
    WorkLogStatus status;
    LocalDate logDate;
    Boolean active;
}
