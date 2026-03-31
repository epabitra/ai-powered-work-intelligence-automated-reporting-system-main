package com.workintel.service;

import com.workintel.domain.entity.User;
import com.workintel.domain.enums.UserRole;
import com.workintel.exception.ConflictException;
import com.workintel.repository.UserRepository;
import com.workintel.security.JwtService;
import com.workintel.web.dto.auth.LoginRequest;
import com.workintel.web.dto.auth.LoginResponse;
import com.workintel.web.dto.auth.RegisterRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {
        Authentication authentication =
                authenticationManager.authenticate(
                        new UsernamePasswordAuthenticationToken(
                                request.getEmail(), request.getPassword()));
        User user =
                userRepository
                        .findByEmailIgnoreCaseAndActiveTrue(authentication.getName())
                        .orElseThrow();
        String token =
                jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    @Transactional
    public LoginResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        User user = new User();
        user.setName(request.getName().trim());
        user.setEmail(email);
        user.setRole(UserRole.EMPLOYEE);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setCreatedBy("SELF_REGISTRATION");
        user.setUpdatedBy("SELF_REGISTRATION");
        user.setActive(true);
        user = userRepository.save(user);
        String token =
                jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return LoginResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
