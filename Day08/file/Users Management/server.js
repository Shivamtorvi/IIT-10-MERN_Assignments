const db = require('./db');

async function getAllUsers() {
    const [rows] = await db.execute(
        "SELECT * FROM users"
    );
    return rows;
}

async function getUserById(userId) {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE user_id = ?",
        [userId]
    );
    return rows[0] || null;
}

async function getUserByEmail(email) {
    const [rows] = await db.execute(
        "SELECT * FROM users WHERE email = ?",
        [email]
    );
    return rows[0] || null;
}

async function createUser(name, email, password, phone, designation, role) {
    const [result] = await db.execute(
        "INSERT INTO users (name, email, password, phone, designation, role) VALUES (?, ?, ?, ?, ?, ?)",
        [name, email, password, phone, designation, role]
    );
    return result.insertId;
}

async function updateUser(userId, name, phone, designation) {
    const [result] = await db.execute(
        "UPDATE users SET name = ?, phone = ?, designation = ? WHERE user_id = ?",
        [name, phone, designation, userId]
    );
    return result.affectedRows;
}

async function updateUserStatus(userId, status) {
    const [result] = await db.execute(
        "UPDATE users SET status = ? WHERE user_id = ?",
        [status, userId]
    );
    return result.affectedRows;
}

async function deleteUser(userId) {
    const [result] = await db.execute(
        "DELETE FROM users WHERE user_id = ?",
        [userId]
    );
    return result.affectedRows;
}

async function main() {
    try {
        const users = await getAllUsers();
        console.log(users);

        if (users.length > 0) {
            const first = users[0];

            // console.log(await getUserById(first.user_id));

            // console.log(await getUserByEmail(first.email));

            const newId = await createUser(
                "shivam",
                "shivam@gmail.com",
                "12345",
                "1234567890",
                "Trainer",
                "STAFF"
            );
            console.log("New user ID:", newId);

             // 5. updateUser
            console.log("Updated rows:",await updateUser(3, "Shivam", "9000000004", "Senior Trainer"));
            console.log(await getUserById(3));

            // 6. updateUserStatus
            console.log("Status rows:", await updateUserStatus(3, "INACTIVE"));
            console.log(await getUserById(3));

            // 7. deleteUser
            console.log("Deleted rows:", await deleteUser(3));
            console.log(await getUserById(3)); // null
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
    getAllUsers,
    getUserById,
    getUserByEmail,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser
};
