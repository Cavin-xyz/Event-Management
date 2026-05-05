package com.caraxes.backend.controller;

import com.caraxes.backend.dto.ApiResponse;
import com.caraxes.backend.dto.BookingRequest;
import com.caraxes.backend.entity.Booking;
import com.caraxes.backend.entity.Event;
import com.caraxes.backend.entity.User;
import com.caraxes.backend.repository.BookingRepository;
import com.caraxes.backend.repository.EventRepository;
import com.caraxes.backend.repository.UserRepository;
import com.caraxes.backend.security.JwtUserPrincipal;
import com.caraxes.backend.service.EmailService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public BookingController(BookingRepository bookingRepository, EventRepository eventRepository,
                             UserRepository userRepository, EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @PostMapping("/send-otp")
    public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> body) {
        String contactEmail = body.get("contact_email");
        if (contactEmail == null || contactEmail.isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Email required for OTP."));
        }

        String otp = emailService.generateAndStoreOtp(contactEmail);

        try {
            emailService.sendOtpEmail(contactEmail, otp);
        } catch (Exception e) {
            System.out.println("[FALLBACK DEV MODE] OTP for " + contactEmail + " is " + otp);
        }

        return ResponseEntity.ok(ApiResponse.ok("OTP sent successfully!"));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<?> bookTicket(@RequestBody BookingRequest req,
                                        @AuthenticationPrincipal JwtUserPrincipal principal) {
        if (req.getEvent_id() == null) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Event ID required."));
        }
        if (req.getContact_email() == null || req.getContact_email().isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Contact email required."));
        }
        if (req.getOtp() == null || req.getOtp().isBlank()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("OTP required."));
        }

        if (!emailService.verifyOtp(req.getContact_email(), req.getOtp())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Invalid or expired OTP."));
        }

        Optional<Event> optEvent = eventRepository.findById(req.getEvent_id());
        if (optEvent.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Event not found"));
        }

        Event event = optEvent.get();
        if (event.getAvailableSeats() <= 0) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Tickets sold out"));
        }

        User user = userRepository.findById(principal.getId()).orElseThrow();

        String bookingId = "TKT-" + UUID.randomUUID().toString().substring(0, 9).toUpperCase();

        Booking booking = Booking.builder()
                .bookingId(bookingId)
                .user(user)
                .event(event)
                .teamName(req.getTeam_name())
                .teamMembers(req.getTeam_members() != null ? req.getTeam_members() : 1)
                .teamMemberNames(req.getTeam_member_names())
                .contactEmail(req.getContact_email())
                .status("VALID")
                .build();

        bookingRepository.save(booking);
        event.setAvailableSeats(event.getAvailableSeats() - 1);
        eventRepository.save(event);

        // Send confirmation email async
        new Thread(() -> {
            emailService.sendBookingConfirmation(
                    req.getContact_email(),
                    user.getName(),
                    event.getTitle(),
                    bookingId,
                    event.getDate().toString(),
                    event.getTime(),
                    event.getLocation(),
                    event.getImage(),
                    req.getTeam_name(),
                    req.getTeam_members(),
                    req.getTeam_member_names()
            );
        }).start();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("success", true);
        response.put("booking_id", bookingId);
        response.put("message", "Ticket Booked successfully!");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{booking_id}")
    public ResponseEntity<?> getTicket(@PathVariable("booking_id") String bookingId) {
        Optional<Booking> opt = bookingRepository.findByBookingIdWithDetails(bookingId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.error("Ticket not found"));
        }

        Booking b = opt.get();
        Map<String, Object> ticket = new LinkedHashMap<>();
        ticket.put("id", b.getId());
        ticket.put("booking_id", b.getBookingId());
        ticket.put("user_id", b.getUser().getId());
        ticket.put("event_id", b.getEvent().getId());
        ticket.put("team_name", b.getTeamName());
        ticket.put("team_members", b.getTeamMembers());
        ticket.put("team_member_names", b.getTeamMemberNames());
        ticket.put("contact_email", b.getContactEmail());
        ticket.put("status", b.getStatus());
        ticket.put("created_at", b.getCreatedAt());
        ticket.put("event_name", b.getEvent().getTitle());
        ticket.put("location", b.getEvent().getLocation());
        ticket.put("date", b.getEvent().getDate());
        ticket.put("time", b.getEvent().getTime());
        ticket.put("user_name", b.getUser().getName());
        ticket.put("email", b.getUser().getEmail());
        ticket.put("phone", b.getUser().getPhone());

        return ResponseEntity.ok(Map.of("success", true, "ticket", ticket));
    }
}
