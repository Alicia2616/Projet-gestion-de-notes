-- Supprimer l'ancienne table user_courses
DROP TABLE IF EXISTS user_courses;

-- Créer la table course_students
CREATE TABLE course_students (
    course_id BIGINT NOT NULL,
    student_id BIGINT NOT NULL,
    PRIMARY KEY (course_id, student_id),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Créer la table course_teachers
CREATE TABLE course_teachers (
    course_id BIGINT NOT NULL,
    teacher_id BIGINT NOT NULL,
    PRIMARY KEY (course_id, teacher_id),
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Migrer les données existantes
-- Pour chaque cours, on considère que l'enseignant est l'utilisateur qui a le rôle TEACHER
INSERT INTO course_teachers (course_id, teacher_id)
SELECT DISTINCT c.id, u.id
FROM courses c
CROSS JOIN users u
WHERE u.role = 'TEACHER';

-- Pour chaque cours, on considère que les étudiants sont les utilisateurs qui ont le rôle STUDENT
INSERT INTO course_students (course_id, student_id)
SELECT DISTINCT c.id, u.id
FROM courses c
CROSS JOIN users u
WHERE u.role = 'STUDENT'; 