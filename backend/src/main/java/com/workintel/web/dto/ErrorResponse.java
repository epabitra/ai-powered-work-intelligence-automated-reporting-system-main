package com.workintel.web.dto;

import lombok.Builder;
import lombok.Value;

import java.time.Instant;
import java.util.List;

@Value
@Builder
public class ErrorResponse {
    Instant timestamp;
    int status;
    String code;
    String message;
    List<String> details;
}
