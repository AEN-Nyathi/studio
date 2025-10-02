"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import type { Booking } from "@/lib/types";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartConfig = {
  count: {
    label: "Bookings",
    color: "hsl(var(--accent))",
  },
} satisfies ChartConfig

export function DestinationsChart({ bookings }: { bookings: Booking[] }) {
  const destinationCounts = bookings.reduce((acc, booking) => {
    const dest = booking.destination.trim() || "Unknown";
    acc[dest] = (acc[dest] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.entries(destinationCounts)
    .map(([destination, count]) => ({ destination, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return (
    <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
      <BarChart accessibilityLayer data={chartData} layout="vertical" margin={{ left: 10, right: 10 }}>
        <CartesianGrid horizontal={false} />
        <YAxis
          dataKey="destination"
          type="category"
          tickLine={false}
          tickMargin={10}
          axisLine={false}
          tickFormatter={(value) => value.length > 15 ? `${value.substring(0, 15)}...` : value}
          width={100}
        />
        <XAxis dataKey="count" type="number" hide />
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" />}
        />
        <Bar dataKey="count" fill="var(--color-count)" radius={5} />
      </BarChart>
    </ChartContainer>
  )
}
