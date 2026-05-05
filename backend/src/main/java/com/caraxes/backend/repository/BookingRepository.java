package com.caraxes.backend.repository;

import com.caraxes.backend.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByBookingId(String bookingId);

    @Query("SELECT b FROM Booking b WHERE UPPER(b.bookingId) = UPPER(:bookingId)")
    Optional<Booking> findByBookingIdIgnoreCase(String bookingId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.event JOIN FETCH b.user ORDER BY b.createdAt DESC")
    List<Booking> findAllWithEventAndUser();

    @Query("SELECT b FROM Booking b JOIN FETCH b.event JOIN FETCH b.user WHERE b.bookingId = :bookingId")
    Optional<Booking> findByBookingIdWithDetails(String bookingId);
}
