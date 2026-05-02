package com.teamtask.dto;

import lombok.Data;

import java.util.List;

@Data
public class DashboardResponse {
    private long totalTasks;
    private long todoTasks;
    private long inProgressTasks;
    private long doneTasks;
    private long overdueTasks;
    private List<TaskResponse> recentTasks;
    private List<ProjectResponse> projects;
}
