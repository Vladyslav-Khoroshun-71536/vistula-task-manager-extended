package dev.coffeedev.second_project.task.api;

import com.fasterxml.jackson.annotation.JsonProperty;
import dev.coffeedev.second_project.task.domain.Category;
import dev.coffeedev.second_project.task.domain.Task;
import java.time.Instant;

public final class TaskDtos {
    private TaskDtos() {}
    public record CategoryResponse(Long id, String name) {
        public static CategoryResponse from(Category category) { return new CategoryResponse(category.getId(), category.getName()); }
    }
    public record TaskResponse(Long id, String title, String description, boolean completed,
                               @JsonProperty("category_id") Long categoryId,
                               @JsonProperty("category_name") String categoryName,
                               @JsonProperty("created_at") Instant createdAt) {
        public static TaskResponse from(Task task) {
            Category category = task.getCategory();
            return new TaskResponse(task.getId(), task.getTitle(), task.getDescription(), task.isCompleted(),
                    category == null ? null : category.getId(), category == null ? null : category.getName(), task.getCreatedAt());
        }
    }
    public record CategoryRequest(String name) {}
    public record TaskCreateRequest(String title, String description,
                                    @JsonProperty("category_id") Long categoryId) {}
}
