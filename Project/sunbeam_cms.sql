-- Sunbeam Course Management System (MySQL 8 / MariaDB)
CREATE DATABASE IF NOT EXISTS sunbeam_cms;
USE sunbeam_cms;

-- ========== TABLES ==========
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,          -- store a hash, never plain text
  phone VARCHAR(15),
  designation VARCHAR(100),
  role ENUM('ADMIN','COORDINATOR','STAFF') DEFAULT 'STAFF',
  status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE'
);

CREATE TABLE courses (
  course_id INT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(150) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_planned_hours DECIMAL(8,2) NOT NULL,
  status ENUM('UPCOMING','ONGOING','COMPLETED') DEFAULT 'UPCOMING',
  CHECK (end_date >= start_date)
);

CREATE TABLE modules (
  module_id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  module_name VARCHAR(150) NOT NULL,
  description TEXT,
  planned_hours DECIMAL(8,2) NOT NULL,
  status ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  UNIQUE (module_id, course_id),
  FOREIGN KEY (course_id) REFERENCES courses(course_id)
);

CREATE TABLE schedules (
  schedule_id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT NOT NULL,
  module_id INT NOT NULL,
  staff_id INT NOT NULL,
  schedule_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  session_type ENUM('LECTURE','LAB','TRAINING') NOT NULL,
  topic VARCHAR(255),
  status ENUM('SCHEDULED','COMPLETED','CANCELLED') DEFAULT 'SCHEDULED',
  created_by INT NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (end_time > start_time),
  FOREIGN KEY (course_id) REFERENCES courses(course_id),
  -- ensures the module belongs to the chosen course
  FOREIGN KEY (module_id, course_id) REFERENCES modules(module_id, course_id),
  FOREIGN KEY (staff_id) REFERENCES users(user_id),
  FOREIGN KEY (created_by) REFERENCES users(user_id)
);

CREATE TABLE teaching_logs (
  log_id INT AUTO_INCREMENT PRIMARY KEY,
  schedule_id INT NOT NULL UNIQUE,         -- one log per schedule
  staff_id INT NOT NULL,
  topics_covered TEXT NOT NULL,
  actual_start_time TIME NOT NULL,
  actual_end_time TIME NOT NULL,
  hours_completed DECIMAL(5,2) NOT NULL,
  remarks TEXT,
  status ENUM('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  reviewed_by INT,
  rejection_reason TEXT,
  reviewed_at TIMESTAMP NULL,
  submitted_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CHECK (actual_end_time > actual_start_time),
  FOREIGN KEY (schedule_id) REFERENCES schedules(schedule_id),
  FOREIGN KEY (staff_id) REFERENCES users(user_id),
  FOREIGN KEY (reviewed_by) REFERENCES users(user_id)
);

-- ========== STEP 1: ADD STAFF ==========
INSERT INTO users (name,email,password,designation,role) VALUES
 ('Admin User','admin@example.com','<hash>','Coordinator','ADMIN'),
 ('Staff One','staff1@example.com','<hash>','Trainer','STAFF');
SELECT user_id,name,email,phone,designation,status FROM users WHERE role='STAFF';
UPDATE users SET phone='9000000000' WHERE user_id=2;
-- remove staff without losing history
-- UPDATE users SET status='INACTIVE' WHERE user_id=2;

-- ========== STEP 2: ADD COURSES AND MODULES ==========
INSERT INTO courses (course_name,start_date,end_date,total_planned_hours,status)
VALUES ('Java Full Stack',CURDATE(),CURDATE() + INTERVAL 90 DAY,200,'ONGOING');
INSERT INTO modules (course_id,module_name,planned_hours)
VALUES (1,'Core Java',80),(1,'Database',40);

SELECT c.course_name,m.module_name,m.planned_hours
FROM courses c LEFT JOIN modules m ON m.course_id=c.course_id
ORDER BY c.course_name,m.module_id;

-- ========== STEP 3: CREATE SCHEDULE ==========
SET @course=1, @module=1, @staff=2, @admin=1,
    @date=CURDATE(), @start='09:00:00', @end='11:00:00';

-- inserts only if the staff member has no overlapping session
INSERT INTO schedules (course_id,module_id,staff_id,schedule_date,start_time,end_time,session_type,topic,created_by)
SELECT @course,@module,@staff,@date,@start,@end,'LECTURE','OOP basics',@admin FROM DUAL
WHERE NOT EXISTS (
  SELECT 1 FROM schedules
  WHERE staff_id=@staff AND schedule_date=@date AND status<>'CANCELLED'
    AND start_time<@end AND end_time>@start);

-- ========== STAFF DASHBOARD / STEP 5: TODAY'S WORK ==========
SELECT s.schedule_id,c.course_name,m.module_name,s.start_time,s.end_time,
       s.session_type,s.topic,s.status, COALESCE(l.status,'NOT SUBMITTED') AS log_status
FROM schedules s
JOIN courses c ON c.course_id=s.course_id
JOIN modules m ON m.module_id=s.module_id
LEFT JOIN teaching_logs l ON l.schedule_id=s.schedule_id
WHERE s.staff_id=@staff AND s.schedule_date=CURDATE() AND s.status<>'CANCELLED'
ORDER BY s.start_time;

-- ========== STEP 6: DAILY LOG CRUD ==========
SET @schedule=1, @in='09:00:00', @out='11:00:00';

-- create (only for the staff member's own session)
INSERT INTO teaching_logs (schedule_id,staff_id,topics_covered,actual_start_time,actual_end_time,hours_completed,remarks)
SELECT schedule_id,staff_id,'Classes and objects',@in,@out,
       ROUND(TIME_TO_SEC(TIMEDIFF(@out,@in))/3600,2),'Completed as planned'
FROM schedules
WHERE schedule_id=@schedule AND staff_id=@staff AND status<>'CANCELLED';

-- read
SELECT * FROM teaching_logs WHERE staff_id=@staff ORDER BY submitted_at DESC;

-- update / resubmit (approved logs stay locked)
UPDATE teaching_logs
SET topics_covered='Classes, objects, constructors', status='PENDING',
    reviewed_by=NULL, reviewed_at=NULL, rejection_reason=NULL
WHERE schedule_id=@schedule AND staff_id=@staff AND status<>'APPROVED';

-- delete (pending only); example, run when needed
-- DELETE FROM teaching_logs WHERE log_id=1 AND staff_id=2 AND status='PENDING';

-- ========== STEP 7: APPROVE / REJECT ==========
SELECT l.log_id,u.name,s.schedule_date,l.topics_covered,l.hours_completed
FROM teaching_logs l
JOIN users u ON u.user_id=l.staff_id
JOIN schedules s ON s.schedule_id=l.schedule_id
WHERE l.status='PENDING' ORDER BY l.submitted_at;

-- approve, and mark the session completed
START TRANSACTION;
UPDATE teaching_logs SET status='APPROVED', reviewed_by=@admin, reviewed_at=NOW(), rejection_reason=NULL
WHERE log_id=1 AND status='PENDING';
UPDATE schedules s JOIN teaching_logs l ON l.schedule_id=s.schedule_id
SET s.status='COMPLETED' WHERE l.log_id=1 AND l.status='APPROVED';
COMMIT;

-- reject (use instead of approve)
-- UPDATE teaching_logs SET status='REJECTED', reviewed_by=1, reviewed_at=NOW(),
--   rejection_reason='Topics incomplete' WHERE log_id=1 AND status='PENDING';

-- ========== STEP 8: REPORTS ==========
SET @from=CURDATE() - INTERVAL 30 DAY, @to=CURDATE();

-- staff workload
SELECT u.user_id,u.name,
       COUNT(s.schedule_id) AS sessions,
       COALESCE(SUM(TIME_TO_SEC(TIMEDIFF(s.end_time,s.start_time)))/3600,0) AS scheduled_hours,
       COALESCE(SUM(CASE WHEN l.status='APPROVED' THEN l.hours_completed END),0) AS approved_hours
FROM users u
LEFT JOIN schedules s ON s.staff_id=u.user_id AND s.status<>'CANCELLED'
     AND s.schedule_date BETWEEN @from AND @to
LEFT JOIN teaching_logs l ON l.schedule_id=s.schedule_id
WHERE u.role='STAFF'
GROUP BY u.user_id,u.name;

-- module tracking
SELECT c.course_name,m.module_name,m.planned_hours,
       COALESCE(SUM(l.hours_completed),0) AS completed_hours,
       GREATEST(m.planned_hours-COALESCE(SUM(l.hours_completed),0),0) AS remaining_hours
FROM modules m
JOIN courses c ON c.course_id=m.course_id
LEFT JOIN schedules s ON s.module_id=m.module_id
LEFT JOIN teaching_logs l ON l.schedule_id=s.schedule_id AND l.status='APPROVED'
GROUP BY c.course_name,m.module_id,m.module_name,m.planned_hours;

-- course completion percentage
SELECT c.course_id,c.course_name,c.total_planned_hours,
       COALESCE(SUM(l.hours_completed),0) AS completed_hours,
       ROUND(COALESCE(SUM(l.hours_completed),0)*100/NULLIF(c.total_planned_hours,0),2) AS completion_pct
FROM courses c
LEFT JOIN schedules s ON s.course_id=c.course_id
LEFT JOIN teaching_logs l ON l.schedule_id=s.schedule_id AND l.status='APPROVED'
GROUP BY c.course_id,c.course_name,c.total_planned_hours;

-- pending logs: not submitted, rejected, or awaiting review
SELECT u.name,s.schedule_id,s.schedule_date,s.topic,
       COALESCE(l.status,'NOT SUBMITTED') AS log_status
FROM schedules s
JOIN users u ON u.user_id=s.staff_id
LEFT JOIN teaching_logs l ON l.schedule_id=s.schedule_id
WHERE s.status<>'CANCELLED' AND s.schedule_date<=CURDATE()
  AND (l.log_id IS NULL OR l.status<>'APPROVED')
ORDER BY s.schedule_date;
