"use client"

import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { FileText, AlertTriangle, Shield, Users, Database, HelpCircle, Loader2, CheckCircle } from "lucide-react"

interface SubmittedIncident {
  id: string | number
  reported_at: string
  [key: string]: any
}

const incidentTypes = [
  { value: "phishing", label: "Phishing Email", icon: AlertTriangle, description: "Suspicious emails trying to steal information" },
  { value: "malware", label: "Malware/Virus", icon: Shield, description: "Malicious software detected" },
  { value: "data_breach", label: "Data Breach", icon: Database, description: "Unauthorized access to sensitive data" },
  { value: "password_attack", label: "Password Attack", icon: Shield, description: "Attempts to compromise passwords" },
  { value: "social_engineering", label: "Social Engineering", icon: Users, description: "Manipulation tactics to gain access" },
  { value: "ransomware", label: "Ransomware", icon: AlertTriangle, description: "Files encrypted by malicious software" },
  { value: "other", label: "Other", icon: HelpCircle, description: "Other security incidents" },
]

const severityLevels = [
  { value: "low", label: "Low", color: "bg-green-100 text-green-800", description: "Minor impact, no immediate action required" },
  { value: "medium", label: "Medium", color: "bg-yellow-100 text-yellow-800", description: "Moderate impact, should be addressed soon" },
  { value: "high", label: "High", color: "bg-orange-100 text-orange-800", description: "Significant impact, requires prompt attention" },
  { value: "critical", label: "Critical", color: "bg-red-100 text-red-800", description: "Severe impact, immediate action required" },
]

export function IncidentForm() {
  const [incidentType, setIncidentType] = useState("")
  const [severity, setSeverity] = useState("medium")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [submittedIncident, setSubmittedIncident] = useState<SubmittedIncident | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    const formData = { incident_type: incidentType, severity, title, description }

    try {
      const response = await fetch("/api/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (response.ok && data.incident) {
        setSubmittedIncident(data.incident)
        setSuccess(true)
        setIncidentType("")
        setSeverity("medium")
        setTitle("")
        setDescription("")
      } else {
        setError(data.error || "Failed to submit incident report")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const selectedIncidentType = incidentTypes.find((t) => t.value === incidentType)
  const selectedSeverity = severityLevels.find((s) => s.value === severity)

  if (success && submittedIncident) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <CardTitle>Incident Report Submitted</CardTitle>
          <CardDescription>Your security incident has been successfully reported</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h3 className="font-semibold text-green-800 mb-2">Report Details</h3>
            <div className="space-y-2 text-sm">
              <p><span className="font-medium">Report ID:</span> #{submittedIncident.id}</p>
              <p><span className="font-medium">Type:</span> {selectedIncidentType?.label}</p>
              <p>
                <span className="font-medium">Severity:</span>{" "}
                <Badge className={`ml-2 ${selectedSeverity?.color}`}>{selectedSeverity?.label}</Badge>
              </p>
              <p><span className="font-medium">Status:</span> <Badge variant="outline" className="ml-2">Pending Review</Badge></p>
              <p><span className="font-medium">Submitted:</span> {new Date(submittedIncident.reported_at).toLocaleString()}</p>
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">What happens next?</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Your report will be reviewed by our security team</li>
              <li>• You'll receive updates on the investigation progress</li>
              <li>• We may contact you for additional information</li>
              <li>• You can track the status in your dashboard</li>
            </ul>
          </div>
          <div className="flex gap-4 justify-center">
            <Button onClick={() => setSuccess(false)} variant="outline">Report Another Incident</Button>
            <Button onClick={() => (window.location.href = "/dashboard")}>Go to Dashboard</Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <FileText className="h-6 w-6" />
          <span>Security Incident Report</span>
        </CardTitle>
        <CardDescription>
          Report a security incident or suspicious activity. All reports are confidential and will be investigated promptly.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Incident Type */}
          <div className="space-y-2">
            <Label htmlFor="incident_type">Incident Type *</Label>
            <Select value={incidentType || ""} onValueChange={setIncidentType}>
              <SelectTrigger>
                <SelectValue placeholder="Select the type of security incident" />
              </SelectTrigger>
              <SelectContent>
                {incidentTypes.map((type) => {
                  const Icon = type.icon
                  return (
                    <SelectItem key={type.value} value={type.value}>
                      <div className="flex items-center space-x-2">
                        <Icon className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-xs text-gray-500">{type.description}</div>
                        </div>
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Severity */}
          <div className="space-y-2">
            <Label htmlFor="severity">Severity Level *</Label>
            <Select value={severity || ""} onValueChange={setSeverity}>
              <SelectTrigger>
                <SelectValue placeholder="Select severity" />
              </SelectTrigger>
              <SelectContent>
                {severityLevels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    <div className="flex items-center space-x-2">
                      <Badge className={level.color}>{level.label}</Badge>
                      <span className="text-sm">{level.description}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Incident Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief summary of the incident"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Detailed Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide a detailed description of what happened..."
              rows={6}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={!incidentType || !title || !description || isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting Report...
              </>
            ) : (
              "Submit Incident Report"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
