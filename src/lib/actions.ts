"use server";

import * as z from "zod";
import { collection, addDoc, Timestamp } from "firebase/firestore";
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
});

type BookingFormValues = z.infer<typeof bookingFormSchema>;

export async function submitBooking(data: BookingFormValues): Promise<{ success: boolean; error?: string }> {
  const validation = bookingFormSchema.safeParse(data);
  
  if (!validation.success) {
    return { success: false, error: "Invalid data provided." };
  }

  const { name, email, destination, groupSize, bookingDate, comments } = validation.data;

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
      submissionDate: Timestamp.now(), // Changed from createdAt
      comments: comments || "",
      summary,
      status: 'Pending' as const,
      avatarUrl: `https://picsum.photos/seed/${encodeURIComponent(email)}/40/40`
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
