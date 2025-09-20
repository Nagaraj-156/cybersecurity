import { type NextRequest, NextResponse } from "next/server"
import { QuizModel } from "@/lib/models/quiz"
import { AuthService } from "@/lib/auth"
import { query } from "@/lib/database"
import { z } from "zod"

const submitQuizSchema = z.object({
  category_id: z.number(),
  answers: z.array(
    z.object({
      question_id: z.number(),
      selected_option_id: z.number(),
    }),
  ),
  time_taken: z.number().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = submitQuizSchema.parse(body)

    const { category_id, answers, time_taken } = validatedData

    // Get correct answers for validation
    const correctAnswersResult = await query(
      `
      SELECT qo.question_id, qo.id as correct_option_id, qo.is_correct
      FROM quiz_options qo
      JOIN quiz_questions qq ON qo.question_id = qq.id
      WHERE qq.category_id = $1 AND qo.is_correct = true
    `,
      [category_id],
    )

    const correctAnswers = new Map(correctAnswersResult.rows.map((row) => [row.question_id, row.correct_option_id]))

    // Calculate score and prepare answer data
    let score = 0
    const answerData = answers.map((answer) => {
      const isCorrect = correctAnswers.get(answer.question_id) === answer.selected_option_id
      if (isCorrect) score++

      return {
        question_id: answer.question_id,
        selected_option_id: answer.selected_option_id,
        is_correct: isCorrect,
      }
    })

    // Save quiz attempt
    const attempt = await QuizModel.saveAttempt({
      user_id: user.id,
      category_id,
      score,
      total_questions: answers.length,
      time_taken,
      answers: answerData,
    })

    // Update user progress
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
      [user.id, score, (score / answers.length) * 100],
    )

    // Get detailed results with explanations
    const detailedResults = await query(
      `
      SELECT 
        qq.id as question_id,
        qq.question_text,
        qo_selected.option_text as selected_answer,
        qo_correct.option_text as correct_answer,
        qa.is_correct,
        qq.difficulty_level
      FROM quiz_answers qa
      JOIN quiz_questions qq ON qa.question_id = qq.id
      JOIN quiz_options qo_selected ON qa.selected_option_id = qo_selected.id
      JOIN quiz_options qo_correct ON qq.id = qo_correct.question_id AND qo_correct.is_correct = true
      WHERE qa.attempt_id = $1
      ORDER BY qq.id
    `,
      [attempt.id],
    )

    return NextResponse.json({
      success: true,
      attempt: {
        id: attempt.id,
        score,
        total_questions: answers.length,
        percentage: Math.round((score / answers.length) * 100),
        time_taken,
        completed_at: attempt.completed_at,
      },
      results: detailedResults.rows,
    })
  } catch (error) {
    console.error("Error submitting quiz:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid quiz data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 })
  }
}
