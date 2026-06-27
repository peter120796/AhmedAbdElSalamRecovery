// Pure functions — no Firebase, easy to test, easy to reason about.

const DAY_MS = 24 * 60 * 60 * 1000

// Days since surgery. The day of surgery itself counts as Day 1
// (the PDF's Phase 1 starts "from the first hours after surgery").
export function postOpDay(surgeryDate, on = new Date()) {
  const s = startOfDay(surgeryDate)
  const t = startOfDay(on)
  return Math.floor((t - s) / DAY_MS) + 1
}

export function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

// Given the ordered phases (each with dayStart / dayEnd, dayEnd null = open-ended),
// return the phase that contains `day`. Returns null if before surgery (day < 1).
export function phaseForDay(phases, day) {
  if (day < 1) return null
  return (
    phases.find(
      (p) => day >= p.dayStart && (p.dayEnd == null || day <= p.dayEnd)
    ) || null
  )
}

// A 7-day window. weekOffset 0 = the week containing today.
// Week starts Saturday (common in Egypt). Each entry carries its post-op
// day number and the phase it falls into.
export function weekView(surgeryDate, phases, weekOffset = 0, today = new Date()) {
  const base = startOfDay(today)
  // back up to the most recent Saturday (getDay: Sat = 6)
  const dow = base.getDay()
  const daysSinceSat = (dow + 1) % 7
  const weekStart = new Date(base.getTime() - daysSinceSat * DAY_MS + weekOffset * 7 * DAY_MS)

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart.getTime() + i * DAY_MS)
    const day = postOpDay(surgeryDate, date)
    return {
      date,
      day,
      isToday: startOfDay(date).getTime() === base.getTime(),
      phase: phaseForDay(phases, day),
    }
  })
}
