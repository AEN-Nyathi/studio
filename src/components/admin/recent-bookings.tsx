import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { getRecentBookings } from "@/lib/data";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export async function RecentBookings() {
  const recentBookings = await getRecentBookings(5);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>
                You have {recentBookings.length} new booking requests this week.
            </CardDescription>
        </div>
        <Button asChild size="sm" className="ml-auto gap-1">
            <Link href="/bookings">
                View All
            </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
            {recentBookings.length > 0 ? recentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center">
                <Avatar className="h-9 w-9">
                    <AvatarImage src={booking.avatarUrl} alt="Avatar" data-ai-hint="avatar" />
                    <AvatarFallback>{booking.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{booking.name}</p>
                    <p className="text-sm text-muted-foreground">{booking.email}</p>
                </div>
                <div className="ml-auto font-medium">{formatDistanceToNow(new Date(booking.submissionDate as Date), { addSuffix: true })}</div>
                </div>
            )) : (
                <p className="text-sm text-muted-foreground text-center py-8">No recent bookings.</p>
            )}
        </div>
      </CardContent>
    </Card>
  );
}
