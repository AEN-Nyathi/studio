import { getBookings } from "@/lib/data";
import { BookingsTable } from "@/components/admin/bookings-table";

export const dynamic = 'force-dynamic';

export default async function BookingsPage() {
  const bookings = await getBookings();
  return (
    <main className="flex-1 space-y-4 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Booking Requests</h2>
      </div>
      <BookingsTable bookings={bookings} />
    </main>
  );
}
