package com.teamtask.repository;

import com.teamtask.entity.Project;
import com.teamtask.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.members m WHERE m = :user OR p.owner = :user")
    List<Project> findAllByMember(@Param("user") User user);
}
