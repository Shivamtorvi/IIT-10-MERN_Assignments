const db = require('../Users Management/db');

async function getAllCourses() {
    const [rows] = await db.execute(
        "SELECT * FROM courses"
    );
    return rows;
}

async function getCourseById(courseId) {
    const [rows] = await db.execute(
        "SELECT * FROM courses WHERE course_id = ?",
        [courseId]
    );
    return rows[0] || null;
}

async function createCourse(courseName, description, startDate, endDate, totalPlannedHours) {
    const [result] = await db.execute(
        "INSERT INTO courses (course_name, description, start_date, end_date, total_planned_hours) VALUES (?, ?, ?, ?, ?)",
        [courseName, description, startDate, endDate, totalPlannedHours]
    );
    return result.insertId;
}

async function updateCourse(courseId, courseName, description, startDate, endDate, totalPlannedHours) {
    const [result] = await db.execute(
        "UPDATE courses SET course_name = ?, description = ?, start_date = ?, end_date = ?, total_planned_hours = ? WHERE course_id = ?",
        [courseName, description, startDate, endDate, totalPlannedHours, courseId]
    );
    return result.affectedRows;
}

async function updateCourseStatus(courseId, status) {
    const [result] = await db.execute(
        "UPDATE courses SET status = ? WHERE course_id = ?",
        [status, courseId]
    );
    return result.affectedRows;
}

async function deleteCourse(courseId) {
    const [result] = await db.execute(
        "DELETE FROM courses WHERE course_id = ?",
        [courseId]
    );
    return result.affectedRows;
}

async function getCoursesByStatus(status) {
    const [rows] = await db.execute(
        "SELECT * FROM courses WHERE status = ?",
        [status]
    );
    return rows;
}

async function main() {
    try {
        const courses = await getAllCourses();
        console.log("\n========== ALL COURSES ==========");
        console.log(courses);

        if (courses.length > 0) {
            const first = courses[0];

            console.log(await getCourseById(first.course_id));

            console.log(await getCoursesByStatus(first.status));
        }
        const id = await createCourse("Test Course", "Temporary course", "2027-01-05", "2027-02-05", 40);
        console.log("New course ID:", id);
        console.log("Updated:", await updateCourse(3, "Test Course 2", "Updated", "2027-01-10", "2027-02-10", 50));
        console.log("Status changed:", await updateCourseStatus(2, "ONGOING"));
        console.log(await getCoursesByStatus("ONGOING"));
        console.log("Deleted:", await deleteCourse(3));
    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        await db.end();
    }
}

if (require.main === module) {
    main();
}

module.exports = {
    getAllCourses,
    getCourseById,
    createCourse,
    updateCourse,
    updateCourseStatus,
    deleteCourse,
    getCoursesByStatus
};
