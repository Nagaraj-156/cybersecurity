import { type NextRequest, NextResponse } from "next/server"
import { IncidentModel } from "@/lib/models/incident"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const statistics = await IncidentModel.getStatistics()

    return NextResponse.json({
      success: true,
      statistics,
    })
  } catch (error) {
    console.error("Error fetching incident statistics:", error)
    return NextResponse.json({ error: "Failed to fetch incident statistics" }, { status: 500 })
  }
}
