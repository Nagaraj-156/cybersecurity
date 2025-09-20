"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { TrendingUp, TrendingDown, Brain, Target, Calendar, Award, BarChart3, PieChart } from "lucide-react"

interface UserProgress {
  user_id: number
  total_quizzes_completed: number
  total_score: number
  average_score: number
  streak_days: number
  last_activity: string
}

interface LearningHistoryItem {
  date: string
  quiz_attempts: number
  average_score: number
}

export function ProgressDashboard() {
  const [progress, setProgress] = useState<UserProgress | null>(null)
  const [learningHistory, setLearningHistory] = useState<LearningHistoryItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchUserAnalytics()
  }, [])

  const fetchUserAnalytics = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/analytics/user")
      const data = await response.json()

      if (response.ok) {
        setProgress(data.progress)
        setLearningHistory(data.learning_history)
      } else {
        setError(data.error || "Failed to fetch analytics")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800"
    if (score >= 60) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  const getPerformanceLevel = (score: number) => {
    if (score >= 90) return "Expert"
    if (score >= 80) return "Advanced"
    if (score >= 70) return "Intermediate"
    if (score >= 60) return "Beginner"
    return "Needs Improvement"
  }

  const calculateTrend = () => {
    if (learningHistory.length < 2) return null

    const recent = learningHistory.slice(0, 7)
    const older = learningHistory.slice(7, 14)

    const recentAvg = recent.reduce((sum, item) => sum + item.average_score, 0) / recent.length
    const olderAvg = older.reduce((sum, item) => sum + item.average_score, 0) / older.length

    return recentAvg - olderAvg
  }

  if (isLoading) {
    return (
      <div className="grid gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!progress) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Progress Data</h3>
          <p className="text-gray-600">Complete your first quiz to start tracking your progress!</p>
        </CardContent>
      </Card>
    )
  }

  const trend = calculateTrend()

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Score</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getScoreColor(progress.average_score)}`}>
              {Math.round(progress.average_score)}%
            </div>
            <Badge className={`mt-2 ${getScoreBadgeColor(progress.average_score)}`}>
              {getPerformanceLevel(progress.average_score)}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quizzes Completed</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.total_quizzes_completed}</div>
            <p className="text-xs text-muted-foreground">Total score: {Math.round(progress.total_score)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Streak</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progress.streak_days}</div>
            <p className="text-xs text-muted-foreground">{progress.streak_days === 1 ? "day" : "days"} in a row</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Trend</CardTitle>
            {trend && trend > 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500" />
            )}
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${trend && trend > 0 ? "text-green-600" : "text-red-600"}`}>
              {trend ? (trend > 0 ? "+" : "") + Math.round(trend) + "%" : "N/A"}
            </div>
            <p className="text-xs text-muted-foreground">vs. previous week</p>
          </CardContent>
        </Card>
      </div>

      {/* Progress Towards Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5" />
            <span>Learning Goals</span>
          </CardTitle>
          <CardDescription>Track your progress towards cybersecurity mastery</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Quiz Mastery (80%+ average)</span>
              <span className="text-sm text-muted-foreground">{Math.round(progress.average_score)}/80%</span>
            </div>
            <Progress value={Math.min((progress.average_score / 80) * 100, 100)} />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Quiz Completion (10 quizzes)</span>
              <span className="text-sm text-muted-foreground">{progress.total_quizzes_completed}/10</span>
            </div>
            <Progress value={Math.min((progress.total_quizzes_completed / 10) * 100, 100)} />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Learning Streak (7 days)</span>
              <span className="text-sm text-muted-foreground">{progress.streak_days}/7 days</span>
            </div>
            <Progress value={Math.min((progress.streak_days / 7) * 100, 100)} />
          </div>
        </CardContent>
      </Card>

      {/* Learning Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>Recent Learning Activity</span>
          </CardTitle>
          <CardDescription>Your quiz performance over the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          {learningHistory.length > 0 ? (
            <div className="space-y-4">
              {learningHistory.slice(0, 10).map((item, index) => (
                <div key={item.date} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">{new Date(item.date).toLocaleDateString()}</div>
                    <div className="text-sm text-gray-600">
                      {item.quiz_attempts} quiz{item.quiz_attempts !== 1 ? "es" : ""}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`font-semibold ${getScoreColor(item.average_score)}`}>
                      {Math.round(item.average_score)}%
                    </div>
                    <div className="text-xs text-gray-500">average</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <PieChart className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No recent activity to display</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
