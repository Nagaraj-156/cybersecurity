import { type NextRequest, NextResponse } from "next/server"
import { AnalyticsModel } from "@/lib/models/analytics"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const days = Number.parseInt(searchParams.get("days") || "30")

    const [progress, learningHistory] = await Promise.all([
      AnalyticsModel.getUserProgress(user.id),
      AnalyticsModel.getUserLearningHistory(user.id, days),
    ])

    return NextResponse.json({
      success: true,
      progress,
      learning_history: learningHistory,
    })
  } catch (error) {
    console.error("Error fetching user analytics:", error)
    return NextResponse.json({ error: "Failed to fetch user analytics" }, { status: 500 })
  }
}
