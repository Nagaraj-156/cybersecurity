import { type NextRequest, NextResponse } from "next/server"
import { IncidentModel } from "@/lib/models/incident"
import { AuthService } from "@/lib/auth"
import { z } from "zod"

const createIncidentSchema = z.object({
  incident_type: z.enum([
    "phishing",
    "malware",
    "data_breach",
    "password_attack",
    "social_engineering",
    "ransomware",
    "other",
  ]),
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  severity: z.enum(["low", "medium", "high", "critical"]).optional().default("medium"),
})

export async function POST(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = createIncidentSchema.parse(body)

    const incident = await IncidentModel.create({
      user_id: user.id,
      ...validatedData,
    })

    return NextResponse.json(
      {
        success: true,
        incident: {
          id: incident.id,
          incident_type: incident.incident_type,
          title: incident.title,
          description: incident.description,
          severity: incident.severity,
          status: incident.status,
          reported_at: incident.reported_at,
        },
      },
      { status: 201 },
    )
  } catch (error) {
    console.error("Error creating incident report:", error)

    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Validation failed", details: error.errors }, { status: 400 })
    }

    return NextResponse.json({ error: "Failed to create incident report" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = await AuthService.getCurrentUser()

    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const offset = Number.parseInt(searchParams.get("offset") || "0")

    const incidents = await IncidentModel.findByUserId(user.id, limit, offset)

    return NextResponse.json({
      success: true,
      incidents,
      has_more: incidents.length === limit,
    })
  } catch (error) {
    console.error("Error fetching incident reports:", error)
    return NextResponse.json({ error: "Failed to fetch incident reports" }, { status: 500 })
  }
}
