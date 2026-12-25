import { NextResponse } from "next/server";
import { generateStudyCalendarIcs } from "@/lib/domain/reminders";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const time = searchParams.get("time") || "20:00";
  const ics = generateStudyCalendarIcs(time);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ielts-daily-60.ics"',
    },
  });
}
