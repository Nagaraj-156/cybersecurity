import { type NextRequest, NextResponse } from "next/server"
import { AnalyticsModel } from "@/lib/models/analytics"
import { AuthService } from "@/lib/auth"
import { z } from "zod"

const passwordCheckSchema = z.object({
  password: z.string(),
  log_check: z.boolean().optional().default(true),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = passwordCheckSchema.parse(body)

    const user = await AuthService.getCurrentUser()
    const password = validatedData.password

    // Analyze password strength
    const analysis = {
      length: password.length,
      has_uppercase: /[A-Z]/.test(password),
      has_lowercase: /[a-z]/.test(password),
      has_numbers: /\d/.test(password),
      has_symbols: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
      strength_score: 0,
    }

    // Calculate strength score (0-100)
    let score = 0
    if (analysis.length >= 8) score += 20
    if (analysis.length >= 12) score += 10
    if (analysis.has_uppercase) score += 15
    if (analysis.has_lowercase) score += 15
    if (analysis.has_numbers) score += 15
    if (analysis.has_symbols) score += 25

    analysis.strength_score = Math.min(score, 100)

    // Log the check if requested
    if (validatedData.log_check) {
      await AnalyticsModel.logPasswordCheck(user?.id || null, analysis)
    }

    // Return analysis without the actual password
    const { length, has_uppercase, has_lowercase, has_numbers, has_symbols, strength_score } = analysis

    let strength_level = "weak"
    if (strength_score >= 80) strength_level = "strong"
    else if (strength_score >= 60) strength_level = "medium"

    return NextResponse.json({
      success: true,
      analysis: {
        length,
        has_uppercase,
        has_lowercase,
        has_numbers,
        has_symbols,
        strength_score,
        strength_level,
        recommendations: getPasswordRecommendations(analysis),
      },
    })
  } catch (error) {
    console.error("Error analyzing password:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid password data", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Failed to analyze password" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const passwordAnalytics = await AnalyticsModel.getPasswordAnalytics()

    return NextResponse.json({
      success: true,
      password_analytics: passwordAnalytics,
    })
  } catch (error) {
    console.error("Error fetching password analytics:", error)
    return NextResponse.json({ error: "Failed to fetch password analytics" }, { status: 500 })
  }
}

function getPasswordRecommendations(analysis: any): string[] {
  const recommendations = []

  if (analysis.length < 8) {
    recommendations.push("Use at least 8 characters (12+ recommended)")
  }
  if (!analysis.has_uppercase) {
    recommendations.push("Add uppercase letters (A-Z)")
  }
  if (!analysis.has_lowercase) {
    recommendations.push("Add lowercase letters (a-z)")
  }
  if (!analysis.has_numbers) {
    recommendations.push("Add numbers (0-9)")
  }
  if (!analysis.has_symbols) {
    recommendations.push("Add special characters (!@#$%^&*)")
  }
  if (analysis.strength_score < 60) {
    recommendations.push("Consider using a passphrase or password manager")
  }

  return recommendations
}
