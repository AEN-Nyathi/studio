import { getBookings } from "@/lib/data";
import { StatsCards } from "@/components/admin/stats-cards";
import { BookingsChart } from "@/components/admin/bookings-chart";
import { DestinationsChart } from "@/components/admin/destinations-chart";
import { RecentBookings } from "@/components/admin/recent-bookings";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const bookings = await getBookings();

  return (
    <main className="flex-1 space-y-4 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <StatsCards bookings={bookings} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Booking Trends</CardTitle>
            <CardDescription>
              A summary of booking requests over the last year.
            </CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <BookingsChart bookings={bookings} />
          </CardContent>
        </Card>
        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Popular Destinations</CardTitle>
            <CardDescription>
              The most frequently requested destinations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DestinationsChart bookings={bookings} />
          </CardContent>
        </Card>
      </div>
      <RecentBookings />
    </main>
  );
}
