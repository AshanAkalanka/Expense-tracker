package com.expense_tracker.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendPasswordResetEmail(String toEmail, String resetToken) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(toEmail);
        message.setSubject("Password Reset Request - ExpenseTracker");
        
        // In a real production app, this should link directly to a frontend reset page
        // Since we don't have a frontend reset page yet, we will just send the token.
        // Or if there is a reset route, we can link to it like this:
        String resetLink = "http://localhost:5173/reset-password?token=" + resetToken;
        
        message.setText("To reset your password, click the link below:\n\n" 
            + resetLink + "\n\n"
            + "This link will expire in 1 hour.\n"
            + "If you did not request a password reset, please ignore this email.");
            
        mailSender.send(message);
    }
}
