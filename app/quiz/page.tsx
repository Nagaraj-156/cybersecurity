import { QuizInterface } from "@/components/quiz/quiz-interface"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, Shield, AlertTriangle, Users, Database, Wifi } from "lucide-react"

async function getQuizCategories() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/quiz/categories`, {
      cache: "no-store",
    })
    const data = await response.json()
    return data.success ? data.categories : []
  } catch (error) {
    console.error("Error fetching categories:", error)
    return []
  }
}

const categoryIcons: Record<string, any> = {
  Phishing: AlertTriangle,
  "Password Security": Shield,
  "Malware Protection": Brain,
  "Social Engineering": Users,
  "Data Privacy": Database,
  "Network Security": Wifi,
}

export default async function QuizPage() {
  const categories = await getQuizCategories()

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold mb-4">Cybersecurity Quiz</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Test your knowledge across different cybersecurity topics. Choose a category below to start learning and
          improving your security awareness.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category: any) => {
          const Icon = categoryIcons[category.name] || Brain

          return (
            <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <Icon className="h-8 w-8 text-blue-600" />
                  <div>
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <Badge variant="secondary" className="mt-1">
                      Interactive Quiz
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="mb-4">{category.description}</CardDescription>
                <QuizInterface categoryId={category.id} categoryName={category.name} />
              </CardContent>
            </Card>
          )
        })}
      </div>

      {categories.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <Brain className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Quiz Categories Available</h3>
            <p className="text-gray-600">Quiz categories will appear here once they are added to the system.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
