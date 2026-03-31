package com.workintel.security;

import com.workintel.config.WorkIntelProperties;
import com.workintel.domain.enums.UserRole;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final WorkIntelProperties workIntelProperties;

    public String generateToken(Long userId, String email, UserRole role) {
        long now = System.currentTimeMillis();
        long exp = now + workIntelProperties.getJwt().getExpirationMs();
        return Jwts.builder()
                .subject(email)
                .claim("uid", userId)
                .claim("role", role.name())
                .issuedAt(new Date(now))
                .expiration(new Date(exp))
                .signWith(signingKey())
                .compact();
    }

    public AppUserDetails parseUser(String token) {
        Claims claims =
                Jwts.parser()
                        .verifyWith(signingKey())
                        .build()
                        .parseSignedClaims(token)
                        .getPayload();
        Long userId = claims.get("uid", Long.class);
        String email = claims.getSubject();
        UserRole role = UserRole.valueOf(claims.get("role", String.class));
        return new AppUserDetails(userId, email, "", role);
    }

    private SecretKey signingKey() {
        byte[] keyBytes =
                workIntelProperties.getJwt().getSecret().getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
