import type { Metadata } from "next"

import { StudioServices } from "@/components/home/StudioServices"
import { STUDIO_SERVICES } from "@/lib/services"

export const metadata: Metadata = {
  title: "Framing & Printing Services in Delhi | Framing World",
  description:
    "Printing, Premium Gold Printing, custom mount boards, canvas stretchers, Diasec and face mounting, and mount cutting from Framing World's Delhi studio.",
  alternates: { canonical: "/services" },
}

export default function ServicesPage() {
  return (
    <main className="flex-1 bg-white">
      <StudioServices services={STUDIO_SERVICES} full variant="editorial" />
    </main>
  )
}
