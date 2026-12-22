// Razorpay's test card for Indian payments, from their "Test Card Details" page.
// It only works with test keys, so filling it in can never move real money.
export const TEST_CARD = {
  number: "4100 2800 0000 1007",
  cvv: "123",
  otp: "1234", // any 4 to 10 digits pass, fewer than 4 fail on purpose
  contact: "+919000090000", // the sample number from Razorpay's docs. Test mode never messages it
};

// December, two years ahead: always in the future, and easy to read.
export const testCardExpiry = () => `12/${String((new Date().getFullYear() + 2) % 100).padStart(2, "0")}`;

// Test keys start with rzp_test_. Live keys never get the test card.
export const isTestKey = (key: string) => key.startsWith("rzp_test_");
