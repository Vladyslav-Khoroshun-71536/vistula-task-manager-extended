package dev.coffeedev.second_project.task.repository;

import dev.coffeedev.second_project.task.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    boolean existsByNameIgnoreCase(String name);
}
