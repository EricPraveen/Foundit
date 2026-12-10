package com.campusfind.infrastructure.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.stereotype.Service;

@Service
@ConditionalOnMissingBean(type = "org.springframework.mail.javamail.JavaMailSender")
public class MockEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(MockEmailService.class);

    @Override
    public void sendVerificationEmail(String toEmail, String token) {
        log.info("===============================================================================");
        log.info("[MOCK EMAIL] Verification Email for recipient: {}", toEmail);
        log.info("[MOCK EMAIL] Verification Token: {}", token);
        log.info("[MOCK EMAIL] Verification Link: http://localhost:5173/verify-email?token={}&email={}", token, toEmail);
        log.info("===============================================================================");
    }

    @Override
    public void sendPasswordResetEmail(String toEmail, String token) {
        log.info("===============================================================================");
        log.info("[MOCK EMAIL] Password Reset Email for recipient: {}", toEmail);
        log.info("[MOCK EMAIL] Reset Token: {}", token);
        log.info("===============================================================================");
    }

    @Override
    public void sendNotificationEmail(String toEmail, String subject, String body) {
        log.info("Simulated email dispatch: Notification email [{}] prepared for recipient [{}]", subject, toEmail);
    }
}
