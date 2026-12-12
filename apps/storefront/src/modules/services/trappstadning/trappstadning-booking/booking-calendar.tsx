// booking-calendar.tsx
import { Calendar, Table, Text } from "@medusajs/ui"
import type { FirstAvailableDay } from "@lib/data/bookings"

type BookingCalendarProps = {
  day: FirstAvailableDay | null
  error: string | null
  loading: boolean
}

/** Visar första lediga dag i kalendern och dagens lediga tider. Bara vy, ingen datahämtning. */
export function BookingCalendar({ day, error, loading }: BookingCalendarProps) {
  if (error) return <Text size="small">{error}</Text>
  if (loading) return <Text size="small">Hämtar lediga tider...</Text>
  if (!day?.date) return <Text size="small">Inga lediga tider just nu</Text>

  // Datumet från backend är "YYYY-MM-DD"; T00:00 ger lokal midnatt samma dag
  const date = new Date(`${day.date}T00:00:00`)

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
      <Text size="small">Första lediga dag: {day.date}</Text>
      <Calendar value={date} />
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Ledig tid</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {day.available_times.map((time) => (
            <Table.Row key={time}>
              <Table.Cell>{time}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  )
}
