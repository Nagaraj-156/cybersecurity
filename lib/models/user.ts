import { query } from "../database"
import bcrypt from "bcryptjs"

export interface User {
  id: number
  email: string
  name: string
  preferred_language: string
  created_at: Date
  updated_at: Date
}

export interface CreateUserData {
  email: string
  password: string
  name: string
  preferred_language?: string
}

export class UserModel {
  static async create(userData: CreateUserData): Promise<User> {
    const { email, password, name, preferred_language = "en" } = userData
    const password_hash = await bcrypt.hash(password, 12)

    const result = await query(
      `INSERT INTO users (email, password_hash, name, preferred_language) 
       VALUES ($1, $2, $3, $4) 
       RETURNING id, email, name, preferred_language, created_at, updated_at`,
      [email, password_hash, name, preferred_language],
    )

    return result.rows[0]
  }

  static async findByEmail(email: string): Promise<User | null> {
    const result = await query(
      "SELECT id, email, name, preferred_language, created_at, updated_at FROM users WHERE email = $1",
      [email],
    )

    return result.rows[0] || null
  }

  static async findById(id: number): Promise<User | null> {
    const result = await query(
      "SELECT id, email, name, preferred_language, created_at, updated_at FROM users WHERE id = $1",
      [id],
    )

    return result.rows[0] || null
  }

  static async verifyPassword(email: string, password: string): Promise<User | null> {
    const result = await query(
      "SELECT id, email, password_hash, name, preferred_language, created_at, updated_at FROM users WHERE email = $1",
      [email],
    )

    if (!result.rows[0]) return null

    const user = result.rows[0]
    const isValid = await bcrypt.compare(password, user.password_hash)

    if (!isValid) return null

    // Return user without password_hash
    const { password_hash, ...userWithoutPassword } = user
    return userWithoutPassword
  }

  static async updateLanguage(userId: number, language: string): Promise<void> {
    await query("UPDATE users SET preferred_language = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2", [
      language,
      userId,
    ])
  }
}
