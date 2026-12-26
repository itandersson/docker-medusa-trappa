// use-booking-day.ts
"use client"

import * as React from "react"
import {
  getAvailableTimes,
  getFirstAvailableDay,
  type BookingDay,
} from "@lib/data/bookings"
import { BOOKING_MIN_DAYS_AHEAD } from "./constants"

/** Tidigaste dagen (YYYY-MM-DD) som går att boka, i svensk tid precis som i backend. */
export function earliestBookableDate(): string {
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Stockholm",
  })
  const date = new Date(`${today}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + BOOKING_MIN_DAYS_AHEAD)
  return date.toISOString().slice(0, 10)
}

/**
 * Håller reda på vald bokningsdag, dess lediga tider och vilken tid som är vald.
 * Börjar med första lediga dag och hämtar nya tider när en annan dag väljs.
 * Vald tid nollställs när dagen byts, eftersom den hör till den tidigare dagen.
 */
export function useBookingDay() {
  const [day, setDay] = React.useState<BookingDay | null>(null)
  const [selectedTime, setSelectedTime] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  // Bara svaret på den senaste förfrågan får visas om användaren klickar snabbt
  const latestRequest = React.useRef(0)

  const load = React.useCallback(
    (request: () => Promise<BookingDay>, pendingDate: string | null) => {
      const id = ++latestRequest.current
      setLoading(true)
      setError(null)
      setSelectedTime(null)
      setDay((prev) => ({
        date: pendingDate ?? prev?.date ?? null,
        available_times: [],
      }))

      request()
        .then((result) => {
          if (id === latestRequest.current) setDay(result)
        })
        .catch(() => {
          if (id === latestRequest.current) setError("Kunde inte hämta lediga tider")
        })
        .finally(() => {
          if (id === latestRequest.current) setLoading(false)
        })
    },
    []
  )

  React.useEffect(() => {
    load(getFirstAvailableDay, null)
    return () => {
      // Ignorera svar som kommer efter att komponenten försvunnit
      latestRequest.current++
    }
  }, [load])

  const selectDate = React.useCallback(
    (date: string) => load(() => getAvailableTimes(date), date),
    [load]
  )

  return {
    day,
    loading,
    error,
    selectedTime,
    selectDate,
    selectTime: setSelectedTime,
  }
}
