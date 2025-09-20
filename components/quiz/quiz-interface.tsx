"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Clock, CheckCircle, XCircle, Trophy, RotateCcw } from "lucide-react"

interface QuizQuestion {
  id: number
  question_text: string
  difficulty_level: number
  options: Array<{
    id: number
    option_text: string
  }>
}

interface QuizInterfaceProps {
  categoryId: number
  categoryName: string
}

export function QuizInterface({ categoryId, categoryName }: QuizInterfaceProps) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [quizResult, setQuizResult] = useState<any>(null)
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchQuestions()
  }, [categoryId])

  const fetchQuestions = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/quiz/questions/${categoryId}`)
      const data = await response.json()

      if (response.ok) {
        setQuestions(data.questions)
        setStartTime(new Date())
      } else {
        setError(data.error || "Failed to load questions")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnswerSelect = (questionId: number, optionId: number) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1)
    }
  }

  const handleSubmit = async () => {
    if (Object.keys(selectedAnswers).length !== questions.length) {
      setError("Please answer all questions before submitting")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const timeTaken = startTime ? Math.floor((new Date().getTime() - startTime.getTime()) / 1000) : undefined

      const answers = questions.map((question) => ({
        question_id: question.id,
        selected_option_id: selectedAnswers[question.id],
      }))

      const response = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category_id: categoryId,
          answers,
          time_taken: timeTaken,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setQuizResult(data)
      } else {
        setError(data.error || "Failed to submit quiz")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetQuiz = () => {
    setCurrentQuestionIndex(0)
    setSelectedAnswers({})
    setQuizResult(null)
    setStartTime(new Date())
    setError("")
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading quiz questions...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error && !questions.length) {
    return (
      <Card>
        <CardContent className="py-8">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={fetchQuestions} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (quizResult) {
    const { attempt, results } = quizResult
    const scoreColor =
      attempt.percentage >= 80 ? "text-green-600" : attempt.percentage >= 60 ? "text-yellow-600" : "text-red-600"

    return (
      <Card>
        <CardHeader className="text-center">
          <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <CardTitle>Quiz Complete!</CardTitle>
          <CardDescription>{categoryName} - Results</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`text-4xl font-bold ${scoreColor} mb-2`}>{attempt.percentage}%</div>
            <p className="text-gray-600">
              {attempt.score} out of {attempt.total_questions} correct
            </p>
            {attempt.time_taken && (
              <p className="text-sm text-gray-500 mt-2">
                <Clock className="h-4 w-4 inline mr-1" />
                Completed in {formatTime(attempt.time_taken)}
              </p>
            )}
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Question Review:</h3>
            {results.map((result: any, index: number) => (
              <div key={result.question_id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <span className="font-medium">Question {index + 1}</span>
                  {result.is_correct ? (
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500" />
                  )}
                </div>
                <p className="text-sm text-gray-700 mb-2">{result.question_text}</p>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Your answer:</span>{" "}
                    <span className={result.is_correct ? "text-green-600" : "text-red-600"}>
                      {result.selected_answer}
                    </span>
                  </p>
                  {!result.is_correct && (
                    <p>
                      <span className="font-medium">Correct answer:</span>{" "}
                      <span className="text-green-600">{result.correct_answer}</span>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-4 justify-center">
            <Button onClick={resetQuiz} variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </Button>
            <Button onClick={() => (window.location.href = "/quiz")}>Back to Categories</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{categoryName}</CardTitle>
            <CardDescription>
              Question {currentQuestionIndex + 1} of {questions.length}
            </CardDescription>
          </div>
          <Badge variant="outline">Difficulty: {currentQuestion.difficulty_level}/3</Badge>
        </div>
        <Progress value={progress} className="mt-4" />
      </CardHeader>

      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div>
          <h3 className="text-lg font-semibold mb-4">{currentQuestion.question_text}</h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleAnswerSelect(currentQuestion.id, option.id)}
                className={`w-full p-4 text-left border rounded-lg transition-colors ${
                  selectedAnswers[currentQuestion.id] === option.id
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                {option.option_text}
              </button>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <Button onClick={handlePrevious} disabled={currentQuestionIndex === 0} variant="outline">
            Previous
          </Button>

          {currentQuestionIndex === questions.length - 1 ? (
            <Button onClick={handleSubmit} disabled={isSubmitting || !selectedAnswers[currentQuestion.id]}>
              {isSubmitting ? "Submitting..." : "Submit Quiz"}
            </Button>
          ) : (
            <Button onClick={handleNext} disabled={!selectedAnswers[currentQuestion.id]}>
              Next
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
