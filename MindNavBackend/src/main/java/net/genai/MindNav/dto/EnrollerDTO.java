package net.genai.MindNav.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import lombok.Getter;
import lombok.Setter;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.enums.Gender;

import java.util.List;

@Getter
@Setter
public class EnrollerDTO {


    @NotBlank(message = "Full name is required")
    private String fullName;

    @Email(message = "Email should be valid")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Phone number is required")
    private String phoneNumber;

    @NotNull(message = "Gender is required")
    private Gender gender;

    @NotNull(message = "English level is required")
    private EnglishLevel englishLevel;

    @Min(value = 0, message = "Years of experience cannot be negative")
    private int yearsOfExperience;

    @NotNull(message = "Availability for work abroad must be specified")
    private Boolean availableForWorkAbroad;

    private String currentIndustry;
    private List<String> skills;
    private String cvUrl;       // link to uploaded CV
    private String photoUrl;    // profile picture
    private String projectsUrl;

    // Getters & setters (or use Lombok @Data)
}
