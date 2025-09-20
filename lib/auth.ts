import { cookies } from "next/headers"
import { UserModel, type User } from "./models/user"

// Simple JWT-like token implementation for Next.js compatibility
const JWT_SECRET = process.env.JWT_SECRET || "cybersafe-default-secret-change-in-production"

interface TokenPayload {
  userId: number
  email: string
  name: string
  exp: number
}

export interface AuthSession {
  user: User
  token: string
}

export class AuthService {
  static generateToken(user: User): string {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      name: user.name,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    }

    // Simple base64 encoding for development - in production, use proper JWT
    const tokenData = JSON.stringify(payload)
    const token = Buffer.from(tokenData).toString("base64")

    return token
  }

  static verifyToken(token: string): TokenPayload | null {
    try {
      const tokenData = Buffer.from(token, "base64").toString("utf-8")
      const payload: TokenPayload = JSON.parse(tokenData)

      // Check if token is expired
      if (payload.exp < Math.floor(Date.now() / 1000)) {
        return null
      }

      return payload
    } catch (error) {
      console.error("Token verification error:", error)
      return null
    }
  }

  static async getCurrentUser(): Promise<User | null> {
    try {
      const cookieStore = cookies()
      const token = cookieStore.get("auth-token")?.value

      if (!token) return null

      const decoded = this.verifyToken(token)
      if (!decoded) return null

      const user = await UserModel.findById(decoded.userId)
      return user
    } catch (error) {
      console.error("Error getting current user:", error)
      return null
    }
  }

  static setAuthCookie(token: string) {
    const cookieStore = cookies()
    cookieStore.set("auth-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    })
  }

  static clearAuthCookie() {
    const cookieStore = cookies()
    cookieStore.delete("auth-token")
  }
}
