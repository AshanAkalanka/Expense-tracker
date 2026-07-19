package com.expense_tracker.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    private String email;
    private String firstName;
    private String lastName;
    private String phone;
    private String currency;
}

