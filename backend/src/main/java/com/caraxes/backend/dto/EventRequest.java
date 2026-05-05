package com.caraxes.backend.dto;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class EventRequest {
    private String title;
    private String description;
    private String image;
    private String date;
    private String time;
    private String location;
    private BigDecimal ticket_price;
    private Integer total_seats;
}
