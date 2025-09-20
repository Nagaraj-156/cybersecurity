import { type NextRequest, NextResponse } from "next/server"
import { IncidentModel } from "@/lib/models/incident"
import { AuthService } from "@/lib/auth"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const incidentId = Number.parseInt(params.id)

    if (isNaN(incidentId)) {
      return NextResponse.json({ error: "Invalid incident ID" }, { status: 400 })
    }

    const incident = await IncidentModel.findById(incidentId)

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 })
    }

    // Check if user owns this incident (or is admin - for future implementation)
    if (incident.user_id !== user.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    return NextResponse.json({
      success: true,
      incident,
    })
  } catch (error) {
    console.error("Error fetching incident report:", error)
    return NextResponse.json({ error: "Failed to fetch incident report" }, { status: 500 })
  }
}
