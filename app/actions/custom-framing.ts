"use server"

import { revalidatePath } from "next/cache"

import { framingSettingsSchema } from "@/lib/custom-framing"
import { framingProcessSchema } from "@/lib/framing-process"
import { assertPermission, permissionErrorMessage } from "@/lib/server/dal/auth"
import { saveFramingProcess, saveFramingSettings } from "@/lib/server/dal/custom-framing"

export type CustomFramingActionResult = { success: true } | { success: false; message: string }

export async function saveCustomFramingAction(input: unknown): Promise<CustomFramingActionResult> {
  try {
    const user = await assertPermission("products.manage")
    const raw = (input ?? {}) as { settings?: unknown; process?: unknown }
    const settings = framingSettingsSchema.safeParse(raw.settings)
    if (!settings.success) {
      return { success: false, message: settings.error.issues[0]?.message ?? "Check the framing settings." }
    }
    const process = framingProcessSchema.safeParse(raw.process)
    if (!process.success) {
      const issue = process.error.issues[0]
      return { success: false, message: issue ? `Video ${Number(issue.path[1] ?? 0) + 1}: ${issue.message}` : "Check the videos." }
    }

    await Promise.all([
      saveFramingSettings(settings.data, user.id),
      saveFramingProcess(process.data, user.id),
    ])

    revalidatePath("/products/custom-mount-board")
    revalidatePath("/products/custom-stretcher")
    revalidatePath("/pages/process-of-framing")
    revalidatePath("/")
    revalidatePath("/dashboard/products/custom-framing")
    return { success: true }
  } catch (error) {
    console.error("[custom-framing] save failed", error)
    return { success: false, message: permissionErrorMessage(error) ?? "Could not save. Please try again." }
  }
}
