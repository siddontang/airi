export * from './schema'
export * from './connection'
export * from './memory'

import { createDrizzle, type TiDBConfig } from './connection'
import { MemoryDriver } from './memory'

/**
 * Create a fully initialized memory driver connected to TiDB Cloud.
 *
 * @example
 * ```ts
 * const memory = await createMemoryDriver({
 *   host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
 *   port: 4000,
 *   user: 'xxx.root',
 *   password: 'your-password',
 *   database: 'airi',
 * })
 *
 * await memory.insertMessage({
 *   platform: 'twitch',
 *   fromId: 'user123',
 *   fromName: 'viewer',
 *   inChatId: 'stream-chat',
 *   content: 'Hello AIRI!',
 *   contentVector1536: [0.1, 0.2, ...],
 * })
 *
 * const similar = await memory.searchSimilarMessages(queryVector, 5)
 * ```
 */
export async function createMemoryDriver(config?: TiDBConfig) {
  const db = await createDrizzle(config)
  return new MemoryDriver(db)
}
