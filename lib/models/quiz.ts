import { query } from "../database"

export interface QuizCategory {
  id: number
  name: string
  description: string
  created_at: Date
}

export interface QuizQuestion {
  id: number
  category_id: number
  question_text: string
  question_text_hi?: string
  question_text_bn?: string
  question_text_es?: string
  question_text_ar?: string
  difficulty_level: number
  options: QuizOption[]
}

export interface QuizOption {
  id: number
  question_id: number
  option_text: string
  option_text_hi?: string
  option_text_bn?: string
  option_text_es?: string
  option_text_ar?: string
  is_correct: boolean
}

export interface QuizAttempt {
  id: number
  user_id: number
  category_id: number
  score: number
  total_questions: number
  time_taken?: number
  completed_at: Date
}

export class QuizModel {
  static async getCategories(): Promise<QuizCategory[]> {
    const result = await query("SELECT * FROM quiz_categories ORDER BY name")
    return result.rows
  }

  static async getQuestionsByCategory(categoryId: number, language = "en"): Promise<QuizQuestion[]> {
    const result = await query(
      `
      SELECT q.*, 
             CASE 
               WHEN $2 = 'hi' AND q.question_text_hi IS NOT NULL THEN q.question_text_hi
               WHEN $2 = 'bn' AND q.question_text_bn IS NOT NULL THEN q.question_text_bn
               WHEN $2 = 'es' AND q.question_text_es IS NOT NULL THEN q.question_text_es
               WHEN $2 = 'ar' AND q.question_text_ar IS NOT NULL THEN q.question_text_ar
               ELSE q.question_text
             END as localized_question
      FROM quiz_questions q 
      WHERE q.category_id = $1 
      ORDER BY q.difficulty_level, q.id
    `,
      [categoryId, language],
    )

    const questions = result.rows

    // Get options for each question
    for (const question of questions) {
      const optionsResult = await query(
        `
        SELECT o.*,
               CASE 
                 WHEN $2 = 'hi' AND o.option_text_hi IS NOT NULL THEN o.option_text_hi
                 WHEN $2 = 'bn' AND o.option_text_bn IS NOT NULL THEN o.option_text_bn
                 WHEN $2 = 'es' AND o.option_text_es IS NOT NULL THEN o.option_text_es
                 WHEN $2 = 'ar' AND o.option_text_ar IS NOT NULL THEN o.option_text_ar
                 ELSE o.option_text
               END as localized_option
        FROM quiz_options o 
        WHERE o.question_id = $1 
        ORDER BY o.id
      `,
        [question.id, language],
      )

      question.options = optionsResult.rows
    }

    return questions
  }

  static async saveAttempt(attemptData: {
    user_id: number
    category_id: number
    score: number
    total_questions: number
    time_taken?: number
    answers: Array<{
      question_id: number
      selected_option_id: number
      is_correct: boolean
    }>
  }): Promise<QuizAttempt> {
    const { user_id, category_id, score, total_questions, time_taken, answers } = attemptData

    // Save the attempt
    const attemptResult = await query(
      `
      INSERT INTO quiz_attempts (user_id, category_id, score, total_questions, time_taken)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
      [user_id, category_id, score, total_questions, time_taken],
    )

    const attempt = attemptResult.rows[0]

    // Save individual answers
    for (const answer of answers) {
      await query(
        `
        INSERT INTO quiz_answers (attempt_id, question_id, selected_option_id, is_correct)
        VALUES ($1, $2, $3, $4)
      `,
        [attempt.id, answer.question_id, answer.selected_option_id, answer.is_correct],
      )
    }

    return attempt
  }

  static async getUserAttempts(userId: number): Promise<QuizAttempt[]> {
    const result = await query(
      `
      SELECT qa.*, qc.name as category_name
      FROM quiz_attempts qa
      JOIN quiz_categories qc ON qa.category_id = qc.id
      WHERE qa.user_id = $1
      ORDER BY qa.completed_at DESC
    `,
      [userId],
    )

    return result.rows
  }
}
