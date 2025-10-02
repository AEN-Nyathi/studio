import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { type Booking } from "@/lib/types";
import type { Timestamp } from "firebase/firestore";

export async function getBookings(): Promise<Booking[]> {
  try {
    const bookingsCol = collection(db, "bookings");
    const q = query(bookingsCol, orderBy("submissionDate", "desc"));
    const bookingSnapshot = await getDocs(q);
    const bookingsList = bookingSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            bookingDate: (data.bookingDate as Timestamp).toDate(),
            submissionDate: (data.submissionDate as Timestamp).toDate(),
        } as Booking;
    });
    return bookingsList;
  } catch (error) {
    console.error("Error fetching bookings: ", error);
    return [];
  }
}

export async function getRecentBookings(count: number = 5): Promise<Booking[]> {
    try {
        const bookingsCol = collection(db, "bookings");
        const q = query(bookingsCol, orderBy("submissionDate", "desc"), limit(count));
        const bookingSnapshot = await getDocs(q);
        const bookingsList = bookingSnapshot.docs.map(doc => {
            const data = doc.data();
            return {
                id: doc.id,
                ...data,
                bookingDate: (data.bookingDate as Timestamp).toDate(),
                submissionDate: (data.submissionDate as Timestamp).toDate(),
            } as Booking;
        });
        return bookingsList;
      } catch (error)
      {
        console.error("Error fetching recent bookings: ", error);
        return [];
      }
}
