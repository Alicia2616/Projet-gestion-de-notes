USE notes;

-- Suppression des tables liées aux classes
DROP TABLE IF EXISTS class_courses;
DROP TABLE IF EXISTS class_students;
DROP TABLE IF EXISTS classes;

-- Table des utilisateurs
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL,
    enabled BOOLEAN DEFAULT TRUE,
    created_at DATETIME,
    updated_at DATETIME
);

-- Table des cours
CREATE TABLE IF NOT EXISTS courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(20) UNIQUE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    coefficient DOUBLE,
    created_at DATETIME,
    updated_at DATETIME
);

-- Table d'association cours-étudiants (ManyToMany)
CREATE TABLE IF NOT EXISTS course_students (
    course_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    PRIMARY KEY (course_id, student_id),
    CONSTRAINT fk_course_student_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_course_student_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table d'association cours-professeurs (ManyToMany)
CREATE TABLE IF NOT EXISTS course_teachers (
    course_id BIGINT NOT NULL,
    teacher_id BIGINT NOT NULL,
    PRIMARY KEY (course_id, teacher_id),
    CONSTRAINT fk_course_teacher_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    CONSTRAINT fk_course_teacher_teacher FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Table des notes
CREATE TABLE IF NOT EXISTS grades (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    value DOUBLE NOT NULL,
    comment TEXT,
    teacher_id BIGINT NOT NULL,
    created_at DATETIME,
    updated_at DATETIME,
    CONSTRAINT fk_grade_student FOREIGN KEY (student_id) REFERENCES users(id),
    CONSTRAINT fk_grade_course FOREIGN KEY (course_id) REFERENCES courses(id),
    CONSTRAINT fk_grade_teacher FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- Insertion des données de test pour les cours
INSERT INTO courses (code, name, description, coefficient, created_at, updated_at)
VALUES 
('MATH101', 'Mathématiques', 'Cours de mathématiques de base', 2.0, NOW(), NOW()),
('PHYS101', 'Physique', 'Cours de physique de base', 2.0, NOW(), NOW()),
('INFO101', 'Informatique', 'Cours d''informatique de base', 1.5, NOW(), NOW());