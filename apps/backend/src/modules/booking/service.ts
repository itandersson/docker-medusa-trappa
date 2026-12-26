//service.ts
import { MedusaError, MedusaService } from "@medusajs/framework/utils"
import Booking from "./models/booking"
import { BOOKING_MIN_DAYS_AHEAD, BOOKING_SEARCH_DAYS, BOOKING_TIMES } from "./constants"

type CreateBookingInput = {
  date: string
  time: string
  customer_id: string
}

function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const d = new Date(`${date}T00:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date
}

/** Lägger till dagar på ett datum (YYYY-MM-DD) och returnerar nytt datum. */
function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

function todayInSweden(): string {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Stockholm" })
}

/** Tidigaste dagen (YYYY-MM-DD) som går att boka. */
function earliestBookableDate(): string {
  return addDays(todayInSweden(), BOOKING_MIN_DAYS_AHEAD)
}

class BookingModuleService extends MedusaService({ Booking }) {
  private assertDate(date: string) {
    if (!isValidDate(date)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Ogiltigt datum, använd YYYY-MM-DD")
    }
    const earliest = earliestBookableDate()
    if (date < earliest) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Tidigaste dagen som går att boka är ${earliest}`
      )
    }
  }

  /** Returnerar de tider som är lediga ett visst datum. */
  async getAvailableTimes(date: string): Promise<string[]> {
    this.assertDate(date)
    const bookings = await this.listBookings({ date })
    const taken = new Set(bookings.map((b) => b.time))
    return BOOKING_TIMES.filter((t) => !taken.has(t))
  }

  /**
   * Letar upp första dagen med minst en ledig tid, med start från tidigast bokningsbara dag.
   * Returnerar null om ingen dag är ledig inom BOOKING_SEARCH_DAYS.
   */
  async getFirstAvailableDay(): Promise<{ date: string; available_times: string[] } | null> {
    const from = earliestBookableDate()
    const to = addDays(from, BOOKING_SEARCH_DAYS - 1)

    // Hämta alla bokningar i intervallet med en fråga i stället för en per dag
    const bookings = await this.listBookings({ date: { $gte: from, $lte: to } })
    const takenByDate = new Map<string, Set<string>>()
    for (const b of bookings) {
      if (!takenByDate.has(b.date)) takenByDate.set(b.date, new Set())
      takenByDate.get(b.date)!.add(b.time)
    }

    for (let i = 0; i < BOOKING_SEARCH_DAYS; i++) {
      const date = addDays(from, i)
      const taken = takenByDate.get(date) ?? new Set<string>()
      const available_times = BOOKING_TIMES.filter((t) => !taken.has(t))
      if (available_times.length > 0) return { date, available_times }
    }

    return null
  }

  /** Sparar en bokning. Kastar fel om tiden är ogiltig eller redan upptagen. */
  async createBooking(input: CreateBookingInput) {
    this.assertDate(input.date)

    if (!(BOOKING_TIMES as readonly string[]).includes(input.time)) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "Ogiltig tid")
    }

    try {
      return await this.createBookings(input)
        } catch (e: any) {
      const msg = String(e?.message ?? "")
      // Unikt index slog till = någon hann före
      if (
        e?.code === "23505" ||
        e?.type === MedusaError.Types.DUPLICATE_ERROR ||
        msg.includes("already exists")
      ) {
        throw new MedusaError(MedusaError.Types.CONFLICT, "Tiden är redan bokad")
      }
      throw e
    }
  }
}

export default BookingModuleService