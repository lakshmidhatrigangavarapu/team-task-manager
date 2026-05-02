package com.teamtask.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class ProjectResponse {
    private Long id;
    private String name;
    private String description;
    private String ownerName;
    private Long ownerId;
    private LocalDateTime createdAt;
    private List<MemberInfo> members;
    private long totalTasks;
    private long completedTasks;

    @Data
    public static class MemberInfo {
        private Long id;
        private String fullName;
        private String email;
    }
}
