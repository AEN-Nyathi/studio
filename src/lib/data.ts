import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { type Booking } from "@/lib/types";
import type { Timestamp } from "firebase/firestore";

function normalizeBooking(doc: any): Booking {
    const data = doc.data();
    
    const submissionDate = data.submissionDate || data.timestamp;
    const bookingDate = data.bookingDate || data.dates;

    return {
        id: doc.id,
        name: data.name || '',
        email: data.email || '',
        phone: data.phone || '',
        destination: data.destination || '',
        groupSize: data.groupSize || 1,
        bookingDate: bookingDate ? (bookingDate as Timestamp).toDate() : new Date(),
        submissionDate: submissionDate ? (submissionDate as Timestamp).toDate() : new Date(),
        comments: data.comments || data.message || '',
        summary: data.summary || '',
        status: data.status || 'Pending',
        avatarUrl: data.avatarUrl || `https://picsum.photos/seed/${encodeURIComponent(data.email || '')}/40/40`,
    };
}


export async function getBookings(): Promise<Booking[]> {
  try {
    const bookingsCol = collection(db, "bookings");
    const q = query(bookingsCol, orderBy("submissionDate", "desc"));
    
    let bookingSnapshot;
    try {
        bookingSnapshot = await getDocs(q);
    } catch (e) {
        console.warn("Could not query by 'submissionDate', falling back to 'timestamp'");
        const fallbackQuery = query(bookingsCol, orderBy("timestamp", "desc"));
        bookingSnapshot = await getDocs(fallbackQuery);
    }

    const bookingsList = bookingSnapshot.docs.map(normalizeBooking);
    return bookingsList;
  } catch (error) {
    console.error("Error fetching bookings: ", error);
    // If the primary query fails, attempt a more generic fetch without ordering
    try {
        console.log("Attempting fallback fetch without ordering...");
        const bookingsCol = collection(db, "bookings");
        const fallbackSnapshot = await getDocs(bookingsCol);
        const bookingsList = fallbackSnapshot.docs.map(normalizeBooking);
        // Manual sort on the client-side as a last resort
        return bookingsList.sort((a, b) => (b.submissionDate as Date).getTime() - (a.submissionDate as Date).getTime());
    } catch (fallbackError) {
        console.error("Fallback fetch also failed: ", fallbackError);
        return [];
    }
  }
}

export async function getRecentBookings(count: number = 5): Promise<Booking[]> {
    try {
        const bookingsCol = collection(db, "bookings");
        let q;
        try {
          q = query(bookingsCol, orderBy("submissionDate", "desc"), limit(count));
          const snapshot = await getDocs(q);
          if (snapshot.empty) {
            throw new Error("submissionDate query empty, attempting fallback");
          }
          return snapshot.docs.map(normalizeBooking);
        } catch (e) {
          console.warn("Could not query by 'submissionDate' for recent bookings, falling back to 'timestamp'");
          q = query(bookingsCol, orderBy("timestamp", "desc"), limit(count));
          const snapshot = await getDocs(q);
          return snapshot.docs.map(normalizeBooking);
        }
      } catch (error)
      {
        console.error("Error fetching recent bookings: ", error);
        return [];
      }
}
