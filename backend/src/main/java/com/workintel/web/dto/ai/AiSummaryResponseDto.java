package com.workintel.web.dto.ai;

import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class AiSummaryResponseDto {
    String summary;
    boolean generatedByAi;
}
