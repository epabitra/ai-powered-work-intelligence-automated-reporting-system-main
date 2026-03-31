package com.workintel.service;

import com.workintel.domain.entity.User;
import com.workintel.domain.enums.UserRole;
import com.workintel.exception.ConflictException;
import com.workintel.exception.ResourceNotFoundException;
import com.workintel.repository.UserRepository;
import com.workintel.security.AppUserDetails;
import com.workintel.security.SecurityFacade;
import com.workintel.web.dto.user.UserCreateRequest;
import com.workintel.web.dto.user.UserResponseDto;
import com.workintel.web.mapper.UserMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final SecurityFacade securityFacade;

    @Transactional(readOnly = true)
    public Page<UserResponseDto> list(Pageable pageable) {
        return userRepository.findByActiveTrue(pageable).map(userMapper::toResponse);
    }

    @Transactional
    public UserResponseDto create(UserCreateRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new ConflictException("Email already registered");
        }
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setRole(request.getRole());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        AppUserDetails actor = securityFacade.currentUser();
        user.setCreatedBy(actor.getEmail());
        user.setUpdatedBy(actor.getEmail());
        user.setActive(true);
        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public User getEntityById(Long id) {
        return userRepository
                .findById(id)
                .filter(User::getActive)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    @Transactional(readOnly = true)
    public UserResponseDto getById(Long id) {
        return userMapper.toResponse(getEntityById(id));
    }

    @Transactional(readOnly = true)
    public java.util.List<User> findManagers() {
        return userRepository.findByRoleAndActiveTrue(UserRole.MANAGER);
    }
}
