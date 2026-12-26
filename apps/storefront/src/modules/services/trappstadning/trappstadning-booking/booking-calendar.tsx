// booking-calendar.tsx
import { Calendar, Table, Text } from "@medusajs/ui"
import type { BookingDay } from "@lib/data/bookings"

type BookingCalendarProps = {
  day: BookingDay | null
  loading: boolean
  error: string | null
  /** Tidigast bokningsbara dag (YYYY-MM-DD). Tidigare dagar går inte att välja. */
  minDate: string
  onSelectDate: (date: string) => void
}

/** "YYYY-MM-DD" till Date vid lokal midnatt samma dag. */
function toDate(date: string): Date {
  return new Date(`${date}T00:00:00`)
}

/** Date till "YYYY-MM-DD" utifrån lokalt datum. */
function toDateString(date: Date): string {
  return date.toLocaleDateString("sv-SE")
}

/** Kalender där användaren väljer dag, och en tabell med dagens lediga tider. Bara vy. */
export function BookingCalendar({
  day,
  loading,
  error,
  minDate,
  onSelectDate,
}: BookingCalendarProps) {
  const selected = day?.date ?? null
  const times = day?.available_times ?? []

  return (
    <div
      className="
        [&_th]:w-10
        [&_td]:w-10
        [&_th]:p-0
        [&_td]:p-0
        [&_div.size-8]:w-full
        [&_div.size-8]:justify-center
      "
    >
      <Calendar
        value={selected ? toDate(selected) : null}
        minValue={toDate(minDate)}
        onChange={(value) => value && onSelectDate(toDateString(value))}
      />
      {selected && <Text size="small">Lediga tider {selected}</Text>}
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Ledig tid</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {times.map((time) => (
            <Table.Row key={time}>
              <Table.Cell>{time}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      {error && <Text size="small">{error}</Text>}
      {!error && loading && <Text size="small">Hämtar lediga tider...</Text>}
      {!error && !loading && !selected && (
        <Text size="small">Ingen ledig dag hittades. Välj en dag i kalendern.</Text>
      )}
      {!error && !loading && selected && times.length === 0 && (
        <Text size="small">Inga lediga tider den här dagen</Text>
      )}
    </div>
  )
}
