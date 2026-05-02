package com.teamtask.service;

import com.teamtask.dto.ProjectRequest;
import com.teamtask.dto.ProjectResponse;
import com.teamtask.entity.Project;
import com.teamtask.entity.Role;
import com.teamtask.entity.TaskStatus;
import com.teamtask.entity.User;
import com.teamtask.repository.ProjectRepository;
import com.teamtask.repository.TaskRepository;
import com.teamtask.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final NotificationService notificationService;

    @Transactional
    public ProjectResponse createProject(ProjectRequest request, User currentUser) {
        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .owner(currentUser)
                .members(new HashSet<>())
                .build();

        project.getMembers().add(currentUser);

        if (request.getMemberIds() != null) {
            List<User> members = userRepository.findAllById(
                request.getMemberIds().stream()
                    .filter(id -> !id.equals(currentUser.getId()))
                    .collect(Collectors.toList())
            );
            project.getMembers().addAll(members);
        }

        project = projectRepository.save(project);
        return mapToResponse(project);
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getProjects(User currentUser) {
        List<Project> projects;
        if (currentUser.getRole() == Role.ADMIN) {
            projects = projectRepository.findAll();
        } else {
            projects = projectRepository.findAllByMember(currentUser);
        }
        return projects.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(Long id, User currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        // Authorization: only members, owner, or admin can view
        if (currentUser.getRole() != Role.ADMIN
                && !project.getOwner().getId().equals(currentUser.getId())
                && project.getMembers().stream().noneMatch(m -> m.getId().equals(currentUser.getId()))) {
            throw new RuntimeException("You don't have access to this project");
        }

        return mapToResponse(project);
    }

    @Transactional
    public ProjectResponse updateProject(Long id, ProjectRequest request, User currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (!project.getOwner().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new RuntimeException("Only the project owner or admin can update this project");
        }

        project.setName(request.getName());
        project.setDescription(request.getDescription());

        if (request.getMemberIds() != null) {
            List<User> members = userRepository.findAllById(request.getMemberIds());
            project.getMembers().clear();
            project.getMembers().add(currentUser);
            project.getMembers().addAll(members);
        }

        project = projectRepository.save(project);
        return mapToResponse(project);
    }

    @Transactional
    public void deleteProject(Long id, User currentUser) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (!project.getOwner().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new RuntimeException("Only the project owner or admin can delete this project");
        }

        projectRepository.delete(project);
    }

    @Transactional
    public ProjectResponse addMember(Long projectId, Long userId, User currentUser) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        if (!project.getOwner().getId().equals(currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new RuntimeException("Only the project owner or admin can add members");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        project.getMembers().add(user);
        project = projectRepository.save(project);

        notificationService.notify(user,
                "You have been added to project: " + project.getName(),
                "PROJECT_ADDED");

        return mapToResponse(project);
    }

    private ProjectResponse mapToResponse(Project project) {
        ProjectResponse response = new ProjectResponse();
        response.setId(project.getId());
        response.setName(project.getName());
        response.setDescription(project.getDescription());
        response.setOwnerName(project.getOwner().getFullName());
        response.setOwnerId(project.getOwner().getId());
        response.setCreatedAt(project.getCreatedAt());

        List<ProjectResponse.MemberInfo> members = project.getMembers().stream().map(m -> {
            ProjectResponse.MemberInfo info = new ProjectResponse.MemberInfo();
            info.setId(m.getId());
            info.setFullName(m.getFullName());
            info.setEmail(m.getEmail());
            return info;
        }).collect(Collectors.toList());
        response.setMembers(members);

        long total = taskRepository.countByProjectId(project.getId());
        long completed = taskRepository.countByProjectIdAndStatus(project.getId(), TaskStatus.DONE);
        response.setTotalTasks(total);
        response.setCompletedTasks(completed);

        return response;
    }
}
