"use client";

import * as React from "react";
import { format } from "date-fns";
import { MessageSquare, ArrowUpDown, Trash, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { Booking } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { updateBookingStatus } from "@/lib/actions";
import { useToast } from "@/hooks/use-toast";

// Simple WhatsApp Icon SVG
const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
);


type SortKey = 'name' | 'destination' | 'bookingDate' | 'status';

export function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const { toast } = useToast();
  const [data, setData] = React.useState(bookings);
  const [filter, setFilter] = React.useState("");
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);

  React.useEffect(() => {
    setData(bookings);
  }, [bookings]);

  const filteredData = React.useMemo(() => {
    let tableData = [...data];
    if (filter) {
      tableData = tableData.filter(booking =>
        [booking.name, booking.email, booking.destination, booking.phone].some(value =>
          String(value).toLowerCase().includes(filter.toLowerCase())
        )
      );
    }

    if (sortConfig !== null) {
      tableData.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return tableData;
  }, [data, filter, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };
  
  const handleUpdateStatus = async (id: string, phone: string | undefined, name: string, destination: string, status: 'Confirmed' | 'Cancelled') => {
    const result = await updateBookingStatus(id, status);
    if (result.success) {
      setData(currentData => currentData.map(item => item.id === id ? { ...item, status } : item));
      toast({
        title: `Booking ${status}`,
        description: `The booking for ${name} has been updated.`,
      });

      if (status === 'Confirmed' && phone) {
        sendWhatsAppMessage(phone, name, destination);
      }
    } else {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: result.error || "An unknown error occurred.",
      });
    }
  };

  const sendWhatsAppMessage = (phone: string, name: string, destination: string) => {
    const message = `Hello ${name}, your booking for ${destination} is confirmed! We look forward to seeing you.`;
    const whatsappUrl = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };


  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by name, email, destination, or phone..."
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="max-w-sm"
        />
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer" onClick={() => requestSort('name')}>
                Customer <ArrowUpDown className="ml-2 h-4 w-4 inline-flex" />
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => requestSort('destination')}>
                Destination <ArrowUpDown className="ml-2 h-4 w-4 inline-flex" />
              </TableHead>
              <TableHead className="cursor-pointer" onClick={() => requestSort('bookingDate')}>
                Booking Date <ArrowUpDown className="ml-2 h-4 w-4 inline-flex" />
              </TableHead>
              <TableHead>Group Size</TableHead>
              <TableHead className="cursor-pointer" onClick={() => requestSort('status')}>
                Status <ArrowUpDown className="ml-2 h-4 w-4 inline-flex" />
              </TableHead>
              <TableHead className="text-center">Summary</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length > 0 ? (
              filteredData.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={booking.avatarUrl} alt="Avatar" data-ai-hint="avatar" />
                            <AvatarFallback>{booking.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <div className="font-medium">{booking.name}</div>
                            <div className="text-sm text-muted-foreground">{booking.email}</div>
                             {booking.phone && <div className="text-xs text-muted-foreground">{booking.phone}</div>}
                        </div>
                    </div>
                  </TableCell>
                  <TableCell>{booking.destination}</TableCell>
                  <TableCell>{format(new Date(booking.bookingDate as Date), "MMM d, yyyy")}</TableCell>
                  <TableCell>{booking.groupSize}</TableCell>
                  <TableCell>
                    <Badge variant={booking.status === 'Confirmed' ? 'default' : booking.status === 'Cancelled' ? 'destructive' : 'secondary'}>
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="icon"><MessageSquare className="h-4 w-4" /></Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Booking Summary</DialogTitle>
                          <DialogDescription>AI-generated summary and original comments.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <p className="text-sm font-medium">Summary:</p>
                            <blockquote className="border-l-2 pl-6 italic bg-muted p-4 rounded-md">{booking.summary}</blockquote>
                            <p className="text-sm font-medium">Original Comments:</p>
                            <blockquote className="border-l-2 pl-6 italic bg-muted p-4 rounded-md">{booking.comments || "N/A"}</blockquote>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                        {booking.status === 'Pending' && booking.id && (
                            <>
                                <Button variant="outline" size="icon" onClick={() => handleUpdateStatus(booking.id!, booking.phone, booking.name, booking.destination, 'Confirmed')}>
                                    <Check className="h-4 w-4" />
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => handleUpdateStatus(booking.id!, booking.phone, booking.name, booking.destination, 'Cancelled')}>
                                    <Trash className="h-4 w-4" />
                                </Button>
                            </>
                        )}
                         {booking.status === 'Confirmed' && booking.phone && (
                            <Button variant="outline" size="icon" onClick={() => sendWhatsAppMessage(booking.phone!, booking.name, booking.destination)}>
                                <WhatsAppIcon className="h-4 w-4 text-green-500" />
                            </Button>
                        )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
