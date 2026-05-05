package com.caraxes.backend.controller;

import com.caraxes.backend.dto.ApiResponse;
import com.caraxes.backend.dto.EventRequest;
import com.caraxes.backend.entity.Booking;
import com.caraxes.backend.entity.Event;
import com.caraxes.backend.entity.User;
import com.caraxes.backend.repository.BookingRepository;
import com.caraxes.backend.repository.EventRepository;
import com.caraxes.backend.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;

    public AdminController(UserRepository userRepository, EventRepository eventRepository, BookingRepository bookingRepository) {
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        long totalUsers = userRepository.count();
        long totalEvents = eventRepository.count();
        long totalBookings = bookingRepository.count();

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", totalUsers);
        stats.put("totalEvents", totalEvents);
        stats.put("totalBookings", totalBookings);

        return ResponseEntity.ok(Map.of("success", true, "stats", stats));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> userList = users.stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", u.getId());
            m.put("name", u.getName());
            m.put("email", u.getEmail());
            m.put("phone", u.getPhone());
            m.put("department", u.getDepartment());
            m.put("role", u.getRole());
            m.put("created_at", u.getCreatedAt());
            return m;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "users", userList));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("User deleted successfully"));
    }

    @PostMapping("/events")
    public ResponseEntity<?> addEvent(@RequestBody EventRequest req) {
        Event event = Event.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .image(req.getImage())
                .date(LocalDate.parse(req.getDate()))
                .time(req.getTime())
                .location(req.getLocation())
                .ticketPrice(req.getTicket_price() != null ? req.getTicket_price() : BigDecimal.ZERO)
                .totalSeats(req.getTotal_seats())
                .availableSeats(req.getTotal_seats())
                .build();

        eventRepository.save(event);
        return ResponseEntity.ok(ApiResponse.ok("Event added successfully"));
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<?> deleteEvent(@PathVariable Long id) {
        eventRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Event deleted successfully"));
    }

    @GetMapping("/bookings")
    public ResponseEntity<?> getBookings() {
        List<Booking> bookings = bookingRepository.findAllWithEventAndUser();
        List<Map<String, Object>> list = bookings.stream().map(b -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", b.getId());
            m.put("booking_id", b.getBookingId());
            m.put("user_id", b.getUser().getId());
            m.put("event_id", b.getEvent().getId());
            m.put("team_name", b.getTeamName());
            m.put("team_members", b.getTeamMembers());
            m.put("team_member_names", b.getTeamMemberNames());
            m.put("contact_email", b.getContactEmail());
            m.put("status", b.getStatus());
            m.put("created_at", b.getCreatedAt());
            m.put("event_name", b.getEvent().getTitle());
            m.put("user_name", b.getUser().getName());
            m.put("email", b.getUser().getEmail());
            m.put("phone", b.getUser().getPhone());
            m.put("department", b.getUser().getDepartment());
            return m;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "bookings", list));
    }

    @PostMapping("/scan")
    public ResponseEntity<?> scanTicket(@RequestBody Map<String, String> body) {
        String bookingId = body.get("booking_id");
        if (bookingId != null) bookingId = bookingId.trim();
        Optional<Booking> opt = bookingRepository.findByBookingIdIgnoreCase(bookingId);

        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(ApiResponse.error("Invalid Ticket ID"));
        }

        Booking booking = opt.get();
        if ("USED".equals(booking.getStatus())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Ticket already used"));
        }

        booking.setStatus("USED");
        bookingRepository.save(booking);
        return ResponseEntity.ok(ApiResponse.ok("Ticket validated successfully!"));
    }
}
