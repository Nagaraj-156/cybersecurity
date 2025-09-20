"use client"

import { useState, useEffect } from "react"
import {
  Shield,
  Upload,
  FileText,
  Brain,
  Moon,
  Sun,
  Menu,
  X,
  Eye,
  EyeOff,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Play,
  Share2,
  Home,
  Award,
  FileCheck,
  Mic,
  MicOff,
  Volume2,
  Link,
  Type,
} from "lucide-react"

// --- Constants moved outside the component for performance ---
// No need to redeclare these on every render.

const languages = {
  en: "English",
  hi: "हिंदी (Hindi)",
  bn: "বাংলা (Bengali)",
  te: "తెలుగు (Telugu)",
  mr: "मराठी (Marathi)",
  ta: "தமிழ் (Tamil)",
  ur: "اردو (Urdu)",
  gu: "ગુજરાતી (Gujarati)",
  kn: "ಕನ್ನಡ (Kannada)",
  ml: "മലയാളം (Malayalam)",
  or: "ଓଡ଼ିଆ (Odia)",
  pa: "ਪੰਜਾਬੀ (Punjabi)",
  as: "অসমীয়া (Assamese)",
  mai: "मैथिली (Maithili)",
  sa: "संस्कृत (Sanskrit)",
  ne: "नेपाली (Nepali)",
  ks: "कॉशुर (Kashmiri)",
  sd: "سنڌي (Sindhi)",
  doi: "डोगરी (Dogri)",
  mni: "মৈতৈলোন্ (Manipuri)",
  sat: "ᱥᱟᱱᱛᱟᱲᱤ (Santali)",
  kok: "कोंकणी (Konkani)",
  bodo: "बड़ो (Bodo)",
  es: "Español",
  ar: "العربية",
}

const dailyTips = [
  "💡 Never share your passwords, even with family members",
  "🔒 Always verify emails before clicking links",
  "📱 Keep your apps and devices updated",
  "🛡️ Use two-factor authentication when possible",
]

const quizQuestions = [
  {
    question: "You receive an email saying you've won $1000. Should you click the link?",
    answer: false,
    explanation: "This is likely a phishing scam. Legitimate companies don't randomly give away money via email.",
  },
  {
    question: "Is it safe to use the same password for multiple accounts?",
    answer: false,
    explanation: "Using the same password everywhere means one breach can compromise all your accounts.",
  },
  {
    question: "Should you install software updates when they appear?",
    answer: true,
    explanation: "Updates often include important security fixes that protect you from new threats.",
  },
]

const navItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "explain", label: "Explain", icon: FileText },
  { id: "quiz", label: "Quiz", icon: Brain },
  { id: "password", label: "Password", icon: Shield },
  { id: "report", label: "Report", icon: FileCheck },
]

// Statically map colors to full Tailwind classes to avoid purging in production
const colorMap = {
  blue: "text-blue-500",
  green: "text-green-500",
  purple: "text-purple-500",
  orange: "text-orange-500",
}

const CyberattackExplainerTool = () => {
  const [currentPage, setCurrentPage] = useState("home")
  const [darkMode, setDarkMode] = useState(false)
  const [language, setLanguage] = useState("en")
  const [menuOpen, setMenuOpen] = useState(false)
  const [audienceLevel, setAudienceLevel] = useState("grandma")
  const [password, setPassword] = useState("")
  const [passwordVisible, setPasswordVisible] = useState(false)

  const [quizScore, setQuizScore] = useState(null)
  const [currentQuiz, setCurrentQuiz] = useState(0)
  const [currentScore, setCurrentScore] = useState(0) // Tracks score during the quiz

  const [fontSize, setFontSize] = useState("base")
  const [highContrast, setHighContrast] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [accessibilityMenuOpen, setAccessibilityMenuOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    incident_date: "",
    attack_type: "",
    description: "",
    evidence: null,
  })

  const [currentTip, setCurrentTip] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % dailyTips.length)
    }, 4000)

    // Close accessibility menu when clicking outside
    const handleClickOutside = (event) => {
      if (!event.target.closest(".accessibility-menu")) {
        setAccessibilityMenuOpen(false)
      }
    }

    // Handle escape key for accessibility menu
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setAccessibilityMenuOpen(false)
        setMenuOpen(false)
      }
    }

    document.addEventListener("click", handleClickOutside)
    document.addEventListener("keydown", handleEscapeKey)

    return () => {
      clearInterval(interval)
      document.removeEventListener("click", handleClickOutside)
      document.removeEventListener("keydown", handleEscapeKey)
    }
  }, [])

  // Voice Assistant Functions
  const startListening = () => {
    if ("webkitSpeechRecognition" in window) {
      const recognition = new window.webkitSpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = language === "hi" ? "hi-IN" : "en-US"

      recognition.onstart = () => setIsListening(true)
      recognition.onend = () => setIsListening(false)

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        handleVoiceCommand(transcript)
      }

      recognition.start()
    } else {
      console.warn("Speech recognition not supported in this browser")
    }
  }

  const speakText = (text) => {
    if ("speechSynthesis" in window) {
      setIsSpeaking(true)
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = language === "hi" ? "hi-IN" : "en-US"
      utterance.rate = 0.8
      utterance.onend = () => setIsSpeaking(false)
      speechSynthesis.speak(utterance)
    }
  }

  const handleVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase()
    if (lowerCommand.includes("home")) setCurrentPage("home")
    else if (lowerCommand.includes("explain") || lowerCommand.includes("attack")) setCurrentPage("explain")
    else if (lowerCommand.includes("password") || lowerCommand.includes("check")) setCurrentPage("password")
    else if (lowerCommand.includes("quiz") || lowerCommand.includes("test")) setCurrentPage("quiz")
    else if (lowerCommand.includes("report") || lowerCommand.includes("incident")) setCurrentPage("report")
    else if (lowerCommand.includes("dark mode")) setDarkMode(true)
    else if (lowerCommand.includes("light mode")) setDarkMode(false)
  }

  const getPasswordStrength = async (pwd: string) => {
    if (pwd.length === 0) return { level: "empty" }

    try {
      const response = await fetch("/api/password/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ password: pwd }),
      })

      const data = await response.json()

      if (response.ok) {
        return {
          level: data.strength.level,
          score: data.strength.score,
          color: `text-${data.strength.color}-500`,
          bg: `bg-${data.strength.color}-100`,
          recommendations: data.strength.recommendations,
          details: data.strength.details,
        }
      }
    } catch (error) {
      console.error("Error checking password:", error)
    }

    // Fallback to client-side check
    if (pwd.length < 6) return { level: "weak", color: "text-red-500", bg: "bg-red-100" }
    if (pwd.length < 10) return { level: "medium", color: "text-yellow-500", bg: "bg-yellow-100" }
    return { level: "strong", color: "text-green-500", bg: "bg-green-100" }
  }

  const handleQuizAnswer = (userAnswer) => {
    if (userAnswer === quizQuestions[currentQuiz].answer) {
      setCurrentScore((prevScore) => prevScore + 1)
    }

    if (currentQuiz < quizQuestions.length - 1) {
      setCurrentQuiz(currentQuiz + 1)
    } else {
      const finalScore = currentScore + (userAnswer === quizQuestions[currentQuiz].answer ? 1 : 0)
      setQuizScore(finalScore)
    }
  }

  const Navigation = () => (
    <>
      <div className="sr-only focus:not-sr-only">
        <a href="#main-content" className="bg-blue-600 text-white p-2 rounded">
          Skip to main content
        </a>
        <a href="#navigation" className="bg-blue-600 text-white p-2 rounded ml-2">
          Skip to navigation
        </a>
      </div>

      <nav
        id="navigation"
        className={`sticky top-0 z-50 border-b ${darkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"} ${highContrast ? "border-black" : ""}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Shield className={`h-8 w-8 ${darkMode ? "text-blue-400" : "text-blue-600"}`} aria-hidden="true" />
                <span
                  className={`font-bold text-xl ${fontSize === "large" ? "text-2xl" : ""} ${darkMode ? "text-white" : "text-gray-900"}`}
                >
                  CyberSafe
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-6">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setCurrentPage(id)}
                  aria-current={currentPage === id ? "page" : undefined}
                  className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    currentPage === id
                      ? darkMode
                        ? "bg-blue-600 text-white"
                        : "bg-blue-100 text-blue-700"
                      : darkMode
                        ? "text-gray-300 hover:text-white"
                        : "text-gray-700 hover:text-gray-900"
                  } ${fontSize === "large" ? "text-lg" : ""}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-4">
              {/* Accessibility Menu */}
              <div className="relative accessibility-menu">
                <button
                  onClick={() => setAccessibilityMenuOpen(!accessibilityMenuOpen)}
                  aria-label="Accessibility options"
                  aria-expanded={accessibilityMenuOpen}
                  className={`p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-800 text-gray-300 hover:text-white" : "bg-gray-100 text-gray-700 hover:text-gray-900"}`}
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM8 12a1 1 0 100-2 1 1 0 000 2zm2 0a1 1 0 100-2 1 1 0 000 2zm2 0a1 1 0 100-2 1 1 0 000 2z" />
                  </svg>
                </button>

                {accessibilityMenuOpen && (
                  <div
                    className={`absolute right-0 top-12 w-64 ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"} border rounded-lg shadow-lg z-50`}
                  >
                    <div className="p-4">
                      <h3 className={`font-semibold mb-3 ${darkMode ? "text-white" : "text-gray-900"}`}>
                        ♿ Accessibility Options
                      </h3>
                      <div className="space-y-3">
                        <button
                          onClick={() => setFontSize(fontSize === "base" ? "large" : "base")}
                          className={`w-full flex items-center justify-between p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                          <span className="flex items-center space-x-2">
                            <span className="text-lg">🔤</span>
                            <span>Font Size</span>
                          </span>
                          <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                            {fontSize === "large" ? "Large" : "Normal"}
                          </span>
                        </button>

                        <button
                          onClick={() => setHighContrast(!highContrast)}
                          className={`w-full flex items-center justify-between p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                          <span className="flex items-center space-x-2">
                            <span className="text-lg">🔍</span>
                            <span>High Contrast</span>
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded ${highContrast ? "bg-green-500 text-white" : "bg-gray-400 text-white"}`}
                          >
                            {highContrast ? "On" : "Off"}
                          </span>
                        </button>

                        <button
                          onClick={() =>
                            speakText(
                              "Accessibility menu opened. You can adjust font size, contrast, and other accessibility settings.",
                            )
                          }
                          className={`w-full flex items-center justify-between p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-700 text-white hover:bg-gray-600" : "bg-gray-50 hover:bg-gray-100"}`}
                        >
                          <span className="flex items-center space-x-2">
                            <span className="text-lg">🔊</span>
                            <span>Read Aloud</span>
                          </span>
                        </button>

                        <div className="border-t pt-3 mt-3">
                          <p className={`text-xs ${darkMode ? "text-gray-400" : "text-gray-500"} mb-2`}>
                            Keyboard shortcuts:
                          </p>
                          <div className={`text-xs space-y-1 ${darkMode ? "text-gray-300" : "text-gray-600"}`}>
                            <div>Tab - Navigate</div>
                            <div>Space/Enter - Activate</div>
                            <div>Escape - Close menus</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Voice Assistant Controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={startListening}
                  disabled={isListening}
                  title="Voice Command"
                  className={`p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isListening
                      ? "bg-red-500 text-white animate-pulse"
                      : darkMode
                        ? "bg-gray-800 text-gray-300 hover:text-white"
                        : "bg-gray-100 text-gray-700 hover:text-gray-900"
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>

                <button
                  onClick={() => speakText("Welcome to CyberSafe. How can I help you today?")}
                  disabled={isSpeaking}
                  title="Text to Speech"
                  className={`p-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    isSpeaking
                      ? "bg-blue-500 text-white animate-pulse"
                      : darkMode
                        ? "bg-gray-800 text-gray-300 hover:text-white"
                        : "bg-gray-100 text-gray-700 hover:text-gray-900"
                  }`}
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>

              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label="Select language"
                className={`rounded-lg px-2 py-1 border focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"}`}
              >
                {Object.entries(languages).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setDarkMode(!darkMode)}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                className={`p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "bg-gray-800 text-yellow-400" : "bg-gray-100 text-gray-700"}`}
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button
                onClick={() => setMenuOpen(!menuOpen)}
                aria-label="Open mobile menu"
                aria-expanded={menuOpen}
                className={`md:hidden p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${darkMode ? "text-white" : "text-gray-700"}`}
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  )

  const HomePage = () => (
    <div className="space-y-12">
      <div className="text-center py-16">
        <h1
          className={`text-5xl font-bold mb-6 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-6xl" : ""}`}
        >
          Make sense of cyberattacks in plain language
        </h1>
        <p
          className={`text-xl mb-8 ${darkMode ? "text-gray-300" : "text-gray-600"} max-w-2xl mx-auto ${fontSize === "large" ? "text-2xl" : ""}`}
        >
          Understanding cyber threats shouldn't be complicated. We explain attacks, check passwords, and keep you safe -
          all in simple terms.
        </p>

        <button
          onClick={() => setCurrentPage("explain")}
          className={`bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-lg font-semibold transition-colors ${fontSize === "large" ? "text-xl px-10 py-5" : ""}`}
        >
          🔍 Get started with an explanation
        </button>
      </div>

      <div
        className={`bg-gradient-to-r from-blue-50 to-indigo-50 ${darkMode ? "from-blue-900/20 to-indigo-900/20" : ""} rounded-xl p-6 text-center`}
      >
        <h3
          className={`font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-lg" : ""}`}
        >
          💡 Daily Security Tip
        </h3>
        <p className={`${darkMode ? "text-gray-300" : "text-gray-700"} ${fontSize === "large" ? "text-lg" : ""}`}>
          {dailyTips[currentTip]}
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            id: "explain",
            title: "Explain an Attack",
            icon: FileText,
            desc: "Analyze suspicious content for threats",
            color: "blue",
          },
          {
            id: "password",
            title: "Check a Password",
            icon: Shield,
            desc: "Test your password strength",
            color: "green",
          },
          { id: "quiz", title: "Take a Quiz", icon: Brain, desc: "Test your security knowledge", color: "purple" },
          {
            id: "report",
            title: "Create a Report",
            icon: FileCheck,
            desc: "Document security incidents",
            color: "orange",
          },
        ].map(({ id, title, icon: Icon, desc, color }) => (
          <button
            key={id}
            onClick={() => setCurrentPage(id)}
            className={`p-6 rounded-xl border-2 border-transparent hover:border-gray-200 transition-all transform hover:scale-105 ${
              darkMode ? "bg-gray-800 hover:bg-gray-700" : "bg-white hover:bg-gray-50"
            } shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
          >
            <Icon className={`h-12 w-12 ${colorMap[color]} mb-4 mx-auto`} />
            <h3
              className={`font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-lg" : ""}`}
            >
              {title}
            </h3>
            <p
              className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              {desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  )

  const ExplainPage = () => {
    const [inputType, setInputType] = useState("describe")
    const [description, setDescription] = useState("")

    const commonThreats = [
      { title: "Suspicious Email", example: "I got an email from my bank asking for my password." },
      { title: "Strange Text Message", example: "I received a text with a weird link from an unknown number." },
      {
        title: "Unexpected Pop-up",
        example: "A pop-up appeared saying my computer has a virus and I need to call a number.",
      },
    ]

    const renderInputArea = () => {
      switch (inputType) {
        case "describe":
          return (
            <div className="space-y-4">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical ${fontSize === "large" ? "text-lg" : ""} ${
                  darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
                }`}
                placeholder="Describe what happened... For example: 'I got an email from someone pretending to be my boss, asking me to buy gift cards.'"
              />
              <div className="text-sm text-gray-500">
                <h4 className="font-semibold mb-2">Not sure where to start? Click an example:</h4>
                <div className="flex flex-wrap gap-2">
                  {commonThreats.map((threat) => (
                    <button
                      key={threat.title}
                      onClick={() => setDescription(threat.example)}
                      className={`px-3 py-1 rounded-full text-xs ${darkMode ? "bg-gray-600 hover:bg-gray-500 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-700"}`}
                    >
                      {threat.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )
        case "upload":
          return (
            <div
              className={`border-2 border-dashed border-gray-300 ${darkMode ? "border-gray-600" : ""} rounded-xl p-8 text-center`}
            >
              <Upload className={`h-12 w-12 ${darkMode ? "text-gray-400" : "text-gray-500"} mx-auto mb-4`} />
              <h3
                className={`text-lg font-semibold mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-xl" : ""}`}
              >
                Upload a screenshot or file
              </h3>
              <p
                className={`${darkMode ? "text-gray-400" : "text-gray-600"} mb-4 text-sm ${fontSize === "large" ? "text-base" : ""}`}
              >
                Drop a file here or click to choose
              </p>
              <button
                className={`bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-semibold ${fontSize === "large" ? "text-lg px-7 py-3" : ""}`}
              >
                Choose File
              </button>
            </div>
          )
        case "link":
          return (
            <input
              type="url"
              className={`w-full p-4 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
              placeholder="https://example.com"
            />
          )
        default:
          return null
      }
    }

    return (
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1
            className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-4xl" : ""}`}
          >
            Explain a Cyberattack
          </h1>
          <button
            onClick={() =>
              speakText(
                "Upload or describe suspicious content to get a detailed explanation tailored to your knowledge level.",
              )
            }
            className={`p-2 rounded-lg ${darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"} hover:opacity-80`}
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div className={`bg-gray-100 ${darkMode ? "bg-gray-800" : ""} p-1 rounded-xl inline-flex`}>
          {[
            { id: "grandma", label: "👵 Grandma", desc: "Simple explanations" },
            { id: "student", label: "🎓 Student", desc: "Educational detail" },
            { id: "it", label: "💻 IT Staff", desc: "Technical analysis" },
          ].map(({ id, label, desc }) => (
            <button
              key={id}
              onClick={() => setAudienceLevel(id)}
              className={`px-4 py-2 rounded-lg transition-colors ${fontSize === "large" ? "text-lg" : ""} ${
                audienceLevel === id
                  ? darkMode
                    ? "bg-gray-700 text-white shadow-sm"
                    : "bg-white text-blue-600 shadow-sm"
                  : darkMode
                    ? "text-gray-400"
                    : "text-gray-600"
              }`}
            >
              <div className="font-semibold">{label}</div>
              <div className="text-xs">{desc}</div>
            </button>
          ))}
        </div>

        <div
          className={`border rounded-xl p-6 ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
        >
          <div className="flex items-center border-b mb-4">
            {[
              { id: "describe", label: "Describe It", icon: Type },
              { id: "upload", label: "Upload File", icon: Upload },
              { id: "link", label: "Paste Link", icon: Link },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setInputType(id)}
                className={`flex items-center space-x-2 px-4 py-3 font-semibold -mb-px border-b-2 transition-colors ${
                  inputType === id
                    ? "border-blue-500 text-blue-600"
                    : `border-transparent ${darkMode ? "text-gray-400 hover:text-white" : "text-gray-500 hover:text-gray-800"}`
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="mt-6">{renderInputArea()}</div>
          <button
            className={`w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold text-lg ${fontSize === "large" ? "text-xl px-8 py-4" : ""}`}
          >
            Analyze Now
          </button>
        </div>

        <div
          className={`border rounded-xl p-6 ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
        >
          <div className="flex justify-between items-start mb-4">
            <h3
              className={`text-xl font-semibold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-2xl" : ""}`}
            >
              Analysis Result
            </h3>
            <div className="flex space-x-2">
              <button
                onClick={() => speakText("This is a phishing email trying to steal your personal information.")}
                className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-gray-100"}`}
              >
                <Play className="h-4 w-4" />
              </button>
              <button className={`p-2 rounded-lg ${darkMode ? "bg-gray-700" : "bg-gray-100"}`}>
                <Share2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={`bg-red-50 ${darkMode ? "bg-red-900/20" : ""} border border-red-200 rounded-lg p-4 mb-6`}>
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-6 w-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h4
                  className={`font-semibold text-red-800 ${darkMode ? "text-red-300" : ""} ${fontSize === "large" ? "text-lg" : ""}`}
                >
                  Phishing Email Detected
                </h4>
                <p
                  className={`text-red-700 ${darkMode ? "text-red-400" : ""} mt-1 ${fontSize === "large" ? "text-lg" : ""}`}
                >
                  {audienceLevel === "grandma" &&
                    "This email is trying to trick you into giving away your personal information, like a scammer pretending to be your bank."}
                  {audienceLevel === "student" &&
                    "This is a phishing attack that uses social engineering to steal credentials by impersonating a trusted entity."}
                  {audienceLevel === "it" &&
                    "Sophisticated spear-phishing campaign with domain spoofing and credential harvesting payload detected."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4
              className={`font-semibold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-lg" : ""}`}
            >
              What to do right now:
            </h4>
            <div className="space-y-3">
              {[
                "✅ Delete this email immediately",
                "✅ Don't click any links in the message",
                "✅ Report it to your IT team",
                "✅ Change your password if you clicked anything",
              ].map((action, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 p-3 rounded-lg ${darkMode ? "bg-gray-700" : "bg-gray-50"}`}
                >
                  <span
                    className={`${fontSize === "large" ? "text-lg" : ""} ${darkMode ? "text-gray-300" : "text-gray-700"}`}
                  >
                    {action}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const PasswordPage = () => {
    const [strength, setStrength] = useState(null)

    useEffect(() => {
      const checkPasswordStrength = async () => {
        const result = await getPasswordStrength(password)
        setStrength(result)
      }

      checkPasswordStrength()
    }, [password])

    return (
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1
            className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-4xl" : ""}`}
          >
            Password Strength Checker
          </h1>
          <button
            onClick={() => speakText("Enter your password to check its strength and get tips for improvement.")}
            className={`p-2 rounded-lg ${darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"} hover:opacity-80`}
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="relative">
            <input
              type={passwordVisible ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password to check its strength"
              className={`w-full p-4 pr-12 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-800 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
            />
            <button
              onClick={() => setPasswordVisible(!passwordVisible)}
              className={`absolute right-3 top-1/2 transform -translate-y-1/2 ${darkMode ? "text-gray-400" : "text-gray-600"}`}
            >
              {passwordVisible ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          {strength && (
            <div className="space-y-4">
              <div className={`p-4 rounded-lg ${strength.bg} ${darkMode ? "bg-opacity-20" : ""}`}>
                <div className="flex items-center space-x-2">
                  {strength.level === "weak" && <XCircle className="h-5 w-5 text-red-500" />}
                  {strength.level === "medium" && <AlertTriangle className="h-5 w-5 text-yellow-500" />}
                  {strength.level === "strong" && <CheckCircle className="h-5 w-5 text-green-500" />}
                  <span
                    className={`font-semibold capitalize ${strength.color} ${fontSize === "large" ? "text-lg" : ""}`}
                  >
                    {strength.level} Password
                  </span>
                </div>
              </div>

              {strength.recommendations && (
                <div className={`p-4 rounded-lg ${darkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                  <h3
                    className={`font-semibold mb-3 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-lg" : ""}`}
                  >
                    Tips to improve:
                  </h3>
                  <ul className="space-y-2">
                    {strength.recommendations.map((tip, index) => (
                      <li
                        key={index}
                        className={`flex items-center space-x-2 ${darkMode ? "text-gray-300" : "text-gray-700"} ${fontSize === "large" ? "text-lg" : ""}`}
                      >
                        <span className="text-blue-500">•</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {strength.details && (
                <div className={`p-4 rounded-lg ${darkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                  <h3
                    className={`font-semibold mb-3 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-lg" : ""}`}
                  >
                    Details:
                  </h3>
                  <p
                    className={`${darkMode ? "text-gray-300" : "text-gray-700"} ${fontSize === "large" ? "text-lg" : ""}`}
                  >
                    {strength.details}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    )
  }

  const QuizPage = () => (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1
          className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-4xl" : ""}`}
        >
          Security Knowledge Quiz
        </h1>
        <button
          onClick={() => speakText("Test your cybersecurity knowledge with this interactive quiz.")}
          className={`p-2 rounded-lg ${darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"} hover:opacity-80`}
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      {quizScore === null ? (
        <div
          className={`border rounded-xl p-6 ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
        >
          <div className="mb-6">
            <div
              className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"} mb-2 ${fontSize === "large" ? "text-base" : ""}`}
            >
              Question {currentQuiz + 1} of {quizQuestions.length}
            </div>
            <div className={`w-full bg-gray-200 rounded-full h-2 mb-4 ${darkMode ? "bg-gray-700" : ""}`}>
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${((currentQuiz + 1) / quizQuestions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <h3
            className={`text-xl font-semibold mb-6 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-2xl" : ""}`}
          >
            {quizQuestions[currentQuiz].question}
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleQuizAnswer(true)}
              className={`p-4 rounded-xl border-2 border-green-200 bg-green-50 hover:bg-green-100 text-green-700 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "border-green-600 bg-green-900/20 text-green-400" : ""
              }`}
            >
              ✅ Safe / Yes
            </button>
            <button
              onClick={() => handleQuizAnswer(false)}
              className={`p-4 rounded-xl border-2 border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "border-red-600 bg-red-900/20 text-red-400" : ""
              }`}
            >
              ⚠️ Not Safe / No
            </button>
          </div>
        </div>
      ) : (
        <div
          className={`text-center p-8 border rounded-xl ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
        >
          <Award className={`h-16 w-16 text-yellow-500 mx-auto mb-4`} />
          <h3
            className={`text-2xl font-bold mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-3xl" : ""}`}
          >
            Quiz Complete!
          </h3>
          <p
            className={`text-xl mb-6 ${darkMode ? "text-gray-300" : "text-gray-600"} ${fontSize === "large" ? "text-2xl" : ""}`}
          >
            You scored {quizScore} out of {quizQuestions.length}
          </p>
          <div className="space-x-4">
            <button
              onClick={() => {
                setQuizScore(null)
                setCurrentQuiz(0)
                setCurrentScore(0)
              }}
              className={`bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg px-8 py-4" : ""}`}
            >
              Try Again
            </button>
            <button
              className={`border border-gray-300 px-6 py-3 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-gray-500 ${fontSize === "large" ? "text-lg px-8 py-4" : ""} ${
                darkMode ? "border-gray-600 text-gray-300" : "text-gray-700"
              }`}
            >
              Share Results
            </button>
          </div>
        </div>
      )}
    </div>
  )

  const ReportPage = () => (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h1
          className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-4xl" : ""}`}
        >
          Security Incident Report
        </h1>
        <button
          onClick={() =>
            speakText("Security incident report form. Fill in the details about the security incident you encountered.")
          }
          className={`p-2 rounded-lg ${darkMode ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"} hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue-500`}
          title="Read form instructions"
        >
          <Volume2 className="h-5 w-5" />
        </button>
      </div>

      <form
        className={`border rounded-xl p-6 ${darkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"}`}
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="mb-6">
          <div
            className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"} mb-2 ${fontSize === "large" ? "text-base" : ""}`}
          >
            Step 1 of 4: Basic Information
          </div>
          <div className={`w-full bg-gray-200 rounded-full h-2 ${darkMode ? "bg-gray-700" : ""}`}>
            <div className="bg-blue-600 h-2 rounded-full w-1/4"></div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label
              htmlFor="reporter-name"
              className={`block text-sm font-medium mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              Your Name (Optional)
            </label>
            <input
              id="reporter-name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
              placeholder="Enter your name"
              aria-describedby="name-help"
            />
            <p id="name-help" className={`text-xs mt-1 ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
              This field is optional and will be kept confidential
            </p>
          </div>

          <div>
            <label
              htmlFor="incident-date"
              className={`block text-sm font-medium mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              When did this happen? *
            </label>
            <input
              id="incident-date"
              type="datetime-local"
              value={formData.incident_date}
              onChange={(e) => setFormData({ ...formData, incident_date: e.target.value })}
              required
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="attack-type"
              className={`block text-sm font-medium mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              Attack Type *
            </label>
            <select
              id="attack-type"
              value={formData.attack_type}
              onChange={(e) => setFormData({ ...formData, attack_type: e.target.value })}
              required
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
            >
              <option value="">Select attack type</option>
              <option value="phishing">Phishing Email</option>
              <option value="malware">Malware/Virus</option>
              <option value="data-breach">Data Breach</option>
              <option value="password-attack">Password Attack</option>
              <option value="social-engineering">Social Engineering</option>
              <option value="ransomware">Ransomware</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="description"
              className={`block text-sm font-medium mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              Description of the Incident *
            </label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
            />
          </div>

          <div>
            <label
              htmlFor="evidence"
              className={`block text-sm font-medium mb-2 ${darkMode ? "text-white" : "text-gray-900"} ${fontSize === "large" ? "text-base" : ""}`}
            >
              Evidence (Screenshots, emails, etc.)
            </label>
            <input
              id="evidence"
              type="file"
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt"
              onChange={(e) => setFormData({ ...formData, evidence: e.target.files })}
              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg" : ""} ${
                darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300"
              }`}
            />
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button
            type="button"
            className={`px-6 py-3 border rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg px-8 py-4" : ""} ${
              darkMode
                ? "border-gray-600 text-gray-300 hover:bg-gray-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            💾 Save Draft
          </button>
          <button
            type="submit"
            className={`bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 ${fontSize === "large" ? "text-lg px-8 py-4" : ""}`}
          >
            ➡️ Next Step
          </button>
        </div>
      </form>
    </div>
  )

  const renderCurrentPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage />
      case "explain":
        return <ExplainPage />
      case "password":
        return <PasswordPage />
      case "quiz":
        return <QuizPage />
      case "report":
        return <ReportPage />
      default:
        return <HomePage />
    }
  }

  return (
    <div
      className={`min-h-screen transition-colors ${
        darkMode
          ? `bg-gray-900 ${highContrast ? "text-white" : "text-gray-100"}`
          : `bg-gray-50 ${highContrast ? "text-black" : "text-gray-900"}`
      } ${fontSize === "large" ? "text-lg" : "text-base"}`}
      lang={language}
    >
      <div className="sr-only">
        <h1>CyberSafe - Cyberattack Explainer Tool</h1>
        <p>An accessible tool to understand and learn about cybersecurity threats in simple language</p>
      </div>

      <Navigation />

      {menuOpen && (
        <div
          className={`md:hidden fixed inset-0 z-40 ${darkMode ? "bg-gray-900" : "bg-white"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="pt-20 px-4">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setCurrentPage(id)
                  setMenuOpen(false)
                }}
                className={`w-full flex items-center space-x-3 px-4 py-4 text-left rounded-lg mb-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  currentPage === id
                    ? darkMode
                      ? "bg-blue-600 text-white"
                      : "bg-blue-100 text-blue-700"
                    : darkMode
                      ? "text-gray-300 hover:bg-gray-800"
                      : "text-gray-700 hover:bg-gray-100"
                } ${fontSize === "large" ? "text-lg" : ""}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" role="main">
        {renderCurrentPage()}
      </main>

      {(isListening || isSpeaking) && (
        <div
          className={`fixed top-20 right-4 p-4 rounded-lg shadow-lg ${
            darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-900"
          } border z-50`}
          role="status"
          aria-live="polite"
        >
          {isListening && (
            <div className="flex items-center space-x-2">
              <Mic className="h-5 w-5 text-red-500 animate-pulse" />
              <span>Listening...</span>
            </div>
          )}
          {isSpeaking && (
            <div className="flex items-center space-x-2">
              <Volume2 className="h-5 w-5 text-blue-500 animate-pulse" />
              <span>Speaking...</span>
            </div>
          )}
        </div>
      )}

      <footer
        className={`mt-16 py-8 border-t ${darkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}
        role="contentinfo"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className={`${darkMode ? "text-gray-300" : "text-gray-600"} ${fontSize === "large" ? "text-lg" : ""}`}>
              CyberSafe - Making cybersecurity accessible for everyone
            </p>
            <div className="mt-4 flex justify-center space-x-4 text-sm">
              <button
                onClick={() =>
                  speakText(
                    "For help with this application, contact our support team or use the accessibility features in the top navigation bar.",
                  )
                }
                className={`${darkMode ? "text-gray-400 hover:text-gray-300" : "text-gray-500 hover:text-gray-700"} focus:outline-none focus:underline`}
              >
                🔊 Accessibility Help
              </button>
              <span className={`${darkMode ? "text-gray-600" : "text-gray-300"}`}>|</span>
              <span className={`${darkMode ? "text-gray-400" : "text-gray-500"}`}>Keyboard navigation supported</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default CyberattackExplainerTool
