package com.academy.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Student confirms their email with the 6-digit code that was sent. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConfirmCodeRequest {

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Confirmation code is required")
    @Pattern(regexp = "^[0-9]{6}$", message = "Confirmation code must be 6 digits")
    private String code;
}
