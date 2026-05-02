package com.teamtask.service;

import com.teamtask.dto.DashboardResponse;
import com.teamtask.dto.ProjectResponse;
import com.teamtask.dto.TaskResponse;
import com.teamtask.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ProjectService projectService;
    private final TaskService taskService;

    public DashboardResponse getDashboard(User currentUser) {
        DashboardResponse dashboard = new DashboardResponse();

        List<TaskResponse> myTasks = taskService.getMyTasks(currentUser);

        dashboard.setTotalTasks(myTasks.size());
        dashboard.setTodoTasks(myTasks.stream().filter(t -> "TODO".equals(t.getStatus())).count());
        dashboard.setInProgressTasks(myTasks.stream().filter(t -> "IN_PROGRESS".equals(t.getStatus())).count());
        dashboard.setDoneTasks(myTasks.stream().filter(t -> "DONE".equals(t.getStatus())).count());
        dashboard.setOverdueTasks(myTasks.stream().filter(TaskResponse::isOverdue).count());

        dashboard.setRecentTasks(myTasks.stream().limit(10).collect(Collectors.toList()));

        List<ProjectResponse> projects = projectService.getProjects(currentUser);
        dashboard.setProjects(projects);

        return dashboard;
    }
}
