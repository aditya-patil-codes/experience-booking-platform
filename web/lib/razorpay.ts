type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  order_id: string;
  name: string;
  description?: string;
  timeout?: number; // seconds until the popup closes itself
  // Fills fields in Razorpay's window. "card[...]" only makes sense with test keys.
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
    method?: "card";
    "card[number]"?: string;
    "card[expiry]"?: string;
    "card[cvv]"?: string;
  };
  handler: (response: { razorpay_payment_id: string }) => void;
  modal?: { ondismiss?: () => void };
};

type RazorpayInstance = {
  open(): void;
  on(event: "payment.failed", callback: (response: { error: { description: string } }) => void): void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let loading: Promise<void> | null = null;

// Loads Razorpay's checkout script once, only when someone actually pays.
export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();

  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null; // allow a retry
      reject(new Error("Could not load Razorpay"));
    };
    document.body.appendChild(script);
  });

  return loading;
}