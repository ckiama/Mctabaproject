-- ============================================================
-- Week 6, Day 1 Assignment: SQL Fundamentals
-- ============================================================

-- ============================================================
-- TASK 1: 10 SQL Queries
-- ============================================================

-- Query 1: Select all students from Nairobi
SELECT id, name, email, age, town
FROM students
WHERE town = 'Nairobi';

-- Query 2: Select all courses with more than 3 credits, ordered by name alphabetically
SELECT id, name, code, credits
FROM courses
WHERE credits > 3
ORDER BY name ASC;

-- Query 3: Select student names and their enrolled course names using JOIN
SELECT s.name AS student_name, c.name AS course_name
FROM enrollments e
INNER JOIN students s ON e.student_id = s.id
INNER JOIN courses c ON e.course_id = c.id
ORDER BY s.id, e.id;

-- Query 4: Count how many students are enrolled in each course, ordered by count descending
SELECT c.name AS course_name, COUNT(e.student_id) AS student_count
FROM courses c
LEFT JOIN enrollments e ON c.id = e.course_id
GROUP BY c.id, c.name
ORDER BY student_count DESC, c.name ASC;

-- Query 5: Find all students older than 22, sorted by age descending
SELECT name, age, town
FROM students
WHERE age > 22
ORDER BY age DESC;

-- Query 6: Find the average grade across all enrollments
SELECT AVG(grade) AS avg_grade
FROM enrollments;

-- Query 7: Find the highest and lowest grade in the enrollments table
SELECT MAX(grade) AS highest_grade, MIN(grade) AS lowest_grade
FROM enrollments;

-- Query 8: Select students whose names start with a vowel (A, E, I, O, U)
SELECT name
FROM students
WHERE name ~* '^[AEIOU]';

-- Query 9: Find all courses in the Computer Science department
SELECT c.name AS course_name, t.name AS teacher_name
FROM courses c
INNER JOIN teachers t ON c.teacher_id = t.id
WHERE t.department = 'Computer Science'
ORDER BY t.id, c.name;

-- Query 10: Count how many students are from each town, only showing towns with more than 1 student
SELECT town, COUNT(*) AS student_count
FROM students
GROUP BY town
HAVING COUNT(*) > 1
ORDER BY student_count DESC;


-- ============================================================
-- TASK 2: Business Questions
-- ============================================================

-- Question 1: Teacher with the most unique students across all their courses
SELECT t.name AS teacher_name, COUNT(DISTINCT e.student_id) AS total_students
FROM teachers t
INNER JOIN courses c ON t.id = c.teacher_id
INNER JOIN enrollments e ON c.id = e.course_id
GROUP BY t.id, t.name
ORDER BY total_students DESC
LIMIT 1;

-- Question 2: Average grade per course, sorted by average grade descending
SELECT c.name AS course_name, ROUND(AVG(e.grade), 2) AS avg_grade
FROM courses c
INNER JOIN enrollments e ON c.id = e.course_id
GROUP BY c.id, c.name
ORDER BY avg_grade DESC;

-- Question 3: Students enrolled in more than 3 courses
SELECT s.name AS student_name, COUNT(e.course_id) AS course_count
FROM students s
INNER JOIN enrollments e ON s.id = e.student_id
GROUP BY s.id, s.name
HAVING COUNT(e.course_id) > 3
ORDER BY course_count DESC;


-- ============================================================
-- TASK 3: Data Modifications
-- ============================================================

-- 3a: INSERT 5 new students
INSERT INTO students (name, email, age, town) VALUES
('Njeri Maina', 'njeri@student.ac.ke', 20, 'Nyeri'),
('Kamau Githuku', 'kamau.g@student.ac.ke', 22, 'Kiambu'),
('Atieno Owino', 'atieno@student.ac.ke', 21, 'Homa Bay'),
('Baraka Mwiti', 'baraka@student.ac.ke', 23, 'Meru'),
('Zawadi Chebet', 'zawadi@student.ac.ke', 19, 'Kericho');

-- Verify 3a
SELECT name, email, town
FROM students
WHERE id > 10
ORDER BY id;

-- 3b: UPDATE grades for course_id 1 (+5 points, capped at 100)
UPDATE enrollments
SET grade = LEAST(grade + 5, 100)
WHERE course_id = 1;

-- Verify 3b
SELECT s.name, e.grade
FROM enrollments e
JOIN students s ON e.student_id = s.id
WHERE e.course_id = 1
ORDER BY s.name;

-- 3c: DELETE all students who have no enrollments
DELETE FROM students
WHERE id NOT IN (SELECT DISTINCT student_id FROM enrollments);

-- Verify 3c
SELECT COUNT(*) AS remaining_students
FROM students;


-- ============================================================
-- BONUS CHALLENGE: Subquery for Above-Average Students
-- ============================================================

SELECT s.name AS student_name, ROUND(AVG(e.grade), 2) AS student_avg
FROM students s
INNER JOIN enrollments e ON s.id = e.student_id
GROUP BY s.id, s.name
HAVING AVG(e.grade) > (SELECT AVG(grade) FROM enrollments)
ORDER BY student_avg DESC;
