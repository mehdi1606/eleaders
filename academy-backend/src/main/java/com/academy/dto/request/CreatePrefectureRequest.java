package com.academy.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreatePrefectureRequest {

    @NotBlank
    @Size(max = 150)
    private String name;

    @Size(max = 150)
    private String nameAr;

    @NotBlank
    @Size(max = 50)
    private String code;

    @Size(max = 150)
    private String region;

    private Integer orderIndex = 0;
}
