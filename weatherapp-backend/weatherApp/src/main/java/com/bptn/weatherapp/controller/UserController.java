package com.bptn.weatherapp.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.service.UserService;

@CrossOrigin(exposedHeaders = "Authorization")
@RestController
@RequestMapping("/user")
public class UserController {

    private static final Logger logger =
            LoggerFactory.getLogger(UserController.class);

    @Autowired
    UserService userService;

    @GetMapping
    public User getCurrentUser() { 
        logger.debug("Retrieving the currently authenticated user");
        return this.userService.getCurrentUser();
    }

    @PostMapping("/signup")
    public User signup(@RequestBody User user) {
        logger.debug("Signing up user: {}", user.getUsername());
        return this.userService.signup(user);
    }

    @PostMapping("/login")
    public ResponseEntity<User> login(@RequestBody User user) {
        logger.debug("Authenticating user: {}", user.getUsername());

        User authenticatedUser = this.userService.authenticate(user);

        HttpHeaders jwtHeader = this.userService.generateJwtHeader(
                authenticatedUser.getUsername()
        );

        logger.debug(
                "User authenticated successfully: {}",
                authenticatedUser.getUsername()
        );

        return new ResponseEntity<>(
                authenticatedUser,
                jwtHeader,
                HttpStatus.OK
        );
    }

    @GetMapping("/verify/email")
    public ResponseEntity<?> verifyEmail() {
        logger.debug("Verifying user email");

        try {
            this.userService.verifyEmail();
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            logger.error("Email verification failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/reset/{emailId}")
    public void sendResetPasswordEmail(@PathVariable String emailId){
        logger.debug("Sending reset password email to: {}", emailId);
        this.userService.sendResetPasswordEmail(emailId);
    }

    @PostMapping("/reset")
    public void resetPassword(@RequestParam String newPassword) {
        logger.debug("Resetting password for user: {}", newPassword);
        this.userService.resetPassword(newPassword);
    }
}
