/**
 * Tidigast bokningsbara dag, räknat i dagar efter dagens datum (3 = idag och de två
 * följande dagarna är spärrade).
 * Styr bara vad kalendern visar. Backend bestämmer, så ändra även i
 * apps/backend/src/modules/booking/constants.ts.
 */
export const BOOKING_MIN_DAYS_AHEAD = 3
