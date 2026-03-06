import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'
import * as schema from './schema'

export interface TiDBConfig {
  /** Full connection URL: mysql://user:pass@host:port/db?ssl=... */
  url?: string
  /** Individual connection params (used if url is not provided) */
  host?: string
  port?: number
  user?: string
  password?: string
  database?: string
}

/**
 * Resolve config from explicit params or environment variables.
 */
function resolveConfig(config?: TiDBConfig) {
  const url = config?.url || process.env.DATABASE_URL || process.env.TIDB_URL

  if (url) {
    return { uri: url }
  }

  return {
    host: config?.host || process.env.TIDB_HOST || 'localhost',
    port: config?.port || Number(process.env.TIDB_PORT) || 4000,
    user: config?.user || process.env.TIDB_USER || 'root',
    password: config?.password || process.env.TIDB_PASSWORD || '',
    database: config?.database || process.env.TIDB_DATABASE || 'airi',
  }
}

/**
 * Create a mysql2 connection pool configured for TiDB Cloud.
 * TiDB Cloud Serverless requires TLS.
 */
export async function createPool(config?: TiDBConfig) {
  const resolved = resolveConfig(config)

  if ('uri' in resolved) {
    return mysql.createPool({
      uri: resolved.uri,
      ssl: { rejectUnauthorized: true },
      connectionLimit: 10,
    })
  }

  return mysql.createPool({
    host: resolved.host,
    port: resolved.port,
    user: resolved.user,
    password: resolved.password,
    database: resolved.database,
    ssl: { rejectUnauthorized: true },
    connectionLimit: 10,
  })
}

/**
 * Create a Drizzle ORM instance connected to TiDB Cloud.
 */
export async function createDrizzle(config?: TiDBConfig) {
  const pool = await createPool(config)
  return drizzle(pool, { schema, mode: 'default' })
}

export type TiDBDrizzle = Awaited<ReturnType<typeof createDrizzle>>
