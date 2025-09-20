"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { FileText, Clock, CheckCircle, AlertTriangle, Eye } from "lucide-react"

interface IncidentReport {
  id: number
  incident_type: string
  title: string
  description: string
  severity: string
  status: string
  reported_at: string
  resolved_at?: string
}

export function IncidentList() {
  const [incidents, setIncidents] = useState<IncidentReport[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchIncidents()
  }, [])

  const fetchIncidents = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/incidents")
      const data = await response.json()

      if (response.ok) {
        setIncidents(data.incidents)
      } else {
        setError(data.error || "Failed to fetch incidents")
      }
    } catch (error) {
      setError("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "investigating":
        return <Eye className="h-4 w-4 text-blue-500" />
      case "resolved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "investigating":
        return "bg-blue-100 text-blue-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-green-100 text-green-800"
      case "medium":
        return "bg-yellow-100 text-yellow-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "critical":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const formatIncidentType = (type: string) => {
    return type
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p>Loading incident reports...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
          <Button onClick={fetchIncidents} className="mt-4">
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (incidents.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Incident Reports</h3>
          <p className="text-gray-600 mb-4">You haven't submitted any incident reports yet.</p>
          <Button onClick={() => (window.location.href = "/report")}>Report an Incident</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Your Incident Reports</h2>
        <Button onClick={() => (window.location.href = "/report")}>Report New Incident</Button>
      </div>

      {incidents.map((incident) => (
        <Card key={incident.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-lg">
                  #{incident.id} - {incident.title}
                </CardTitle>
                <CardDescription className="flex items-center space-x-2 mt-1">
                  <span>{formatIncidentType(incident.incident_type)}</span>
                  <span>•</span>
                  <span>Reported {new Date(incident.reported_at).toLocaleDateString()}</span>
                </CardDescription>
              </div>
              <div className="flex space-x-2">
                <Badge className={getSeverityColor(incident.severity)}>
                  {incident.severity.charAt(0).toUpperCase() + incident.severity.slice(1)}
                </Badge>
                <Badge className={getStatusColor(incident.status)}>
                  <div className="flex items-center space-x-1">
                    {getStatusIcon(incident.status)}
                    <span>{incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}</span>
                  </div>
                </Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-gray-700 mb-4 line-clamp-3">{incident.description}</p>

            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {incident.resolved_at && <span>Resolved on {new Date(incident.resolved_at).toLocaleDateString()}</span>}
              </div>
              <Button variant="outline" size="sm">
                View Details
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
