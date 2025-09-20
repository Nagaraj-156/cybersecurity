import { type NextRequest, NextResponse } from "next/server"
import { AnalyticsModel } from "@/lib/models/analytics"
import { AuthService } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json({ error: "Password is required" }, { status: 400 })
    }

    const user = await AuthService.getCurrentUser()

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

    // Log the password check for analytics
    await AnalyticsModel.logPasswordCheck(user?.id || null, analysis)

    // Determine strength level
    let strength_level = "weak"
    let color = "red"
    if (analysis.strength_score >= 80) {
      strength_level = "strong"
      color = "green"
    } else if (analysis.strength_score >= 60) {
      strength_level = "medium"
      color = "yellow"
    }

    // Generate recommendations
    const recommendations = []
    if (analysis.length < 8) recommendations.push("Use at least 8 characters")
    if (analysis.length < 12) recommendations.push("Consider using 12+ characters for better security")
    if (!analysis.has_uppercase) recommendations.push("Add uppercase letters (A-Z)")
    if (!analysis.has_lowercase) recommendations.push("Add lowercase letters (a-z)")
    if (!analysis.has_numbers) recommendations.push("Add numbers (0-9)")
    if (!analysis.has_symbols) recommendations.push("Add special characters (!@#$%^&*)")

    return NextResponse.json({
      success: true,
      strength: {
        score: analysis.strength_score,
        level: strength_level,
        color,
        details: {
          length: analysis.length,
          has_uppercase: analysis.has_uppercase,
          has_lowercase: analysis.has_lowercase,
          has_numbers: analysis.has_numbers,
          has_symbols: analysis.has_symbols,
        },
        recommendations,
      },
    })
  } catch (error) {
    console.error("Error checking password:", error)
    return NextResponse.json({ error: "Failed to check password strength" }, { status: 500 })
  }
}
