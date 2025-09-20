import { type NextRequest, NextResponse } from "next/server"
import { QuizModel } from "@/lib/models/quiz"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    // Get current user (optional for categories)
    const user = await AuthService.getCurrentUser()

    const categories = await QuizModel.getCategories()

    return NextResponse.json({
      success: true,
      categories,
    })
  } catch (error) {
    console.error("Error fetching quiz categories:", error)
    return NextResponse.json({ error: "Failed to fetch quiz categories" }, { status: 500 })
  }
}
