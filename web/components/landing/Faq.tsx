import { Accordion } from "@/components/ui/Accordion";

// Every answer describes what the app really does today.
const QUESTIONS = [
  {
    q: "What happens if I do not pay in time?",
    a: "Your seats are held for 15 minutes. After that they go back on sale by themselves, and you pay nothing. You can book again if there are still seats.",
  },
  {
    q: "Can I cancel a booking?",
    a: "Yes, as long as you have not paid yet. Open My bookings and cancel it there. Cancelling a paid booking is not possible in the app yet.",
  },
  {
    q: "How do I pay?",
    a: "Payment opens in a secure Razorpay window. Wonderly never sees your card number. Your booking is confirmed once Razorpay tells us the payment went through.",
  },
  {
    q: "Which time zone are the dates in?",
    a: "Dates are shown in the time zone of your device. If you are booking a trip abroad, check the local time before you go.",
  },
  {
    q: "Is this a real booking site?",
    a: "Wonderly is a portfolio project. The booking and payment system is real and working, but the listings are samples and payments run in test mode, so no money moves.",
  },
];

export function Faq() {
  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto grid w-full max-w-6xl gap-10 px-5 pt-28 lg:grid-cols-[4fr_7fr] lg:pt-40"
    >
      <h2 id="faq-heading" className="text-4xl font-bold">
        Before you book
      </h2>
      <Accordion items={QUESTIONS} startOpen />
    </section>
  );
}
