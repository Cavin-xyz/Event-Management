package com.caraxes.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_id", nullable = false, unique = true, length = 100)
    private String bookingId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "event_id", nullable = false)
    private Event event;

    @Column(name = "team_name")
    private String teamName;

    @Column(name = "team_members")
    @Builder.Default
    private Integer teamMembers = 1;

    @Column(name = "team_member_names", columnDefinition = "TEXT")
    private String teamMemberNames;

    @Column(name = "contact_email")
    private String contactEmail;

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String status = "VALID";

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
