package com.workintel.web.dto.auth;

import com.workintel.domain.enums.UserRole;
import lombok.Builder;
import lombok.Value;

@Value
@Builder
public class LoginResponse {
    String token;
    String tokenType;
    Long userId;
    String name;
    String email;
    UserRole role;
}
