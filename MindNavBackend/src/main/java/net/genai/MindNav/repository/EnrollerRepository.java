package net.genai.MindNav.repository;

import net.genai.MindNav.model.Enroller;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;

public interface EnrollerRepository extends JpaRepository<Enroller, Long>, JpaSpecificationExecutor<Enroller> {

    List<Enroller> findByReviewedFalse();
    List<Enroller> findByReviewedTrue();

}
