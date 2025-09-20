import { type NextRequest, NextResponse } from "next/server"
import { QuizModel } from "@/lib/models/quiz"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const attempts = await QuizModel.getUserAttempts(user.id)

    // Apply pagination
    const paginatedAttempts = attempts.slice(offset, offset + limit)

    return NextResponse.json({
      success: true,
      attempts: paginatedAttempts,
      total: attempts.length,
      has_more: offset + limit < attempts.length,
    })
  } catch (error) {
    console.error("Error fetching quiz attempts:", error)
    return NextResponse.json({ error: "Failed to fetch quiz attempts" }, { status: 500 })
  }
}
