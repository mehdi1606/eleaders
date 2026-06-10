package com.academy.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Full name is required")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
    private String password;

    private String phone;

    /**
     * Date of birth — age is derived from it (never sent by the client as a number).
     * Required for the public student registration; enforced in the service layer
     * so that shared internal uses (e.g. admin creation) stay unaffected.
     */
    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    /** Prefecture the student belongs to (drives course visibility + which coordinator validates). */
    private UUID prefectureId;
}
