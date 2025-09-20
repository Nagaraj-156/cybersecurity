import { type NextRequest, NextResponse } from "next/server"
import { QuizModel } from "@/lib/models/quiz"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { categoryId: string } }) {
  try {
    const categoryId = Number.parseInt(params.categoryId)

    if (isNaN(categoryId)) {
      return NextResponse.json({ error: "Invalid category ID" }, { status: 400 })
    }

    // Get user's preferred language
    const user = await AuthService.getCurrentUser()
    const language = user?.preferred_language || "en"

    const questions = await QuizModel.getQuestionsByCategory(categoryId, language)

    // Remove correct answers from options for security
    const sanitizedQuestions = questions.map((question) => ({
      ...question,
      options: question.options.map((option) => ({
        id: option.id,
        question_id: option.question_id,
        option_text: option.localized_option || option.option_text,
      })),
    }))

    return NextResponse.json({
      success: true,
      questions: sanitizedQuestions,
    })
  } catch (error) {
    console.error("Error fetching quiz questions:", error)
    return NextResponse.json({ error: "Failed to fetch quiz questions" }, { status: 500 })
  }
}
