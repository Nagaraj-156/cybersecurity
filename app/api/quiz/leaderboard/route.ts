import { type NextRequest, NextResponse } from "next/server"
import { query } from "@/lib/database"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get("category_id")
    const timeframe = searchParams.get("timeframe") || "all" // all, week, month

    let timeCondition = ""
    if (timeframe === "week") {
      timeCondition = "AND qa.completed_at >= NOW() - INTERVAL '7 days'"
    } else if (timeframe === "month") {
      timeCondition = "AND qa.completed_at >= NOW() - INTERVAL '30 days'"
    }

    let categoryCondition = ""
    if (categoryId) {
      categoryCondition = "AND qa.category_id = $1"
    }

    const leaderboardQuery = `
      SELECT 
        u.name,
        u.id as user_id,
        COUNT(qa.id) as total_attempts,
        AVG(qa.score::float / qa.total_questions * 100) as average_score,
        MAX(qa.score::float / qa.total_questions * 100) as best_score,
        SUM(qa.score) as total_score
      FROM users u
      JOIN quiz_attempts qa ON u.id = qa.user_id
      WHERE 1=1 ${timeCondition} ${categoryCondition}
      GROUP BY u.id, u.name
      HAVING COUNT(qa.id) >= 1
      ORDER BY average_score DESC, total_attempts DESC
      LIMIT 50
    `

    const params = categoryId ? [Number.parseInt(categoryId)] : []
    const result = await query(leaderboardQuery, params)

    // Get current user's rank if authenticated
    const user = await AuthService.getCurrentUser()
    let userRank = null

    if (user) {
      const userRankQuery = `
        WITH ranked_users AS (
          SELECT 
            u.id,
            AVG(qa.score::float / qa.total_questions * 100) as average_score,
            ROW_NUMBER() OVER (ORDER BY AVG(qa.score::float / qa.total_questions * 100) DESC, COUNT(qa.id) DESC) as rank
          FROM users u
          JOIN quiz_attempts qa ON u.id = qa.user_id
          WHERE 1=1 ${timeCondition} ${categoryCondition}
          GROUP BY u.id
          HAVING COUNT(qa.id) >= 1
        )
        SELECT rank FROM ranked_users WHERE id = $${params.length + 1}
      `

      const userRankResult = await query(userRankQuery, [...params, user.id])
      userRank = userRankResult.rows[0]?.rank || null
    }

    return NextResponse.json({
      success: true,
      leaderboard: result.rows.map((row, index) => ({
        rank: index + 1,
        name: row.name,
        user_id: row.user_id,
        total_attempts: Number.parseInt(row.total_attempts),
        average_score: Math.round(Number.parseFloat(row.average_score) * 100) / 100,
        best_score: Math.round(Number.parseFloat(row.best_score) * 100) / 100,
        total_score: Number.parseInt(row.total_score),
      })),
      user_rank: userRank ? Number.parseInt(userRank) : null,
    })
  } catch (error) {
    console.error("Error fetching leaderboard:", error)
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 })
  }
}
