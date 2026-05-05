package com.caraxes.backend.dto;

import lombok.Data;

@Data
public class BookingRequest {
    private Long event_id;
    private String team_name;
    private Integer team_members;
    private String team_member_names;
    private String contact_email;
    private String otp;
}
