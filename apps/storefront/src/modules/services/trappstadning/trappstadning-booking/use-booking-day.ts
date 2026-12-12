// use-booking-day.ts
"use client"

import * as React from "react"
import {
  getAvailableTimes,
  getFirstAvailableDay,
  type BookingDay,
} from "@lib/data/bookings"

/** Dagens datum (YYYY-MM-DD) i svensk tid, samma som backend använder. */
export function todayInSweden(): string {
  return new Date().toLocaleDateString("sv-SE", {
    timeZone: "Europe/Stockholm",
  })
}

/**
 * Håller reda på vald bokningsdag och dess lediga tider.
 * Börjar med första lediga dag och hämtar nya tider när en annan dag väljs.
 */
export function useBookingDay() {
  const [day, setDay] = React.useState<BookingDay | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  // Bara svaret på den senaste förfrågan får visas om användaren klickar snabbt
  const latestRequest = React.useRef(0)

  const load = React.useCallback(
    (request: () => Promise<BookingDay>, pendingDate: string | null) => {
      const id = ++latestRequest.current
      setLoading(true)
      setError(null)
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

  return { day, loading, error, selectDate }
}
