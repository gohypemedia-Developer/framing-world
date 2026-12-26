"use client"

import { useId, useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

export type AccordionSpecItem = {
  label: string
  value: string
}

export function MachineSpecAccordion({
  specs,
  capabilities,
  officialUrl,
  machineName,
}: {
  specs: AccordionSpecItem[]
  capabilities: string[]
  officialUrl: string
  machineName: string
}) {
  const [open, setOpen] = useState(false)
  const panelId = useId()

  return (
    <div className="mt-6 border-t border-brand-sand">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={panelId}
        className="group flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[13px] font-medium uppercase tracking-[0.14em] text-black transition-colors hover:text-brand-cta"
      >
        <span>{open ? "Hide" : "Full"} Specifications</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-ink-600 transition-transform duration-300 ease-out group-hover:text-brand-cta motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        id={panelId}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-5">
            <dl className="divide-y divide-brand-sand/70 border-y border-brand-sand/70">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[155px_1fr] sm:gap-4"
                >
                  <dt className="text-[12px] font-medium uppercase tracking-[0.08em] text-ink-600">
                    {spec.label}
                  </dt>
                  <dd className="text-[14px] leading-[1.5] text-black">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink-600">
                Supported Materials &amp; Applications
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {capabilities.map((cap) => (
                  <span
                    key={cap}
                    className="rounded-full border border-brand-sand bg-brand-cream px-3 py-1 text-[12px] font-normal text-black"
                  >
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-swap mt-5 text-[12px] font-medium uppercase tracking-[0.12em] text-ink-700 hover:text-brand-cta"
              data-underlined
            >
              Manufacturer datasheet — {machineName} ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
