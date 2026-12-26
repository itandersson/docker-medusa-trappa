/// <reference types="jest" />
import BookingModuleService from "../service"
import { BOOKING_TIMES } from "../constants"

type StoredBooking = { date: string; time: string }
type CreateBookingInput = Parameters<BookingModuleService["createBooking"]>[0]

/** Servicen utan databas: bara läsning och sparande av bokningar är utbytta. */
function createService(stored: StoredBooking[] = []) {
  const service = Object.create(
    BookingModuleService.prototype
  ) as BookingModuleService
  const createBookings = jest.fn(async (input: CreateBookingInput) => input)
  Object.assign(service, {
    listBookings: jest.fn(async () => stored),
    createBookings,
  })
  return { service, createBookings }
}

describe("tidigast bokningsbara dag", () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date("2026-12-26T09:00:00Z"))
  })
  afterEach(() => jest.useRealTimers())

  it.each(["2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28"])(
    "nekar %s",
    async (date) => {
      const { service, createBookings } = createService()
      const message = "Tidigaste dagen som går att boka är 2026-12-29"

      await expect(service.getAvailableTimes(date)).rejects.toThrow(message)
      await expect(
        service.createBooking({ date, time: "08:00", customer_id: "cus_1" })
      ).rejects.toThrow(message)
      expect(createBookings).not.toHaveBeenCalled()
    }
  )

  it.each(["2026-12-29", "2027-03-01"])("tillåter %s", async (date) => {
    const { service, createBookings } = createService()

    await expect(service.getAvailableTimes(date)).resolves.toEqual([
      ...BOOKING_TIMES,
    ])
    await service.createBooking({ date, time: "08:00", customer_id: "cus_1" })
    expect(createBookings).toHaveBeenCalledTimes(1)
  })

  it("föreslår dagen tre dagar fram", async () => {
    const { service } = createService()

    await expect(service.getFirstAvailableDay()).resolves.toMatchObject({
      date: "2026-12-29",
    })
  })

  it("föreslår nästa dag när den första är fullbokad", async () => {
    const { service } = createService(
      BOOKING_TIMES.map((time) => ({ date: "2026-12-29", time }))
    )

    await expect(service.getFirstAvailableDay()).resolves.toMatchObject({
      date: "2026-12-30",
    })
  })

  it("räknar från svenskt datum, inte UTC", async () => {
    // 00:30 den 27 december i Sverige
    jest.setSystemTime(new Date("2026-12-26T23:30:00Z"))
    const { service } = createService()

    await expect(service.getFirstAvailableDay()).resolves.toMatchObject({
      date: "2026-12-30",
    })
  })
})
