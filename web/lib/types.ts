export type Role = "HOST" | "CUSTOMER";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type Experience = {
  id: string;
  hostId: string;
  title: string;
  description: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  imageKey: string | null; // the host's own photo
  galleryKeys: string[]; // up to 4 more
  timeZone: string; // dates are shown in this zone
  planSteps: string[];
  included: string[];
  meetingPoint: string | null;
  createdAt: string; // dates arrive as text in JSON
};

export type Slot = {
  id: string;
  experienceId: string;
  startsAt: string;
  capacity: number;
};

export type ExperienceListItem = {
  id: string;
  title: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  imageKey: string | null;
  timeZone: string;
  host: { name: string };
  slots: { startsAt: string }[]; // at most 1: the next upcoming slot
};

export type Paginated<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type SlotWithSeats = Slot & { seatsLeft: number };

export type ExperienceDetail = Experience & {
  host: { id: string; name: string };
  slots: SlotWithSeats[];
};

export type BookingStatus = "PENDING" | "PAID" | "CONFIRMED" | "CANCELLED" | "REFUNDED" | "EXPIRED";

export type Booking = {
  id: string;
  slotId: string;
  seats: number;
  status: BookingStatus;
  expiresAt: string | null;
  createdAt: string;
};

export type MyBooking = Booking & {
  // Null until the customer starts paying. A cancelled booking with SUCCEEDED is owed a refund.
  payment: { amountCents: number; currency: string; status: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED" } | null;
  slot: {
    startsAt: string;
    experience: { id: string; title: string; city: string; priceCents: number; currency: string; imageKey: string | null; timeZone: string; meetingPoint: string | null };
  };
};

export type HostSlot = {
  id: string;
  startsAt: string;
  capacity: number;
  seatsTaken: number;
  seatsLeft: number;
};

export type HostExperience = Experience & { slots: HostSlot[] };

export type NewExperience = {
  title: string;
  description: string;
  city: string;
  priceCents: number;
  currency: string;
  durationMinutes: number;
  timeZone: string;
  planSteps: string[];
  included: string[];
  meetingPoint: string | null;
};

// What POST /bookings/:id/pay returns: everything the checkout popup needs.
export type Checkout = {
  orderId: string;
  amountCents: number;
  currency: string;
  keyId: string;
};