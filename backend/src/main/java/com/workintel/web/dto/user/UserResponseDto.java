package com.workintel.web.dto.user;

import com.workintel.domain.enums.UserRole;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class UserResponseDto {
    Long id;
    String uuid;
    String name;
    String email;
    UserRole role;
    Boolean active;
}
