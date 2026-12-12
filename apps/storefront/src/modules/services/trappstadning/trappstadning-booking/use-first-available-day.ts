// use-first-available-day.ts
"use client"

import * as React from "react"
import {
  getFirstAvailableDay,
  type FirstAvailableDay,
} from "@lib/data/bookings"

/** Hämtar första lediga dag och håller reda på laddning och fel. */
export function useFirstAvailableDay() {
  const [day, setDay] = React.useState<FirstAvailableDay | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    getFirstAvailableDay()
      .then((result) => {
        if (!cancelled) setDay(result)
      })
      .catch(() => {
        if (!cancelled) setError("Kunde inte hämta lediga tider")
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { day, error, loading: day === null && error === null }
}
