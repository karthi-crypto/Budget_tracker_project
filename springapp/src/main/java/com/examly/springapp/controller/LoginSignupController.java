package com.examly.springapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.examly.springapp.dto.LoginRequest;
import com.examly.springapp.model.User;
import com.examly.springapp.service.LoginSignupService;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class LoginSignupController {
    @Autowired
    private LoginSignupService loginSignupService;

    @PostMapping("/signup")
    public ResponseEntity<Map<String, Object>> signup(@RequestBody User user) {
        return loginSignupService.signup(user);
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        return loginSignupService.login(loginRequest);
    }

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@RequestHeader("Authorization") String token) {
        return loginSignupService.getCurrentUser(token);
    }
}