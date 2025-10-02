"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import type { Booking } from "@/lib/types";
import { format, eachMonthOfInterval, startOfYear, endOfYear } from "date-fns";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  bookings: {
    label: "Bookings",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig

export function BookingsChart({ bookings }: { bookings: Booking[] }) {
  const monthlyData = eachMonthOfInterval({
    start: startOfYear(new Date()),
    end: endOfYear(new Date()),
  }).map(month => ({
    month: format(month, 'MMM'),
    bookings: 0,
  }));

  bookings.forEach(booking => {
    const bookingDate = booking.bookingDate as Date;
    if (bookingDate) {
        try {
            const month = format(new Date(bookingDate), 'MMM');
            const monthData = monthlyData.find(d => d.month === month);
            if (monthData) {
              monthData.bookings++;
            }
        } catch (e) {
            // ignore invalid dates
        }
    }
  });

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={monthlyData}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Bar dataKey="bookings" fill="var(--color-bookings)" radius={8} />
      </BarChart>
    </ChartContainer>
  )
}
