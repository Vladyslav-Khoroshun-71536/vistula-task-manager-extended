package dev.coffeedev.second_project.task.repository;

import dev.coffeedev.second_project.task.domain.Task;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    @EntityGraph(attributePaths = "category") List<Task> findAllByOrderByCreatedAtDesc();
    @EntityGraph(attributePaths = "category") List<Task> findByCategory_IdOrderByCreatedAtDesc(Long categoryId);
    @EntityGraph(attributePaths = "category") List<Task> findByCompletedOrderByCreatedAtDesc(boolean completed);
    @EntityGraph(attributePaths = "category") List<Task> findByCategory_IdAndCompletedOrderByCreatedAtDesc(Long categoryId, boolean completed);
    @EntityGraph(attributePaths = "category") Optional<Task> findWithCategoryById(Long id);
}
