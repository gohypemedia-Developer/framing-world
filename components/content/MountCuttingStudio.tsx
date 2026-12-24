"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Check, Copy, MessageCircle, Pencil, Phone } from "lucide-react"

const DISPLAY_PHONE = "+91 98180 40566"
const TEL_HREF = "tel:+919818040566"
const WA_BASE = "https://wa.me/919818040566"

type Unit = "in" | "cm"
type BoardKey = "af" | "sm" | "ro"
type DeliveryMode = "deliver" | "collect"

type BoardSpec = {
  key: BoardKey
  name: string
  description: string
  thicknesses: string[]
  core: string
  colors: Array<{ name: string; hex: string }>
}

const PLY_LABELS: Record<string, string> = {
  "1.4": "4-ply",
  "2": "6-ply",
  "3": "8-ply",
}

const BOARDS: Record<BoardKey, BoardSpec> = {
  af: {
    key: "af",
    name: "Acid Free",
    description: "Acid-free board for everyday framing. 13 colours.",
    thicknesses: ["1.4", "2"],
    core: "#f3efe4",
    colors: [
      { name: "Off White", hex: "#ece7da" },
      { name: "Cream", hex: "#efe2c6" },
      { name: "Custard", hex: "#ead48f" },
      { name: "White", hex: "#f8f7f2" },
      { name: "Beige", hex: "#d8c6a6" },
      { name: "Mustard", hex: "#c79a33" },
      { name: "Yellow", hex: "#e6c234" },
      { name: "Red", hex: "#b0272b" },
      { name: "Maroon", hex: "#6a1f27" },
      { name: "Green", hex: "#2f5a3a" },
      { name: "Light Blue", hex: "#a7c2da" },
      { name: "Navy Blue", hex: "#1f2b4a" },
      { name: "Black", hex: "#1c1c1c" },
    ],
  },
  sm: {
    key: "sm",
    name: "Standard Museum",
    description: "Museum-grade board for archival work. White and off white.",
    thicknesses: ["3"],
    core: "#f3efe4",
    colors: [
      { name: "White", hex: "#faf9f5" },
      { name: "Off White", hex: "#eeeadf" },
    ],
  },
  ro: {
    key: "ro",
    name: "Rising Optimum Museum",
    description: "Our top-tier museum board, bright white throughout.",
    thicknesses: ["1.4", "3"],
    core: "#fbfaf7",
    colors: [{ name: "White", hex: "#fbfaf7" }],
  },
}

const CUSTOM_MOUNT_CARDS = [
  {
    title: "Circle, oval & arch openings",
    description: "Round, oval, arched, octagonal or rounded-corner windows.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x="1" y="1" width="62" height="46" fill="#efe2c6" />
        <ellipse cx="22" cy="24" rx="11" ry="15" fill="#fff" stroke="#c5272d" />
        <circle cx="46" cy="24" r="10" fill="#fff" stroke="#c5272d" />
      </svg>
    ),
  },
  {
    title: "Collage mounts",
    description: "Several openings in one mount, in any sizes and layout.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x="1" y="1" width="62" height="46" fill="#ece7da" />
        <rect x="8" y="9" width="14" height="30" fill="#fff" stroke="#c5272d" />
        <rect x="26" y="9" width="14" height="30" fill="#fff" stroke="#c5272d" />
        <rect x="44" y="9" width="12" height="30" fill="#fff" stroke="#c5272d" />
      </svg>
    ),
  },
  {
    title: "Double & layered mounts",
    description: "Two or more boards with a fine line of colour around the picture.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x="1" y="1" width="62" height="46" fill="#ece7da" />
        <rect x="16" y="8" width="32" height="32" fill="#1c1c1c" />
        <rect x="19" y="11" width="26" height="26" fill="#fff" stroke="#c5272d" />
      </svg>
    ),
  },
  {
    title: "V-grooves",
    description: "A fine decorative line cut into the board around the opening.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x="1" y="1" width="62" height="46" fill="#ece7da" />
        <rect x="12" y="6" width="40" height="36" fill="none" stroke="#9c958a" strokeWidth="0.8" />
        <rect x="18" y="12" width="28" height="24" fill="#fff" stroke="#c5272d" />
      </svg>
    ),
  },
  {
    title: "Bevel or straight cut",
    description: "Window edges at a 45° or 40° bevel, or straight at 90°.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <path d="M4 14h22l10 20H4z" fill="#ece7da" />
        <path d="M26 14l10 20" stroke="#c5272d" strokeWidth="2" />
        <path d="M42 14h18v20H42z" fill="#ece7da" />
        <path d="M42 14v20" stroke="#c5272d" strokeWidth="2" />
      </svg>
    ),
  },
  {
    title: "Your own shape",
    description: "Send us an SVG, PLT or DXF outline and we'll cut it to size.",
    svg: (
      <svg viewBox="0 0 64 48" className="h-12 w-16" aria-hidden="true">
        <rect x="1" y="1" width="62" height="46" fill="#ece7da" />
        <path d="M32 8l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#fff" stroke="#c5272d" />
      </svg>
    ),
  },
]

function trimNum(value: number, decimals: number) {
  return String(Number(value.toFixed(decimals)))
}

function parsePositiveMm(raw: string, unit: Unit) {
  const value = Number.parseFloat(raw)
  if (!Number.isFinite(value) || value <= 0) return 0
  return value * (unit === "cm" ? 10 : 25.4)
}

function formatSingle(mm: number, unit: Unit) {
  return unit === "cm" ? `${trimNum(mm / 10, 1)} cm` : `${trimNum(mm / 25.4, 2)}″`
}

function formatPair(wMm: number, hMm: number, unit: Unit) {
  return unit === "cm"
    ? `${trimNum(wMm / 10, 1)} × ${trimNum(hMm / 10, 1)} cm`
    : `${trimNum(wMm / 25.4, 2)} × ${trimNum(hMm / 25.4, 2)} in`
}

export function MountCuttingStudio() {
  const [unit, setUnit] = useState<Unit>("in")
  const [iw, setIw] = useState("8")
  const [ih, setIh] = useState("10")
  const [ow, setOw] = useState("12")
  const [oh, setOh] = useState("14")

  const [boardKey, setBoardKey] = useState<BoardKey>("af")
  const [thickness, setThickness] = useState<Record<BoardKey, string>>({
    af: "1.4",
    sm: "3",
    ro: "1.4",
  })
  const [colorIndex, setColorIndex] = useState<Record<BoardKey, number>>({
    af: 0,
    sm: 0,
    ro: 0,
  })

  // SVG stage dimensions
  const stageRef = useRef<HTMLDivElement>(null)
  const [stageSize, setStageSize] = useState({ width: 500, height: 500 })

  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => {
      setStageSize({
        width: el.clientWidth || 500,
        height: el.clientHeight || 500,
      })
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Enquiry form state
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState("")
  const [qty, setQty] = useState("1")
  const [delivery, setDelivery] = useState<DeliveryMode>("deliver")
  const [pincode, setPincode] = useState("")
  const [city, setCity] = useState("")
  const [notes, setNotes] = useState("")
  const [formError, setFormError] = useState("")
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const nameInputRef = useRef<HTMLInputElement>(null)
  const phoneInputRef = useRef<HTMLInputElement>(null)
  const pinInputRef = useRef<HTMLInputElement>(null)
  const iwInputRef = useRef<HTMLInputElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)

  const activeBoard = BOARDS[boardKey]
  const activeThickness = thickness[boardKey] || activeBoard.thicknesses[0]
  const activeColor = activeBoard.colors[colorIndex[boardKey]] ?? activeBoard.colors[0]

  const iwMm = parsePositiveMm(iw, unit)
  const ihMm = parsePositiveMm(ih, unit)
  const owMm = parsePositiveMm(ow, unit)
  const ohMm = parsePositiveMm(oh, unit)

  const sizesValid = iwMm > 0 && ihMm > 0 && owMm > 0 && ohMm > 0
  const bx = (owMm - iwMm) / 2
  const by = (ohMm - ihMm) / 2
  const bordersValid = sizesValid && bx > 0 && by > 0

  const sizeWarning = useMemo(() => {
    if (!sizesValid) return "Enter both the inner and outer sizes."
    if (bx <= 0 || by <= 0) return "The outer size must be bigger than the opening."
    if (Math.min(bx, by) < 12) {
      return "A border under ½ in (12 mm) is very thin — we suggest at least 1 in (25 mm)."
    }
    return ""
  }, [sizesValid, bx, by])

  const handleUnitChange = (nextUnit: Unit) => {
    if (nextUnit === unit) return
    const factor = nextUnit === "cm" ? 2.54 : 1 / 2.54
    const decimals = nextUnit === "cm" ? 1 : 3
    const convert = (raw: string) => {
      const parsed = Number.parseFloat(raw)
      return Number.isFinite(parsed) ? trimNum(parsed * factor, decimals) : raw
    }
    setIw(convert(iw))
    setIh(convert(ih))
    setOw(convert(ow))
    setOh(convert(oh))
    setUnit(nextUnit)
  }

  // SVG viewBox & scale geometry
  const previewGeometry = useMemo(() => {
    if (!bordersValid) return null
    const W = stageSize.width
    const H = stageSize.height
    const k = Math.min((W - 90) / owMm, (H - 90) / ohMm)
    if (!Number.isFinite(k) || k <= 0) return null
    const K = 1 / k
    const x0 = -(W / k - owMm) / 2
    const y0 = -(H / k - ohMm) / 2
    const bevel = Number(activeThickness) || 1.4
    const fs = 12 * K
    return {
      viewBox: `${x0} ${y0} ${W / k} ${H / k}`,
      K,
      bevel,
      fs,
      titleSize: Math.max(11 * K, Math.min(iwMm, ihMm) * 0.07),
      subSize: Math.max(10 * K, Math.min(iwMm, ihMm) * 0.055),
      blur: Math.max(owMm, ohMm) * 0.012,
    }
  }, [bordersValid, stageSize, owMm, ohMm, iwMm, ihMm, activeThickness])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedName = fullName.trim()
    const trimmedPhone = phone.trim()
    const trimmedPin = pincode.trim()

    if (!bordersValid) {
      setFormError("Please check the inner and outer sizes above.")
      iwInputRef.current?.focus()
      return
    }
    if (!trimmedName) {
      setFormError("Please add your name.")
      nameInputRef.current?.focus()
      return
    }
    if ((trimmedPhone.match(/\d/g) || []).length < 10) {
      setFormError("Please add a 10-digit mobile number.")
      phoneInputRef.current?.focus()
      return
    }
    if (delivery === "deliver" && !trimmedPin) {
      setFormError("Please add your pincode so we can work out delivery.")
      pinInputRef.current?.focus()
      return
    }

    setFormError("")
    setCopied(false)

    const count = Math.max(1, Number.parseInt(qty, 10) || 1)
    const trimmedEmail = email.trim()
    const trimmedCity = city.trim()
    const trimmedNotes = notes.trim()

    const message = [
      "Framing World — mount enquiry",
      "",
      `Name: ${trimmedName}`,
      `Mobile: ${trimmedPhone}`,
      ...(trimmedEmail ? [`Email: ${trimmedEmail}`] : []),
      delivery === "deliver"
        ? `Delivery to: ${trimmedPin}${trimmedCity ? `, ${trimmedCity}` : ""}`
        : "Collect from studio",
      "",
      `Mount board: ${activeBoard.name}, ${activeThickness} mm (${PLY_LABELS[activeThickness]}), ${activeColor.name}`,
      `Opening (inner): ${formatPair(iwMm, ihMm, unit)}`,
      `Outer size: ${formatPair(owMm, ohMm, unit)}`,
      `Quantity: ${count}`,
      ...(trimmedNotes ? ["", `Notes: ${trimmedNotes}`] : []),
      "",
      "Please share the mount and delivery charges.",
    ].join("\n")

    const waUrl = `${WA_BASE}?text=${encodeURIComponent(message)}`
    setSubmittedMsg(message)
    window.open(waUrl, "_blank", "noopener,noreferrer")
    requestAnimationFrame(() => {
      doneRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    })
  }

  const handleCopy = async () => {
    if (!submittedMsg) return
    try {
      await navigator.clipboard.writeText(submittedMsg)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const stepValue = unit === "cm" ? "0.1" : "0.125"

  return (
    <div className="bg-white text-[#2c2d30]">
      {/* Section Header & Direct Enquiry Bar */}
      <section className="w-full px-4 pt-10 pb-5 sm:px-6 lg:px-10 lg:pt-14 xl:px-14">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e3e1dd] pb-6">
          <div>
            <h1 className="font-heading text-[28px] font-medium leading-[1.1] text-[#2c2d30] sm:text-[38px] lg:text-[44px]">
              Mount cutting, made to your size
            </h1>
            <p className="mt-2.5 max-w-[640px] text-[15px] leading-[1.55] text-[#6c6d71] sm:text-[17px]">
              Tell us the opening you need and the outer size of the mount, choose your board, and
              send us an enquiry. We&apos;ll reply with the mount and delivery charges.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={TEL_HREF}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#2c2d30] bg-white px-4 py-2 text-[14px] font-medium text-[#2c2d30] transition-colors hover:bg-[#f6f5f3]"
            >
              <Phone className="size-4" />
              <span>Call {DISPLAY_PHONE}</span>
            </a>
            <a
              href={`${WA_BASE}?text=${encodeURIComponent(
                "Hello Framing World, I'd like to ask about mount cutting.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1f7a4d] px-4 py-2 text-[14px] font-medium text-white transition-opacity hover:opacity-90"
            >
              <MessageCircle className="size-4" />
              <span>WhatsApp us</span>
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Mount Planner + To-Scale Preview */}
      <section
        aria-label="Plan your mount"
        className="grid w-full grid-cols-1 items-start gap-7 px-4 pb-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:px-10 lg:pb-14 xl:px-14"
      >
        {/* Controls Card */}
        <div className="rounded-[14px] border border-[#e3e1dd] bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-heading text-[24px] font-medium leading-tight text-[#2c2d30]">
              Your mount
            </h3>
            <div
              role="radiogroup"
              aria-label="Units"
              className="inline-flex overflow-hidden rounded-full border border-[#e3e1dd]"
            >
              {(["in", "cm"] as const).map((u) => (
                <button
                  key={u}
                  type="button"
                  role="radio"
                  aria-checked={unit === u}
                  onClick={() => handleUnitChange(u)}
                  className={`min-h-[40px] cursor-pointer px-4 py-2 text-[14px] transition-colors ${unit === u
                    ? "bg-[#36373a] text-white"
                    : "bg-white text-[#2c2d30] hover:bg-[#f6f5f3]"
                    }`}
                >
                  {u === "in" ? "Inches" : "cm"}
                </button>
              ))}
            </div>
          </div>

          <h4 className="mt-5 text-[16px] font-semibold text-[#2c2d30]">
            Inner size — the opening
          </h4>
          <p className="mt-0.5 mb-2 text-[14px] text-[#6c6d71]">
            The window your picture shows through. Keep it a little smaller than the picture so its
            edges stay hidden.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
              <span>Width</span>
              <input
                ref={iwInputRef}
                type="number"
                inputMode="decimal"
                min="0"
                step={stepValue}
                value={iw}
                onChange={(e) => setIw(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
              />
            </label>
            <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
              <span>Height</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step={stepValue}
                value={ih}
                onChange={(e) => setIh(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
              />
            </label>
          </div>

          <h4 className="mt-5 text-[16px] font-semibold text-[#2c2d30]">
            Outer size — the whole mount
          </h4>
          <p className="mt-0.5 mb-2 text-[14px] text-[#6c6d71]">
            Usually the inside size of your frame. The opening is placed in the centre.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
              <span>Width</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step={stepValue}
                value={ow}
                onChange={(e) => setOw(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
              />
            </label>
            <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
              <span>Height</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                step={stepValue}
                value={oh}
                onChange={(e) => setOh(e.target.value)}
                className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
              />
            </label>
          </div>

          <h4 className="mt-5 mb-2 text-[16px] font-semibold text-[#2c2d30]">
            Type of mount board
          </h4>
          <div className="grid gap-2" role="radiogroup" aria-label="Type of mount board">
            {Object.values(BOARDS).map((board) => {
              const checked = board.key === boardKey
              return (
                <button
                  key={board.key}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setBoardKey(board.key)}
                  className={`grid cursor-pointer gap-0.5 rounded-[12px] border p-3.5 text-left transition ${checked
                    ? "border-[#c5272d] ring-1 ring-[#c5272d]"
                    : "border-[#e3e1dd] hover:border-[#2c2d30]/40"
                    }`}
                >
                  <span className="text-[17px] font-medium text-[#2c2d30]">{board.name}</span>
                  <span className="text-[14px] text-[#6c6d71]">{board.description}</span>
                  <span className="text-[13px] text-[#6c6d71]">
                    {board.thicknesses.map((x) => `${x} mm · ${PLY_LABELS[x]}`).join("  /  ")}
                  </span>
                </button>
              )
            })}
          </div>

          <h4 className="mt-5 mb-2 text-[16px] font-semibold text-[#2c2d30]">Thickness</h4>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Thickness">
            {activeBoard.thicknesses.map((th) => {
              const checked = th === activeThickness
              return (
                <button
                  key={th}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => setThickness((prev) => ({ ...prev, [boardKey]: th }))}
                  className={`cursor-pointer rounded-[12px] border px-4 py-2 text-center transition ${checked
                    ? "border-[#c5272d] ring-1 ring-[#c5272d]"
                    : "border-[#e3e1dd] hover:border-[#2c2d30]/40"
                    }`}
                >
                  <span className="block text-[16px] font-medium text-[#2c2d30]">{th} mm</span>
                  <span className="block text-[13px] text-[#6c6d71]">{PLY_LABELS[th]}</span>
                </button>
              )
            })}
          </div>

          <h4 className="mt-5 mb-2 text-[16px] font-semibold text-[#2c2d30]">Colour</h4>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
            {activeBoard.colors.map((color, idx) => {
              const checked = idx === (colorIndex[boardKey] ?? 0)
              return (
                <button
                  key={color.name}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  aria-label={color.name}
                  title={color.name}
                  onClick={() => setColorIndex((prev) => ({ ...prev, [boardKey]: idx }))}
                  style={{ backgroundColor: color.hex }}
                  className={`size-[42px] cursor-pointer rounded-[8px] border border-black/20 transition ${checked ? "ring-2 ring-[#c5272d] ring-offset-2" : ""
                    }`}
                />
              )
            })}
          </div>
          <p className="mt-2 text-[14px] text-[#6c6d71]">
            {activeColor.name} · {activeBoard.name} {activeThickness} mm (
            {PLY_LABELS[activeThickness]})
          </p>
        </div>

        {/* Live To-Scale Preview */}
        <div className="order-first lg:sticky lg:top-24 lg:order-none">
          <div
            ref={stageRef}
            className="relative aspect-[4/3] max-h-[70vh] w-full rounded-[14px] border border-[#e3e1dd] bg-[radial-gradient(ellipse_at_50%_30%,#fff_0%,#f7f6f4_60%,#eceae6_100%)] lg:aspect-square"
          >
            {previewGeometry ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-label="To-scale preview of your mount"
                viewBox={previewGeometry.viewBox}
                className="absolute inset-0 size-full"
              >
                <defs>
                  <filter id="fw-mount-sh" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation={previewGeometry.blur} />
                  </filter>
                  <linearGradient id="fw-mount-ph" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#f1efea" />
                    <stop offset="1" stopColor="#dcd7ce" />
                  </linearGradient>
                </defs>
                <g>
                  <rect
                    x={owMm * 0.006}
                    y={ohMm * 0.014}
                    width={owMm}
                    height={ohMm}
                    fill="#000"
                    opacity={0.3}
                    filter="url(#fw-mount-sh)"
                  />
                  <rect width={owMm} height={ohMm} fill={activeColor.hex} />
                  <rect
                    x={bx - previewGeometry.bevel}
                    y={by - previewGeometry.bevel}
                    width={iwMm + 2 * previewGeometry.bevel}
                    height={ihMm + 2 * previewGeometry.bevel}
                    fill={activeBoard.core || activeColor.hex}
                  />
                  <rect x={bx} y={by} width={iwMm} height={ihMm} fill="url(#fw-mount-ph)" />
                  <text
                    x={owMm / 2}
                    y={ohMm / 2}
                    textAnchor="middle"
                    fontSize={previewGeometry.titleSize}
                    fill="#8d877c"
                  >
                    Your picture
                  </text>
                  <text
                    x={owMm / 2}
                    y={ohMm / 2 + Math.max(16 * previewGeometry.K, Math.min(iwMm, ihMm) * 0.09)}
                    textAnchor="middle"
                    fontSize={previewGeometry.subSize}
                    fill="#c5272d"
                  >
                    Opening {formatPair(iwMm, ihMm, unit)}
                  </text>
                  <rect
                    width={owMm}
                    height={ohMm}
                    fill="none"
                    stroke="#000"
                    strokeOpacity={0.2}
                    strokeWidth={0.6 * previewGeometry.K}
                  />
                  {/* Top dimension line */}
                  <path
                    d={`M0 ${-20 * previewGeometry.K}L${owMm} ${-20 * previewGeometry.K}`}
                    stroke="#36373a"
                    strokeWidth={previewGeometry.K}
                  />
                  <text
                    x={owMm / 2}
                    y={-26 * previewGeometry.K}
                    textAnchor="middle"
                    fontSize={previewGeometry.fs}
                    fill="#36373a"
                  >
                    Outer {formatSingle(owMm, unit)}
                  </text>
                  {/* Right dimension line */}
                  <path
                    d={`M${owMm + 18 * previewGeometry.K} 0L${owMm + 18 * previewGeometry.K} ${ohMm}`}
                    stroke="#36373a"
                    strokeWidth={previewGeometry.K}
                  />
                  <text
                    transform={`translate(${owMm + 32 * previewGeometry.K} ${ohMm / 2}) rotate(90)`}
                    textAnchor="middle"
                    fontSize={previewGeometry.fs}
                    fill="#36373a"
                  >
                    Outer {formatSingle(ohMm, unit)}
                  </text>
                </g>
              </svg>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2.5">
            <div className="rounded-[10px] border border-[#e3e1dd] px-3 py-2.5 text-[13px] text-[#6c6d71]">
              Opening
              <b className="mt-0.5 block text-[16px] font-medium text-[#2c2d30] sm:text-[18px]">
                {iwMm > 0 && ihMm > 0 ? formatPair(iwMm, ihMm, unit) : "—"}
              </b>
            </div>
            <div className="rounded-[10px] border border-[#e3e1dd] px-3 py-2.5 text-[13px] text-[#6c6d71]">
              Outer size
              <b className="mt-0.5 block text-[16px] font-medium text-[#2c2d30] sm:text-[18px]">
                {owMm > 0 && ohMm > 0 ? formatPair(owMm, ohMm, unit) : "—"}
              </b>
            </div>
            <div className="rounded-[10px] border border-[#e3e1dd] px-3 py-2.5 text-[13px] text-[#6c6d71]">
              Border each side
              <b className="mt-0.5 block text-[15px] font-medium text-[#2c2d30] sm:text-[17px]">
                {bordersValid
                  ? Math.abs(bx - by) < 0.5
                    ? formatSingle(bx, unit)
                    : `${formatSingle(bx, unit)} sides · ${formatSingle(by, unit)} top/bottom`
                  : "—"}
              </b>
            </div>
          </div>

          {sizeWarning ? (
            <div className="mt-2.5 rounded-r-[6px] border-l-[3px] border-[#c5272d] bg-[#c5272d]/[0.06] px-3 py-2 text-[14px] text-[#2c2d30]">
              {sizeWarning}
            </div>
          ) : null}

          <p className="mt-2.5 text-[14px] text-[#6c6d71]">
            Preview is drawn to scale, so a wide border on a small picture looks wide, just as it
            will in the frame.
          </p>
        </div>
      </section>

      {/* Enquiry Form Section */}
      <section id="enquiry" className="bg-[#f6f5f3] py-11 sm:py-14">
        <div className="grid w-full grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:px-10 xl:px-14">
          <div>
            <h2 className="font-heading text-[28px] font-medium leading-[1.1] text-[#2c2d30] sm:text-[36px] lg:text-[40px]">
              Send an enquiry
            </h2>
            <p className="mt-2.5 mb-5 text-[15px] leading-[1.6] text-[#6c6d71] sm:text-[16px]">
              We don&apos;t list prices online because every mount is cut to order. Send us your
              details and we&apos;ll reply with the mount charges and delivery charges for your
              area.
            </p>
            <ol className="grid list-none gap-2.5 p-0">
              {[
                "Fill in your mount and your details.",
                "Send the enquiry to us on WhatsApp.",
                "We reply with the charges and cutting time.",
              ].map((step, i) => (
                <li key={step} className="flex items-start gap-3 text-[15px] text-[#2c2d30]">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#c5272d] text-[14px] font-medium text-white">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            {!submittedMsg ? (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid gap-3 rounded-[14px] border border-[#e3e1dd] bg-white p-5 sm:p-6"
              >
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                    <span>Full name</span>
                    <input
                      ref={nameInputRef}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      autoComplete="name"
                      className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                    <span>Mobile</span>
                    <input
                      ref={phoneInputRef}
                      type="tel"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                    <span>Email (optional)</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                    <span>How many mounts</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      value={qty}
                      onChange={(e) => setQty(e.target.value)}
                      className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                  <span>Delivery</span>
                  <select
                    value={delivery}
                    onChange={(e) => setDelivery(e.target.value as DeliveryMode)}
                    className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                  >
                    <option value="deliver">Deliver to me</option>
                    <option value="collect">I&apos;ll collect from the studio in Delhi</option>
                  </select>
                </label>

                {delivery === "deliver" ? (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                      <span>Pincode</span>
                      <input
                        ref={pinInputRef}
                        inputMode="numeric"
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        autoComplete="postal-code"
                        className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                      <span>City</span>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        autoComplete="address-level2"
                        className="min-h-[46px] w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                      />
                    </label>
                  </div>
                ) : null}

                <label className="flex flex-col gap-1 text-[14px] text-[#6c6d71]">
                  <span>Anything else? (optional)</span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. window edge 45° bevel, artwork arriving with you"
                    className="w-full rounded-[8px] border border-[#e3e1dd] bg-white px-3 py-2 text-[16px] text-[#2c2d30] outline-none transition focus:border-[#2c2d30] focus:ring-2 focus:ring-[#c5272d]/15"
                  />
                </label>

                {formError ? (
                  <p className="min-h-[1em] text-[14px] text-[#c5272d]">{formError}</p>
                ) : null}

                <button
                  type="submit"
                  className="min-h-[50px] cursor-pointer rounded-full bg-[#c5272d] px-6 py-3 text-[17px] font-medium text-white transition-colors hover:bg-[#a81f25]"
                >
                  Submit enquiry
                </button>
              </form>
            ) : (
              <div
                ref={doneRef}
                className="rounded-[14px] border border-[#e3e1dd] border-t-4 border-t-[#c5272d] bg-white p-5 sm:p-6"
              >
                <h3 className="font-heading text-[22px] font-medium text-[#2c2d30]">
                  Your enquiry is ready
                </h3>
                <p className="mt-1 text-[14px] text-[#6c6d71]">
                  Press the button below to send it to us on WhatsApp. We&apos;ll reply with the
                  mount and delivery charges.
                </p>
                <pre className="my-3 whitespace-pre-wrap rounded-[10px] bg-[#f6f5f3] p-3 font-sans text-[14px] leading-relaxed text-[#2c2d30]">
                  {submittedMsg}
                </pre>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`${WA_BASE}?text=${encodeURIComponent(submittedMsg)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1f7a4d] px-5 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
                  >
                    <MessageCircle className="size-4" />
                    Send on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#2c2d30] bg-white px-4 py-2 text-[14px] font-medium text-[#2c2d30] transition-colors hover:bg-[#f6f5f3]"
                  >
                    {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                    {copied ? "Copied" : "Copy enquiry"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmittedMsg(null)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#2c2d30] bg-white px-4 py-2 text-[14px] font-medium text-[#2c2d30] transition-colors hover:bg-[#f6f5f3]"
                  >
                    <Pencil className="size-4" />
                    Edit
                  </button>
                </div>
                <p className="mt-2.5 text-[14px] text-[#6c6d71]">
                  {copied ? (
                    "Copied — paste it into WhatsApp, SMS or email."
                  ) : (
                    <>
                      Prefer to call?{" "}
                      <a href={TEL_HREF} className="underline underline-offset-4 hover:text-black">
                        {DISPLAY_PHONE}
                      </a>
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Custom Mounts Section */}
      <section
        aria-label="Custom mounts"
        className="w-full px-4 py-12 sm:px-6 lg:px-10 xl:px-14"
      >
        <h2 className="font-heading text-[28px] font-medium leading-[1.1] text-[#2c2d30] sm:text-[36px] lg:text-[40px]">
          Need a custom mount?
        </h2>
        <p className="mt-2.5 mb-5 max-w-[680px] text-[15px] leading-[1.6] text-[#6c6d71] sm:text-[16px]">
          Shaped openings, collages, layered mounts and more are cut to your design. Call or
          WhatsApp us with what you have in mind and we&apos;ll take it from there.
        </p>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {CUSTOM_MOUNT_CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-[14px] border border-[#e3e1dd] bg-white p-4.5"
            >
              <div className="mb-2.5">{card.svg}</div>
              <b className="block text-[18px] font-medium text-[#2c2d30]">{card.title}</b>
              <p className="mt-1 text-[15px] text-[#6c6d71]">{card.description}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <a
            href={`${WA_BASE}?text=${encodeURIComponent(
              "Hello Framing World, I'd like a custom mount.",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1f7a4d] px-5 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" />
            WhatsApp us about a custom mount
          </a>
          <a
            href={TEL_HREF}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#2c2d30] bg-white px-5 py-2.5 text-[15px] font-medium text-[#2c2d30] transition-colors hover:bg-[#f6f5f3]"
          >
            <Phone className="size-4" />
            Call {DISPLAY_PHONE}
          </a>
        </div>
      </section>

      {/* Boards we cut */}
      <section
        aria-label="Boards we stock"
        className="w-full border-t border-[#e3e1dd] px-4 py-10 sm:px-6 lg:px-10 xl:px-14"
      >
        <h2 className="font-heading mb-4 text-[26px] font-medium text-[#2c2d30] sm:text-[28px]">
          Boards we cut
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(BOARDS).map((board) => (
            <div key={board.key} className="border-l-[3px] border-[#c5272d] py-1 pl-3.5">
              <b className="text-[18px] font-medium text-[#2c2d30]">{board.name}</b>
              <p className="mt-1 text-[15px] text-[#6c6d71]">
                {board.thicknesses.map((x) => `${x} mm (${PLY_LABELS[x]})`).join(", ")} ·{" "}
                {board.colors.map((c) => c.name).join(", ")}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
