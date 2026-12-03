
package com.bptn.weatherapp.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import com.bptn.weatherapp.provider.ResourceProvider;
import com.bptn.weatherapp.security.JwtService;
import com.bptn.weatherapp.jpa.User;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${spring.mail.username}")
    private String emailFrom;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ResourceProvider provider;

    @Autowired
    private TemplateEngine templateEngine;

    @Autowired
    private JavaMailSender javaMailSender;

    @Async
    public void sendVerificationEmail(User user) {

        this.sendEmail(
                user,
                this.provider.getClientVerifyParam(),
                "verify_email",
                String.format("Welcome %s %s", user.getFirstName(), user.getLastName()),
                this.provider.getClientVerifyExpiration()
        );

    }

    private void sendEmail(
            User user,
            String clientParam,
            String templateName,
            String emailSubject,
            long expiration) {

        try {

            // Create Thymeleaf context
            Context context = new Context();

            context.setVariable("user", user);
            context.setVariable("client", this.provider.getClientUrl());
            context.setVariable("param", clientParam);

            // Generate JWT token
            String token = this.jwtService.generateJwtToken(
                    user.getUsername(),
                    expiration
            );

            context.setVariable("token", token);
            context.setVariable(
                    "verificationUrl",
                    this.provider.getClientUrl() + "/verify/" + token
            );

            // Process HTML email template
            String process = this.templateEngine.process(templateName, context);

            // Create email message
            MimeMessage mimeMessage = this.javaMailSender.createMimeMessage();

            MimeMessageHelper mimeMessageHelper =
                    new MimeMessageHelper(mimeMessage);

            // Set sender
            mimeMessageHelper.setFrom(
                    this.emailFrom,
                    "WeatherApp - Obsidi Academy"
            );

            // Set email subject
            mimeMessageHelper.setSubject(emailSubject);

            // Set HTML email content
            mimeMessageHelper.setText(process, true);

            // Set recipient
            mimeMessageHelper.setTo(user.getEmailId());

            // Send email
            this.javaMailSender.send(mimeMessage);

            logger.debug("Verification email sent successfully to {}",
                    user.getEmailId());

        } catch (Exception e) {

            logger.error(
                    "Error sending email to user: {}",
                    user.getUsername(),
                    e
            );
        }
    }

    @Async 
    public void sendResetPasswordEmail(User user) {
        this.sendEmail(
                user,
                this.provider.getClientResetParam(),
                "reset_password",
                String.format("Reset Password for %s %s", user.getFirstName(), user.getLastName()),
                this.provider.getClientResetExpiration()
        );
    }
}
