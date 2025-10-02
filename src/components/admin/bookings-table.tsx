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

type SortKey = 'name' | 'destination' | 'bookingDate' | 'status';

export function BookingsTable({ bookings }: { bookings: Booking[] }) {
  const [data, setData] = React.useState(bookings);
  const [filter, setFilter] = React.useState("");
  const [sortConfig, setSortConfig] = React.useState<{ key: SortKey; direction: 'asc' | 'desc' } | null>(null);

  const filteredData = React.useMemo(() => {
    let tableData = [...data];
    if (filter) {
      tableData = tableData.filter(booking =>
        [booking.name, booking.email, booking.destination].some(value =>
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
  
  const updateStatus = (id: string, status: Booking['status']) => {
    setData(currentData => currentData.map(item => item.id === id ? { ...item, status } : item));
    // In a real app, this would be a server action to update Firestore
  };

  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Input
          placeholder="Filter by name, email, or destination..."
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
                    {booking.status === 'Pending' && (
                        <div className="flex gap-2 justify-end">
                            <Button variant="outline" size="icon" onClick={() => updateStatus(booking.id!, 'Confirmed')}>
                                <Check className="h-4 w-4" />
                            </Button>
                            <Button variant="outline" size="icon" onClick={() => updateStatus(booking.id!, 'Cancelled')}>
                                <Trash className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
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
