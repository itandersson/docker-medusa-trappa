import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getFirstAvailableDayWorkflow } from "../../../../workflows/booking/get-first-available-day"

// GET /store/bookings/first-available
// Svar: { date: "2026-12-12" | null, available_times: ["08:00", ...] }
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await getFirstAvailableDayWorkflow(req.scope).run()
  res.json(result)
}
