package com.workintel.security;

import com.workintel.domain.entity.User;
import com.workintel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user =
                userRepository
                        .findByEmailIgnoreCaseAndActiveTrue(username)
                        .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return new AppUserDetails(
                user.getId(), user.getEmail(), user.getPassword(), user.getRole());
    }
}
