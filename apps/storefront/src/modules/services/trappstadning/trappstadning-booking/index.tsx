// index.tsx
"use client"

import { ProgressTabs, Text, Button } from "@medusajs/ui"
import * as React from "react"
import { BookingCalendar } from "./booking-calendar"
import { BookingForm } from "./booking-form"
import { BookingLogin } from "./booking-login"
import { earliestBookableDate, useBookingDay } from "./use-booking-day"

/**
 * Bokningsflöde för trappstädning med tre steg: boka tid, uppgifter, logga in.
 * En tid måste vara vald för att komma vidare från första steget.
 * Meddelandet i inloggningssteget bestäms av `BookingLogin`.
 *
 * @returns Bokningsflödets JSX.
 */
export function TrappstadningBooking() {
  const steps = ["bokaTid", "uppgifter", "loggaIN"]
  const [active, setActive] = React.useState("bokaTid")
  const [loginMessage, setLoginMessage] = React.useState<React.ReactNode>(null)
  const currentIndex = steps.indexOf(active)
  const booking = useBookingDay()
  // Gäller både Next-knappen och stegflikarna
  const canLeaveFirstStep = booking.selectedTime !== null

  const handleNext = () => {
    if (currentIndex < steps.length - 1) {
      setActive(steps[currentIndex + 1])
    }
  }
  const handlePrev = () => {
    if (currentIndex > 0) {
      setActive(steps[currentIndex - 1])
    }
  }

  return (
    <div className="w-full px-4 flex flex-col gap-4">
      <ProgressTabs value={active} onValueChange={setActive}>
        <div className="border-b border-ui-border-base">
          <ProgressTabs.List>
            <ProgressTabs.Trigger value="bokaTid">
              Boka direkt
            </ProgressTabs.Trigger>
            <ProgressTabs.Trigger
              value="uppgifter"
              disabled={!canLeaveFirstStep}
            >
              Trapphus
            </ProgressTabs.Trigger>
            <ProgressTabs.Trigger value="loggaIN" disabled={!canLeaveFirstStep}>
              Logga in
            </ProgressTabs.Trigger>
          </ProgressTabs.List>
        </div>
        <div className="mt-2">
          <ProgressTabs.Content value="bokaTid">
            <Text size="small">
              Välj en dag och tid som passar er, så bokar vi in ett
              kostnadsfritt besök.
            </Text>
            <BookingCalendar
              day={booking.day}
              loading={booking.loading}
              error={booking.error}
              minDate={earliestBookableDate()}
              selectedTime={booking.selectedTime}
              onSelectDate={booking.selectDate}
              onSelectTime={booking.selectTime}
            />
          </ProgressTabs.Content>
          <ProgressTabs.Content value="uppgifter">
            <Text size="small">
              Vi behöver adress och lite info för att kunna förbereda besöket.
            </Text>
            <BookingForm />
          </ProgressTabs.Content>
          <ProgressTabs.Content value="loggaIN">
            <Text size="small">{loginMessage}</Text>
            <BookingLogin onMessageChange={setLoginMessage} />
          </ProgressTabs.Content>
        </div>
      </ProgressTabs>
      <div className="mt-4 flex gap-2 self-end">
        <Button
          variant="secondary"
          onClick={handlePrev}
          disabled={currentIndex === 0}
        >
          Prev
        </Button>
        <Button
          onClick={handleNext}
          disabled={currentIndex === steps.length - 1 || !canLeaveFirstStep}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
