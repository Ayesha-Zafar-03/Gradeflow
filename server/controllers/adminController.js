const db = require('../db/db')

const getAdminStats = async (req, res) => {
  try {
    const usersRes = await db.query(`SELECT COUNT(*) FROM users`)
    const sessionsRes = await db.query(`SELECT COUNT(*) FROM sessions`)
    const submissionsRes = await db.query(`SELECT COUNT(*) FROM submissions`)
    const gradedRes = await db.query(
      `SELECT COUNT(*) FROM submissions WHERE status IN ('completed', 'review_required')`
    )
    const avgRes = await db.query(
      `SELECT AVG(COALESCE(final_score, ai_score)) as avg FROM submissions WHERE ai_score IS NOT NULL`
    )
    const flaggedRes = await db.query(
      `SELECT COUNT(*) FROM submissions WHERE flag_status IS NOT NULL`
    )
    res.json({
      data: {
        totalUsers: parseInt(usersRes.rows[0].count),
        totalSessions: parseInt(sessionsRes.rows[0].count),
        totalSubmissions: parseInt(submissionsRes.rows[0].count),
        graded: parseInt(gradedRes.rows[0].count),
        avgScore: Math.round(parseFloat(avgRes.rows[0].avg) || 0),
        flagged: parseInt(flaggedRes.rows[0].count)
      }
    })
  } catch (err) {
    console.error('Admin stats error:', err.message)
    res.status(500).json({ error: 'Failed to fetch admin stats.' })
  }
}

const getUsers = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id, u.full_name, u.email, u.plan, u.is_email_verified,
              u.created_at, COUNT(s.id) as session_count
       FROM users u
       LEFT JOIN workspaces w ON w.owner_user_id = u.id
       LEFT JOIN sessions s ON s.workspace_id = w.id
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    res.json({ data: result.rows })
  } catch (err) {
    console.error('Get users error:', err.message)
    res.status(500).json({ error: 'Failed to fetch users.' })
  }
}

const getAllSessions = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT s.*, u.full_name as teacher_name, u.email as teacher_email,
              COUNT(sub.id) as submission_count
       FROM sessions s
       JOIN workspaces w ON s.workspace_id = w.id
       JOIN users u ON w.owner_user_id = u.id
       LEFT JOIN submissions sub ON sub.session_id = s.id
       GROUP BY s.id, u.full_name, u.email
       ORDER BY s.created_at DESC
       LIMIT 50`
    )
    res.json({ data: result.rows })
  } catch (err) {
    console.error('Get all sessions error:', err.message)
    res.status(500).json({ error: 'Failed to fetch sessions.' })
  }
}

const deleteUser = async (req, res) => {
  try {
    await db.query(`DELETE FROM users WHERE id = $1`, [req.params.id])
    res.json({ message: 'User deleted.' })
  } catch (err) {
    console.error('Delete user error:', err.message)
    res.status(500).json({ error: 'Failed to delete user.' })
  }
}

const updateUserPlan = async (req, res) => {
  const { plan } = req.body
  try {
    const result = await db.query(
      `UPDATE users SET plan = $1 WHERE id = $2 RETURNING *`,
      [plan, req.params.id]
    )
    res.json({ data: result.rows[0] })
  } catch (err) {
    console.error('Update plan error:', err.message)
    res.status(500).json({ error: 'Failed to update plan.' })
  }
}

module.exports = {
  getAdminStats,
  getUsers,
  getAllSessions,
  deleteUser,
  updateUserPlan
}