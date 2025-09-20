import { query } from "../database"

export interface IncidentReport {
  id: number
  user_id: number
  incident_type: string
  title: string
  description: string
  severity: "low" | "medium" | "high" | "critical"
  status: "pending" | "investigating" | "resolved"
  reported_at: Date
  resolved_at?: Date
  resolution_notes?: string
}

export interface CreateIncidentData {
  user_id: number
  incident_type: string
  title: string
  description: string
  severity?: string
  evidence_files?: string[]
}

export class IncidentModel {
  static async create(incidentData: CreateIncidentData): Promise<IncidentReport> {
    const { user_id, incident_type, title, description, severity = "medium" } = incidentData

    const result = await query(
      `INSERT INTO incident_reports (user_id, incident_type, title, description, severity) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [user_id, incident_type, title, description, severity],
    )

    return result.rows[0]
  }

  static async findById(id: number): Promise<IncidentReport | null> {
    const result = await query("SELECT * FROM incident_reports WHERE id = $1", [id])

    return result.rows[0] || null
  }

  static async findByUserId(userId: number, limit = 10, offset = 0): Promise<IncidentReport[]> {
    const result = await query(
      `SELECT * FROM incident_reports 
       WHERE user_id = $1 
       ORDER BY reported_at DESC 
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    )

    return result.rows
  }

  static async findAll(
    filters: {
      status?: string
      incident_type?: string
      severity?: string
      limit?: number
      offset?: number
    } = {},
  ): Promise<{ reports: IncidentReport[]; total: number }> {
    const { status, incident_type, severity, limit = 10, offset = 0 } = filters

    const whereConditions = []
    const params = []
    let paramIndex = 1

    if (status) {
      whereConditions.push(`status = $${paramIndex}`)
      params.push(status)
      paramIndex++
    }

    if (incident_type) {
      whereConditions.push(`incident_type = $${paramIndex}`)
      params.push(incident_type)
      paramIndex++
    }

    if (severity) {
      whereConditions.push(`severity = $${paramIndex}`)
      params.push(severity)
      paramIndex++
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(" AND ")}` : ""

    // Get total count
    const countResult = await query(`SELECT COUNT(*) as total FROM incident_reports ${whereClause}`, params)

    // Get reports with pagination
    const reportsResult = await query(
      `SELECT ir.*, u.name as reporter_name, u.email as reporter_email
       FROM incident_reports ir
       JOIN users u ON ir.user_id = u.id
       ${whereClause}
       ORDER BY ir.reported_at DESC 
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset],
    )

    return {
      reports: reportsResult.rows,
      total: Number.parseInt(countResult.rows[0].total),
    }
  }

  static async updateStatus(id: number, status: string, resolutionNotes?: string): Promise<IncidentReport | null> {
    const resolvedAt = status === "resolved" ? "CURRENT_TIMESTAMP" : "NULL"

    const result = await query(
      `UPDATE incident_reports 
       SET status = $1, resolution_notes = $2, resolved_at = ${resolvedAt}
       WHERE id = $3 
       RETURNING *`,
      [status, resolutionNotes || null, id],
    )

    return result.rows[0] || null
  }

  static async getStatistics(): Promise<{
    total: number
    by_status: Record<string, number>
    by_type: Record<string, number>
    by_severity: Record<string, number>
  }> {
    const [totalResult, statusResult, typeResult, severityResult] = await Promise.all([
      query("SELECT COUNT(*) as total FROM incident_reports"),
      query(`SELECT status, COUNT(*) as count FROM incident_reports GROUP BY status`),
      query(`SELECT incident_type, COUNT(*) as count FROM incident_reports GROUP BY incident_type`),
      query(`SELECT severity, COUNT(*) as count FROM incident_reports GROUP BY severity`),
    ])

    return {
      total: Number.parseInt(totalResult.rows[0].total),
      by_status: Object.fromEntries(statusResult.rows.map((row) => [row.status, Number.parseInt(row.count)])),
      by_type: Object.fromEntries(typeResult.rows.map((row) => [row.incident_type, Number.parseInt(row.count)])),
      by_severity: Object.fromEntries(severityResult.rows.map((row) => [row.severity, Number.parseInt(row.count)])),
    }
  }
}
