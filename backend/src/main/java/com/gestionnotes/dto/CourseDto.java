package com.gestionnotes.dto;

import lombok.Data;
import java.util.Set;

@Data
public class CourseDto {
    private Long id;
    private String code;
    private String name;
    private String description;
    private double coefficient;
    private Set<Long> teacherIds;
} 