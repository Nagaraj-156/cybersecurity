import { type NextRequest, NextResponse } from "next/server"
import { AnalyticsModel } from "@/lib/models/analytics"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const analytics = await AnalyticsModel.getSystemAnalytics()

    return NextResponse.json({
      success: true,
      analytics,
    })
  } catch (error) {
    console.error("Error fetching system analytics:", error)
    return NextResponse.json({ error: "Failed to fetch system analytics" }, { status: 500 })
  }
}
