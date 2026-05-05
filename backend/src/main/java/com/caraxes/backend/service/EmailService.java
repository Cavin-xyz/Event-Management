package com.caraxes.backend.service;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final Map<String, OtpData> otpStore = new ConcurrentHashMap<>();

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public record OtpData(String otp, long expires) {}

    public String generateAndStoreOtp(String email) {
        String otp = String.valueOf((int) (100000 + Math.random() * 900000));
        otpStore.put(email, new OtpData(otp, System.currentTimeMillis() + 10 * 60 * 1000));
        return otp;
    }

    public boolean verifyOtp(String email, String otp) {
        OtpData stored = otpStore.get(email);
        if (stored == null || !stored.otp().equals(otp) || System.currentTimeMillis() > stored.expires()) {
            return false;
        }
        otpStore.remove(email);
        return true;
    }

    public void sendOtpEmail(String toEmail, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("Caraxes 2026 Admin <cavinxp@gmail.com>");
            helper.setTo(toEmail);
            helper.setSubject("Caraxes 2026 - Booking Verification OTP");
            helper.setText("""
                <div style="font-family: Arial, sans-serif; text-align: center; padding: 20px;">
                    <h2>Your OTP for Caraxes Ticket Booking</h2>
                    <p style="font-size: 24px; font-weight: bold; color: #0ea5e9;">%s</p>
                    <p>This OTP will expire in 10 minutes.</p>
                </div>
                """.formatted(otp), true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("[EMAIL ERROR] Failed to send OTP to " + toEmail + ": " + e.getMessage());
            e.printStackTrace();
        }
    }

    public void sendBookingConfirmation(String toEmail, String userName, String eventTitle,
                                         String bookingId, String eventDate, String eventTime,
                                         String eventLocation, String imageUrl,
                                         String teamName, Integer teamMembers, String teamMemberNames) {
        try {
            String img = imageUrl != null ? imageUrl : "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800";
            String teamSection = "";
            if (teamName != null && !teamName.isEmpty()) {
                teamSection = """
                    <p style="margin: 0 0 10px 0;"><span style="color: #64748b;">Team Name:</span> <strong style="color: #f43f5e;">%s</strong></p>
                    <p style="margin: 0 0 10px 0;"><span style="color: #64748b;">Team Size:</span> <strong style="color: #fff;">%d Members</strong></p>
                    <p style="margin: 0;"><span style="color: #64748b;">Members:</span> <span style="color: #cbd5e1; font-style: italic;">%s</span></p>
                    """.formatted(teamName, teamMembers != null ? teamMembers : 1, teamMemberNames != null ? teamMemberNames : "");
            }

            String html = """
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f8fafc; border-radius: 16px; overflow: hidden; border: 1px solid #1e293b;">
                    <img src="%s" style="width: 100%%; height: 200px; object-fit: cover;" alt="Event Image" />
                    <div style="padding: 30px;">
                        <h1 style="color: #38bdf8; margin-top: 0;">🎟️ Ticket Confirmed!</h1>
                        <p style="font-size: 16px; color: #94a3b8;">Hello %s, you are successfully registered for <strong>%s</strong>.</p>
                        <div style="background: #1e293b; border-radius: 12px; padding: 20px; margin: 25px 0; border-left: 4px solid #38bdf8;">
                            <p style="margin: 0 0 10px 0;"><span style="color: #64748b;">Booking ID:</span> <strong style="color: #fff; font-family: monospace; font-size: 18px;">%s</strong></p>
                            <p style="margin: 0 0 10px 0;"><span style="color: #64748b;">Date & Time:</span> <strong style="color: #fff;">%s at %s</strong></p>
                            <p style="margin: 0 0 10px 0;"><span style="color: #64748b;">Venue / Location:</span> <strong style="color: #fff;">%s</strong></p>
                            %s
                        </div>
                        <p style="font-size: 14px; color: #64748b; text-align: center; margin-bottom: 0;">Please keep this Booking ID handy. Thanks for joining Caraxes 2026!</p>
                    </div>
                </div>
                """.formatted(img, userName, eventTitle, bookingId, eventDate, eventTime, eventLocation, teamSection);

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom("Caraxes 2026 Admin <cavinxp@gmail.com>");
            helper.setTo(toEmail);
            helper.setSubject("Ticket Confirmed: " + eventTitle);
            helper.setText(html, true);
            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Email sending failed: " + e.getMessage());
        }
    }
}
