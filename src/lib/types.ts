import type { Timestamp } from 'firebase/firestore';

export type Booking = {
  id?: string;
  name: string;
  email: string;
  phone?: string;
  destination: string;
  groupSize: number;
  bookingDate: Date | Timestamp;
  submissionDate: Timestamp | Date;
  comments: string;
  summary: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  avatarUrl?: string;
};
