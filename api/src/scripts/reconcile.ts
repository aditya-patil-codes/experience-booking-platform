import "dotenv/config";
import { prisma } from "../lib/prisma";
import { reconcilePayments } from "../services/payments";

// Run by hand: npm run reconcile
async function main() {
  const result = await reconcilePayments();
  console.log(JSON.stringify(result, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
