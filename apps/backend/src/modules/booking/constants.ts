export const BOOKING_MODULE = "booking"

export const BOOKING_TIMES = ["08:00", "10:00", "13:00", "15:00", "17:00"] as const

/**
 * Tidigast bokningsbara dag, räknat i dagar efter dagens datum (3 = idag och de två
 * följande dagarna är spärrade).
 * Ändra även i storefront: trappstadning-booking/constants.ts.
 */
export const BOOKING_MIN_DAYS_AHEAD = 3

/** Hur många dagar framåt sökningen efter första lediga dag får gå. */
export const BOOKING_SEARCH_DAYS = 60
