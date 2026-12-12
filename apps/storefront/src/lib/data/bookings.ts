"use server"

import { sdk } from "@lib/config"

/** Första dagen med lediga tider. `date` är null om inget är ledigt. */
export type FirstAvailableDay = {
  date: string | null
  available_times: string[]
}

/** Hämtar första dagen, från och med idag, som har lediga tider. */
export const getFirstAvailableDay = async (): Promise<FirstAvailableDay> => {
  return await sdk.client.fetch<FirstAvailableDay>(
    `/store/bookings/first-available`,
    {
      method: "GET",
      cache: "no-store",
    }
  )
}
