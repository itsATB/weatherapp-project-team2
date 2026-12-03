package com.bptn.weatherapp.service;

import static org.springframework.http.HttpHeaders.AUTHORIZATION;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.bptn.weatherapp.exception.domain.EmailExistException;
import com.bptn.weatherapp.exception.domain.EmailNotVerifiedException;
import com.bptn.weatherapp.exception.domain.UserNotFoundException;
import com.bptn.weatherapp.exception.domain.UsernameExistException;
import com.bptn.weatherapp.jpa.User;
import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.repository.UserRepository;
import com.bptn.weatherapp.security.JwtService;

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

    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    JwtService jwtService;

    @Autowired
    ResourceProvider provider;

    public void validateUsernameAndEmail(String username, String emailId) {
        if (this.userRepository.findByUsername(username).isPresent()) {
            throw new UsernameExistException(
                    "Username already exists in the system."
            );
        }

        if (this.userRepository.findByEmailId(emailId).isPresent()) {
            throw new EmailExistException(
                    "Email already exists in the system."
            );
        }
    }

    public User signup(User user) {
        user.setUsername(user.getUsername().toLowerCase());
        user.setEmailId(user.getEmailId().toLowerCase());

        this.validateUsernameAndEmail(
                user.getUsername(),
                user.getEmailId()
        );

        user.setEmailVerified(false);
        user.setPassword(this.passwordEncoder.encode(user.getPassword()));
        user.setCreatedOn(Timestamp.from(Instant.now()));

        this.userRepository.save(user);
        this.emailService.sendVerificationEmail(user);

        logger.debug("User registered successfully: {}", user.getUsername());

        return user;
    }

    private static User isEmailVerified(User user) {
        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            throw new EmailNotVerifiedException(
                    "Email requires verification: " + user.getEmailId()
            );
        }

        return user;
    }

    private Authentication authenticate(String username, String password) {
        UsernamePasswordAuthenticationToken authenticationToken =
                new UsernamePasswordAuthenticationToken(username, password);

        return this.authenticationManager.authenticate(authenticationToken);
    }

    public User authenticate(User user) {
        this.authenticate(user.getUsername(), user.getPassword());

        User authenticatedUser = this.userRepository
                .findByUsername(user.getUsername())
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + user.getUsername()
                ));

        return isEmailVerified(authenticatedUser);
    }

    public User getCurrentUser() {
        String username = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));
    }

    public HttpHeaders generateJwtHeader(String username) {
        HttpHeaders headers = new HttpHeaders();

        String token = this.jwtService.generateJwtToken(
                username,
                this.provider.getJwtExpiration()
        );

        headers.add(
                HttpHeaders.AUTHORIZATION,
                this.provider.getJwtPrefix() + token
        );

        return headers;
    }

    public void verifyEmail() {
        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        user.setEmailVerified(true);
        this.userRepository.save(user);

        logger.debug("Email verified successfully for user: {}", username);
    }

    public void sendResetPasswordEmail(String emailId) {
        User user = this.userRepository.findByEmailId(emailId)
            .orElseThrow(() -> new UserNotFoundException(
                "User not found with email: " + emailId
            ));
        
        if(this.userRepository.findByEmailId(emailId).isPresent()) {
            this.emailService.sendResetPasswordEmail(user);
        } else {
            logger.debug("Email ID does not exist: {}", emailId);
        }
    }

    public void resetPassword(String newPassword) {
        String username = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        User user = this.userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException(
                        "User not found with username: " + username
                ));

        user.setPassword(this.passwordEncoder.encode(newPassword));
        this.userRepository.save(user);

        logger.debug("Password reset successfully for user: {}", username);
    }
}
