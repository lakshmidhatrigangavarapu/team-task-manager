package com.teamtask.service;

import com.teamtask.dto.AuthResponse;
import com.teamtask.dto.LoginRequest;
import com.teamtask.dto.SignupRequest;
import com.teamtask.entity.Role;
import com.teamtask.entity.User;
import com.teamtask.repository.UserRepository;
import com.teamtask.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(userRepository.count() == 0 ? Role.ADMIN : Role.MEMBER)
                .provider("LOCAL")
                .emailUpdates(request.isEmailUpdates())
                .build();

        userRepository.save(user);
        String token = tokenProvider.generateToken(user);
        return new AuthResponse(user.getId(), token, user.getEmail(), user.getFullName(), user.getRole().name());
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = tokenProvider.generateToken(user);
        return new AuthResponse(user.getId(), token, user.getEmail(), user.getFullName(), user.getRole().name());
    }
}
