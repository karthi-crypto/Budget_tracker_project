package com.examly.springapp.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.examly.springapp.dto.LoginRequest;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.util.JwtUtil;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class LoginSignupService {
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private JwtUtil jwtUtil;

    public ResponseEntity<Map<String, Object>> signup(User user) {
        try {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
            User savedUser = userRepository.save(user);
            String token = jwtUtil.generateToken(savedUser.getUsername());
            Map<String, Object> response = new HashMap<>();
            response.put("user", savedUser);
            response.put("token", token);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("message", "Registration failed");
            return ResponseEntity.badRequest().body(error);
        }
    }

    public ResponseEntity<Map<String, Object>> login(LoginRequest loginRequest) {
        Optional<User> userOpt = userRepository.findByUsername(loginRequest.getUsername());
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
                String token = jwtUtil.generateToken(user.getUsername());
                Map<String, Object> response = new HashMap<>();
                response.put("user", user);
                response.put("token", token);
                return ResponseEntity.ok(response);
            }
        }
        Map<String, Object> error = new HashMap<>();
        error.put("message", "Invalid credentials");
        return ResponseEntity.badRequest().body(error);
    }

    public ResponseEntity<User> getCurrentUser(String token) {
        if (token.startsWith("Bearer ")) {
            String jwtToken = token.substring(7);
            String username = jwtUtil.extractUsername(jwtToken);
            if (username != null) {
                Optional<User> user = userRepository.findByUsername(username);
                if (user.isPresent() && jwtUtil.validateToken(jwtToken, username)) {
                    return ResponseEntity.ok(user.get());
                }
            }
        }
        return ResponseEntity.badRequest().build();
    }
}