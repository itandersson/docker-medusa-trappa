"use server"

import { sdk } from "@lib/config"

/** En dag och dess lediga tider. `date` är null om ingen ledig dag hittades. */
export type BookingDay = {
  date: string | null
  available_times: string[]
}

/** Hämtar första dagen, från och med tidigast bokningsbara dag, som har lediga tider. */
export const getFirstAvailableDay = async (): Promise<BookingDay> => {
  return await sdk.client.fetch<BookingDay>(
    `/store/bookings/first-available`,
    {
      method: "GET",
      cache: "no-store",
    }
  )
}

/** Hämtar lediga tider för ett visst datum (YYYY-MM-DD). */
export const getAvailableTimes = async (date: string): Promise<BookingDay> => {
  return await sdk.client.fetch<BookingDay>(`/store/bookings/availability`, {
    method: "GET",
    query: { date },
    cache: "no-store",
  })
}
