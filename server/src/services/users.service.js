import { pool } from "../db/pool.js";

export const getUserByEmail = async (email) => {
    const result = await pool.query('SELECT * FROM users where email = $1', [email]);
    return result.rows[0] || null
}

export const createUserByEmailId = async ({ name, email, passwordHash }) => {
    const result = await pool.query(
        `INSERT INTO users(name, email, password_hash) 
        VALUES ($1, $2, $3) 
        RETURNING id, name, created_at`, [name, email, passwordHash]);
    return result.rows[0];
}

