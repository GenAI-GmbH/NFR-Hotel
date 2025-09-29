package net.genai.MindNav.repository;

import net.genai.MindNav.model.Meta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface MetaRepository extends JpaRepository<Meta, UUID> {}