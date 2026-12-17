import "server-only"

import { PrismaPg } from "@prisma/adapter-pg"

import { PrismaClient } from "@/generated/prisma/client"
import { getDatabaseEnv } from "@/lib/server/env"

const SCHEMA_VERSION = "2026-12-17-v4-blog-management"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  schemaVersion?: string
}

if (globalForPrisma.schemaVersion !== SCHEMA_VERSION) {
  globalForPrisma.prisma = undefined
  globalForPrisma.schemaVersion = SCHEMA_VERSION
}

let prisma = globalForPrisma.prisma

function withExplicitSslMode(connectionString: string) {
  try {
    const parsed = new URL(connectionString)
    const sslmode = parsed.searchParams.get("sslmode")
    if (
      sslmode &&
      ["prefer", "require", "verify-ca"].includes(sslmode) &&
      !parsed.searchParams.has("uselibpqcompat")
    ) {
      parsed.searchParams.set("sslmode", "verify-full")
      return parsed.toString()
    }
  } catch {
    // Keep original string if it is not a standard URL.
  }
  return connectionString
}

function createPrismaClient() {
  const { DATABASE_URL } = getDatabaseEnv()
  const adapter = new PrismaPg({
    connectionString: withExplicitSslMode(DATABASE_URL),
    connectionTimeoutMillis: 20_000,
    max: 10,
  })

  return new PrismaClient({ adapter })
}

export function getPrisma() {
  if (!prisma || !("notification" in prisma) || !("blogPost" in prisma)) {
    prisma = createPrismaClient()
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = prisma
    }
  }

  return prisma
}
