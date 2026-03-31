package com.workintel.web.dto.dashboard;

import lombok.Builder;
import lombok.Value;

import java.math.BigDecimal;
import java.time.LocalDate;

@Value
@Builder
public class ProductivityTrendPointDto {
    LocalDate date;
    BigDecimal hours;
}
