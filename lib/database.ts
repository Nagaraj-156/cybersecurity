let pool: any = null

export function getDbPool() {
  if (!pool) {
    // Check if we're in a development environment without database
    if (!process.env.DATABASE_URL) {
      console.warn("DATABASE_URL not found. Database operations will be mocked.")
      return null
    }

    try {
      const { Pool } = require("pg")
      pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      })
    } catch (error) {
      console.error("Failed to initialize database pool:", error)
      return null
    }
  }
  return pool
}

// Database query helper with fallback
export async function query(text: string, params?: any[]) {
  const pool = getDbPool()

  if (!pool) {
    console.warn("Database not available, returning mock data")
    return { rows: [] }
  }

  const client = await pool.connect()
  try {
    const result = await client.query(text, params)
    return result
  } catch (error) {
    console.error("Database query error:", error)
    return { rows: [] }
  } finally {
    client.release()
  }
}

// Transaction helper with fallback
export async function transaction<T>(callback: (client: any) => Promise<T>): Promise<T | null> {
  const pool = getDbPool()

  if (!pool) {
    console.warn("Database not available for transaction")
    return null
  }

  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    const result = await callback(client)
    await client.query("COMMIT")
    return result
  } catch (error) {
    await client.query("ROLLBACK")
    console.error("Transaction error:", error)
    throw error
  } finally {
    client.release()
  }
}
