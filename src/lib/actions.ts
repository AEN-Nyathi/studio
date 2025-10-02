"use server";

import * as z from "zod";
import { collection, addDoc, doc, updateDoc, Timestamp } from "firebase/firestore";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/firebase";
import { summarizeBookingRequest } from "@/ai/flows/summarize-booking-requests";

const bookingFormSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email({
    message: "Please enter a valid email address.",
  }),
  destination: z.string().min(2, {
    message: "Destination is required.",
  }),
  groupSize: z.coerce.number().int().min(1, {
    message: "Group size must be at least 1.",
  }),
  bookingDate: z.date({
    required_error: "A booking date is required.",
  }),
  comments: z.string().optional(),
  phone: z.string().optional(),
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export async function submitBooking(data: BookingFormValues): Promise<{ success: boolean; error?: string }> {
  const validation = bookingFormSchema.safeParse(data);
  
  if (!validation.success) {
    return { success: false, error: "Invalid data provided." };
  }

  const { name, email, destination, groupSize, bookingDate, comments, phone } = validation.data;

  try {
    let summary = "No comments provided.";
    if (comments && comments.trim().length > 0) {
      const summaryResult = await summarizeBookingRequest({ comments });
      summary = summaryResult.summary;
    }

    const newBooking = {
      name,
      email,
      destination,
      groupSize,
      bookingDate: Timestamp.fromDate(bookingDate),
      submissionDate: Timestamp.now(),
      comments: comments || "",
      summary,
      status: 'Pending' as const,
      avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/40/40`,
      phone: phone || '',
    };

    await addDoc(collection(db, "bookings"), newBooking);

    console.log(`---
    Confirmation Email Sent (Simulated)
    To: ${email}
    Subject: Your Booking Request for ${destination}
    Body: Hi ${name}, we've received your request and will be in touch soon.
    ---`);

    revalidatePath("/");
    revalidatePath("/bookings");
    
    return { success: true };

  } catch (error) {
    console.error("Error submitting booking:", error);
    return { success: false, error: "Failed to submit booking request." };
  }
}

export async function updateBookingStatus(bookingId: string, status: 'Confirmed' | 'Cancelled'): Promise<{ success: boolean; error?: string }> {
    if (!bookingId) {
        return { success: false, error: "Booking ID is required." };
    }

    try {
        const bookingRef = doc(db, "bookings", bookingId);
        await updateDoc(bookingRef, { status });
        
        revalidatePath('/bookings');
        revalidatePath('/');

        return { success: true };
    } catch (error) {
        console.error("Error updating booking status:", error);
        return { success: false, error: "Failed to update booking status." };
    }
}
