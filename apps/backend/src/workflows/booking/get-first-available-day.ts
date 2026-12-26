import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { BOOKING_MODULE } from "../../modules/booking/constants"
import type BookingModuleService from "../../modules/booking/service"

export type FirstAvailableDay = {
  date: string | null
  available_times: string[]
}

const findFirstAvailableDayStep = createStep(
  "find-first-available-day",
  async (_, { container }) => {
    const bookingService: BookingModuleService = container.resolve(BOOKING_MODULE)
    const day = await bookingService.getFirstAvailableDay()

    return new StepResponse<FirstAvailableDay>(
      day ?? { date: null, available_times: [] }
    )
  }
)

/** Hittar första dagen, från och med tidigast bokningsbara dag, som har lediga tider. */
export const getFirstAvailableDayWorkflow = createWorkflow(
  "get-first-available-day",
  () => {
    const day = findFirstAvailableDayStep()
    return new WorkflowResponse(day)
  }
)
