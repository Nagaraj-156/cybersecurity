import { IncidentForm } from "@/components/incidents/incident-form";


export default function ReportPage() {
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Report Security Incident</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Help us keep everyone safe by reporting security incidents or suspicious activities. Your report will be
          handled confidentially and investigated promptly by our security team.
        </p>
      </div>

      <IncidentForm />
    </div>
  )
}
