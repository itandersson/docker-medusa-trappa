export const BOOKING_MODULE = "booking"

export const BOOKING_TIMES = ["08:00", "10:00", "13:00", "15:00", "17:00"] as const
export type BookingTime = (typeof BOOKING_TIMES)[number]

/** Hur många dagar framåt sökningen efter första lediga dag får gå. */
export const BOOKING_SEARCH_DAYS = 60
