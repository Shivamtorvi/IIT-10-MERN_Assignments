const db = require('../Users Management/db');

async function getAllModules() {
    const [rows] = await db.execute(
        "SELECT * FROM modules"
    );
    return rows;
}

async function getModuleById(moduleId) {
    const [rows] = await db.execute(
        "SELECT * FROM modules WHERE module_id = ?",
        [moduleId]
    );
    return rows[0] || null;
}

async function getModulesByCourse(courseId) {
    const [rows] = await db.execute(
        "SELECT * FROM modules WHERE course_id = ?",
        [courseId]
    );
    return rows;
}

async function createModule(courseId, moduleName, description, plannedHours) {
    const [result] = await db.execute(
        "INSERT INTO modules (course_id, module_name, description, planned_hours) VALUES (?, ?, ?, ?)",
        [courseId, moduleName, description, plannedHours]
    );
    return result.insertId;
}

async function updateModule(moduleId, moduleName, description, plannedHours) {
    const [result] = await db.execute(
        "UPDATE modules SET module_name = ?, description = ?, planned_hours = ? WHERE module_id = ?",
        [moduleName, description, plannedHours, moduleId]
    );
    return result.affectedRows;
}

async function updateModuleStatus(moduleId, status) {
    const [result] = await db.execute(
        "UPDATE modules SET status = ? WHERE module_id = ?",
        [status, moduleId]
    );
    return result.affectedRows;
}

async function deleteModule(moduleId) {
    const [result] = await db.execute(
        "DELETE FROM modules WHERE module_id = ?",
        [moduleId]
    );
    return result.affectedRows;
}

async function main() {
    try {
        const modules = await getAllModules();
        console.log("\n== ALL MODULES ===");
        console.log(modules);

        if (modules.length > 0) {
            const first = modules[0];

            console.log("\n=== MODULE BY ID ==");
            console.log(await getModuleById(first.module_id));

            console.log("\n=== MODULES BY COURSE ===");
            console.log(await getModulesByCourse(first.course_id));

            const id = await createModule(1, "Test Module", "Temporary module", 10);
            console.log("New module ID:", id);
            console.log("Updated:", await updateModule(id, "Test Module 2", "Updated", 12));
            console.log("Status changed:", await updateModuleStatus(id, "ACTIVE"));
            console.log(await getModuleById(id));
            console.log("Deleted:", await deleteModule(id));
        }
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
    getAllModules,
    getModuleById,
    getModulesByCourse,
    createModule,
    updateModule,
    updateModuleStatus,
    deleteModule
};
