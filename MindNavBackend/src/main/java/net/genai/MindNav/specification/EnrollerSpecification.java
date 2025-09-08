package net.genai.MindNav.specification;

import jakarta.persistence.criteria.Predicate;
import net.genai.MindNav.enums.EnglishLevel;
import net.genai.MindNav.model.Enroller;
import org.springframework.data.jpa.domain.Specification;

import java.time.LocalDate;

public class EnrollerSpecification {

    public static Specification<Enroller> withFilters(
            Integer minExperience,
            EnglishLevel englishLevel,
            String noticePeriod,
            String expectedSalaryCurrency,
            LocalDate submittedDateFrom,
            LocalDate submittedDateTo
    ) {
        return (root, query, builder) -> {
            Predicate predicate = builder.conjunction();

            if (minExperience != null) {
                predicate = builder.and(predicate,
                        builder.greaterThanOrEqualTo(root.get("yearsOfExperience"), minExperience));
            }

            if (englishLevel != null) {
                predicate = builder.and(predicate,
                        builder.greaterThanOrEqualTo(root.get("englishLevel"), englishLevel));
            }

            if (noticePeriod != null && !noticePeriod.isBlank()) {
                predicate = builder.and(predicate,
                        builder.equal(builder.lower(root.get("noticePeriod")), noticePeriod.toLowerCase()));
            }

            if (expectedSalaryCurrency != null && !expectedSalaryCurrency.isBlank()) {
                predicate = builder.and(predicate,
                        builder.equal(builder.lower(root.get("expectedSalaryCurrency")), expectedSalaryCurrency.toLowerCase()));
            }

            if (submittedDateFrom != null) {
                predicate = builder.and(predicate,
                        builder.greaterThanOrEqualTo(root.get("submittedDate"), submittedDateFrom));
            }

            if (submittedDateTo != null) {
                predicate = builder.and(predicate,
                        builder.lessThanOrEqualTo(root.get("submittedDate"), submittedDateTo));
            }

            return predicate;
        };
    }

}
