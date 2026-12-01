import "server-only"

import { cache } from "react"

import {
  DEFAULT_FRAMING_SETTINGS,
  parseFramingSettings,
  type FramingSettings,
} from "@/lib/custom-framing"
import {
  DEFAULT_FRAMING_PROCESS,
  FRAMING_PROCESS_KEY,
  parseFramingProcess,
  type FramingProcessContent,
} from "@/lib/framing-process"
import { getPrisma } from "@/lib/server/db"

export const FRAMING_SETTINGS_KEY = "custom-framing"

async function readKey(key: string): Promise<unknown> {
  const row = await getPrisma().siteContent.findUnique({ where: { key }, select: { value: true } })
  return row?.value ?? null
}

/**
 * Rates, size limits and support rules for the custom mount board and
 * stretcher calculators. The storefront falls back to the defaults (which
 * quote rather than sell) if the database is unreachable; checkout never does.
 */
export const getFramingSettings = cache(async (): Promise<FramingSettings> => {
  try {
    const value = await readKey(FRAMING_SETTINGS_KEY)
    return value ? parseFramingSettings(value) : DEFAULT_FRAMING_SETTINGS
  } catch (error) {
    console.error("[custom-framing] falling back to defaults", error)
    return DEFAULT_FRAMING_SETTINGS
  }
})

/** Strict read for pricing an order: a database error must fail the checkout. */
export async function getFramingSettingsForCheckout(): Promise<FramingSettings> {
  const value = await readKey(FRAMING_SETTINGS_KEY)
  return value ? parseFramingSettings(value) : DEFAULT_FRAMING_SETTINGS
}

export async function saveFramingSettings(settings: FramingSettings, userId: string) {
  await getPrisma().siteContent.upsert({
    where: { key: FRAMING_SETTINGS_KEY },
    create: { key: FRAMING_SETTINGS_KEY, value: settings, updatedById: userId },
    update: { value: settings, updatedById: userId },
  })
}

export const getFramingProcess = cache(async (): Promise<FramingProcessContent> => {
  try {
    const value = await readKey(FRAMING_PROCESS_KEY)
    return value ? parseFramingProcess(value) : DEFAULT_FRAMING_PROCESS
  } catch (error) {
    console.error("[framing-process] falling back to defaults", error)
    return DEFAULT_FRAMING_PROCESS
  }
})

export async function saveFramingProcess(content: FramingProcessContent, userId: string) {
  await getPrisma().siteContent.upsert({
    where: { key: FRAMING_PROCESS_KEY },
    create: { key: FRAMING_PROCESS_KEY, value: content, updatedById: userId },
    update: { value: content, updatedById: userId },
  })
}
