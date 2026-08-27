import { pool } from '../db/pool.js';

// ── Save application ──
export async function saveApplication(userId, data) {
  const {
    company, role, jdText,
    matchScore, matchedSkills,
    missingSkills, skillsToImprove,
    recommendations, assessment,
  } = data;

  const result = await pool.query(
    `INSERT INTO applications
       (user_id, company, role, jd_text, status,
        match_score, matched_skills, missing_skills,
        updated_at)
     VALUES ($1,$2,$3,$4,'saved',$5,$6,$7,NOW())
     RETURNING *`,
    [
      userId, company, role, jdText,
      matchScore,
      JSON.stringify(matchedSkills   || []),
      JSON.stringify(missingSkills   || []),
    ]
  );
  return result.rows[0];
}

// ── List applications ──
export async function listApplications(userId, status = null) {
  const query = status
    ? `SELECT * FROM applications
       WHERE user_id = $1 AND status = $2
       ORDER BY applied_at DESC`
    : `SELECT * FROM applications
       WHERE user_id = $1
       ORDER BY applied_at DESC`;

  const params = status ? [userId, status] : [userId];
  const result = await pool.query(query, params);
  return result.rows;
}

// ── Update status ──
export async function updateApplicationStatus(userId, applicationId, status) {
  const result = await pool.query(
    `UPDATE applications
     SET status = $1, updated_at = NOW()
     WHERE id = $2 AND user_id = $3
     RETURNING *`,
    [status, applicationId, userId]
  );
  return result.rows[0] || null;
}
