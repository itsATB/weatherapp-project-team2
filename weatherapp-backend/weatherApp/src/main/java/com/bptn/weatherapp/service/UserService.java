
package com.bptn.weatherapp.service;

import java.sql.Timestamp;
import java.time.Instant;

import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.repository.UserRepository;

@Service
public class UserService {

    private static final Logger logger =
            LoggerFactory.getLogger(UserService.class);

    @Autowired
    EmailService emailService;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    public void validateUsernameAndEmail(String username, String emailId) {

        // Check if username already exists
        if (this.userRepository.findByUsername(username).isPresent()) {

            throw new UsernameExistException(
                    "Username already exists in the system."
            );
        }

        // Check if email already exists
        if (this.userRepository.findByEmailId(emailId).isPresent()) {

            throw new EmailExistException(
                    "Email already exists in the system."
            );
        }
    }

    public User signup(User user) {

        // Convert username and email to lowercase
        user.setUsername(user.getUsername().toLowerCase());
        user.setEmailId(user.getEmailId().toLowerCase());

        // Validate username and email
        this.validateUsernameAndEmail(
                user.getUsername(),
                user.getEmailId()
        );

        // Set email verification to false
        user.setEmailVerified(false);

        // Encrypt password
        user.setPassword(
                this.passwordEncoder.encode(user.getPassword())
        );

        // Set account creation timestamp
        user.setCreatedOn(Timestamp.from(Instant.now()));

        // Save user to database
        this.userRepository.save(user);

        // Send verification email
        this.emailService.sendVerificationEmail(user);

        logger.debug("User registered successfully: {}", user.getUsername());

        return user;
    }

    // Verify the currently logged-in user's email
    public void verifyEmail() {

        // Retrieve username of currently logged-in user
        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        // Retrieve user from database
        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        // Update email verification status
        user.setEmailVerified(true);

        // Save updated user
        this.userRepository.save(user);

        logger.debug("Email verified successfully for user: {}", username);
    }
}
