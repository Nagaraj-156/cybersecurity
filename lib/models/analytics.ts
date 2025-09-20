import { query } from "../database"

export interface UserProgress {
  user_id: number
  total_quizzes_completed: number
  total_score: number
  average_score: number
  streak_days: number
  last_activity: Date
  created_at: Date
  updated_at: Date
}

export interface AnalyticsData {
  user_stats: {
    total_users: number
    active_users_today: number
    active_users_week: number
    new_users_week: number
  }
  quiz_stats: {
    total_attempts: number
    average_score: number
    completion_rate: number
    popular_categories: Array<{ category: string; attempts: number }>
  }
  incident_stats: {
    total_reports: number
    pending_reports: number
    resolved_reports: number
    by_type: Record<string, number>
  }
  learning_trends: Array<{
    date: string
    quiz_attempts: number
    average_score: number
    new_users: number
  }>
}

export class AnalyticsModel {
  static async getUserProgress(userId: number): Promise<UserProgress | null> {
    const result = await query("SELECT * FROM user_progress WHERE user_id = $1", [userId])

    return result.rows[0] || null
  }

  static async updateUserProgress(userId: number, quizScore: number, totalQuestions: number): Promise<void> {
    const scorePercentage = (quizScore / totalQuestions) * 100

    await query(
      `
      INSERT INTO user_progress (user_id, total_quizzes_completed, total_score, average_score, last_activity)
      VALUES ($1, 1, $2, $3, CURRENT_TIMESTAMP)
      ON CONFLICT (user_id) 
      DO UPDATE SET 
        total_quizzes_completed = user_progress.total_quizzes_completed + 1,
        total_score = user_progress.total_score + $2,
        average_score = (user_progress.total_score + $2) / (user_progress.total_quizzes_completed + 1),
        last_activity = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    `,
      [userId, scorePercentage, scorePercentage],
    )
  }

  static async getUserLearningHistory(
    userId: number,
    days = 30,
  ): Promise<
    Array<{
      date: string
      quiz_attempts: number
      average_score: number
    }>
  > {
    const result = await query(
      `
      SELECT 
        DATE(qa.completed_at) as date,
        COUNT(qa.id) as quiz_attempts,
        AVG(qa.score::float / qa.total_questions * 100) as average_score
      FROM quiz_attempts qa
      WHERE qa.user_id = $1 
        AND qa.completed_at >= NOW() - INTERVAL '${days} days'
      GROUP BY DATE(qa.completed_at)
      ORDER BY date DESC
    `,
      [userId],
    )

    return result.rows.map((row) => ({
      date: row.date,
      quiz_attempts: Number.parseInt(row.quiz_attempts),
      average_score: Number.parseFloat(row.average_score) || 0,
    }))
  }

  static async getSystemAnalytics(): Promise<AnalyticsData> {
    const [userStats, quizStats, incidentStats, popularCategories, learningTrends] = await Promise.all([
      this.getUserStats(),
      this.getQuizStats(),
      this.getIncidentStats(),
      this.getPopularCategories(),
      this.getLearningTrends(),
    ])

    return {
      user_stats: userStats,
      quiz_stats: {
        ...quizStats,
        popular_categories: popularCategories,
      },
      incident_stats: incidentStats,
      learning_trends: learningTrends,
    }
  }

  private static async getUserStats() {
    const [totalUsers, activeToday, activeWeek, newWeek] = await Promise.all([
      query("SELECT COUNT(*) as count FROM users"),
      query(`SELECT COUNT(DISTINCT user_id) as count FROM user_progress 
             WHERE last_activity >= CURRENT_DATE`),
      query(`SELECT COUNT(DISTINCT user_id) as count FROM user_progress 
             WHERE last_activity >= NOW() - INTERVAL '7 days'`),
      query(`SELECT COUNT(*) as count FROM users 
             WHERE created_at >= NOW() - INTERVAL '7 days'`),
    ])

    return {
      total_users: Number.parseInt(totalUsers.rows[0].count),
      active_users_today: Number.parseInt(activeToday.rows[0].count),
      active_users_week: Number.parseInt(activeWeek.rows[0].count),
      new_users_week: Number.parseInt(newWeek.rows[0].count),
    }
  }

  private static async getQuizStats() {
    const [totalAttempts, avgScore, completionRate] = await Promise.all([
      query("SELECT COUNT(*) as count FROM quiz_attempts"),
      query("SELECT AVG(score::float / total_questions * 100) as avg FROM quiz_attempts"),
      query(`SELECT 
               COUNT(CASE WHEN score::float / total_questions >= 0.6 THEN 1 END)::float / COUNT(*) * 100 as rate
             FROM quiz_attempts`),
    ])

    return {
      total_attempts: Number.parseInt(totalAttempts.rows[0].count),
      average_score: Number.parseFloat(avgScore.rows[0].avg) || 0,
      completion_rate: Number.parseFloat(completionRate.rows[0].rate) || 0,
    }
  }

  private static async getIncidentStats() {
    const [total, pending, resolved, byType] = await Promise.all([
      query("SELECT COUNT(*) as count FROM incident_reports"),
      query("SELECT COUNT(*) as count FROM incident_reports WHERE status = 'pending'"),
      query("SELECT COUNT(*) as count FROM incident_reports WHERE status = 'resolved'"),
      query("SELECT incident_type, COUNT(*) as count FROM incident_reports GROUP BY incident_type"),
    ])

    return {
      total_reports: Number.parseInt(total.rows[0].count),
      pending_reports: Number.parseInt(pending.rows[0].count),
      resolved_reports: Number.parseInt(resolved.rows[0].count),
      by_type: Object.fromEntries(byType.rows.map((row) => [row.incident_type, Number.parseInt(row.count)])),
    }
  }

  private static async getPopularCategories() {
    const result = await query(`
      SELECT qc.name as category, COUNT(qa.id) as attempts
      FROM quiz_attempts qa
      JOIN quiz_categories qc ON qa.category_id = qc.id
      GROUP BY qc.name
      ORDER BY attempts DESC
      LIMIT 5
    `)

    return result.rows.map((row) => ({
      category: row.category,
      attempts: Number.parseInt(row.attempts),
    }))
  }

  private static async getLearningTrends(days = 14) {
    const result = await query(`
      SELECT 
        DATE(date_series) as date,
        COALESCE(quiz_data.quiz_attempts, 0) as quiz_attempts,
        COALESCE(quiz_data.average_score, 0) as average_score,
        COALESCE(user_data.new_users, 0) as new_users
      FROM generate_series(
        NOW() - INTERVAL '${days} days',
        NOW(),
        INTERVAL '1 day'
      ) AS date_series
      LEFT JOIN (
        SELECT 
          DATE(qa.completed_at) as date,
          COUNT(qa.id) as quiz_attempts,
          AVG(qa.score::float / qa.total_questions * 100) as average_score
        FROM quiz_attempts qa
        WHERE qa.completed_at >= NOW() - INTERVAL '${days} days'
        GROUP BY DATE(qa.completed_at)
      ) quiz_data ON DATE(date_series) = quiz_data.date
      LEFT JOIN (
        SELECT 
          DATE(u.created_at) as date,
          COUNT(u.id) as new_users
        FROM users u
        WHERE u.created_at >= NOW() - INTERVAL '${days} days'
        GROUP BY DATE(u.created_at)
      ) user_data ON DATE(date_series) = user_data.date
      ORDER BY date
    `)

    return result.rows.map((row) => ({
      date: row.date,
      quiz_attempts: Number.parseInt(row.quiz_attempts),
      average_score: Number.parseFloat(row.average_score) || 0,
      new_users: Number.parseInt(row.new_users),
    }))
  }

  static async logPasswordCheck(
    userId: number | null,
    passwordData: {
      strength_score: number
      has_uppercase: boolean
      has_lowercase: boolean
      has_numbers: boolean
      has_symbols: boolean
      length: number
    },
  ): Promise<void> {
    await query(
      `
      INSERT INTO password_checks (user_id, strength_score, has_uppercase, has_lowercase, has_numbers, has_symbols, length)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
    `,
      [
        userId,
        passwordData.strength_score,
        passwordData.has_uppercase,
        passwordData.has_lowercase,
        passwordData.has_numbers,
        passwordData.has_symbols,
        passwordData.length,
      ],
    )
  }

  static async getPasswordAnalytics(): Promise<{
    total_checks: number
    average_strength: number
    common_weaknesses: Array<{ weakness: string; percentage: number }>
  }> {
    const [totalChecks, avgStrength, weaknesses] = await Promise.all([
      query("SELECT COUNT(*) as count FROM password_checks"),
      query("SELECT AVG(strength_score) as avg FROM password_checks"),
      query(`
        SELECT 
          'No uppercase' as weakness,
          (COUNT(CASE WHEN has_uppercase = false THEN 1 END)::float / COUNT(*) * 100) as percentage
        FROM password_checks
        UNION ALL
        SELECT 
          'No lowercase' as weakness,
          (COUNT(CASE WHEN has_lowercase = false THEN 1 END)::float / COUNT(*) * 100) as percentage
        FROM password_checks
        UNION ALL
        SELECT 
          'No numbers' as weakness,
          (COUNT(CASE WHEN has_numbers = false THEN 1 END)::float / COUNT(*) * 100) as percentage
        FROM password_checks
        UNION ALL
        SELECT 
          'No symbols' as weakness,
          (COUNT(CASE WHEN has_symbols = false THEN 1 END)::float / COUNT(*) * 100) as percentage
        FROM password_checks
        UNION ALL
        SELECT 
          'Too short' as weakness,
          (COUNT(CASE WHEN length < 8 THEN 1 END)::float / COUNT(*) * 100) as percentage
        FROM password_checks
      `),
    ])

    return {
      total_checks: Number.parseInt(totalChecks.rows[0].count),
      average_strength: Number.parseFloat(avgStrength.rows[0].avg) || 0,
      common_weaknesses: weaknesses.rows
        .map((row) => ({
          weakness: row.weakness,
          percentage: Number.parseFloat(row.percentage),
        }))
        .filter((item) => item.percentage > 0)
        .sort((a, b) => b.percentage - a.percentage),
    }
  }
}
