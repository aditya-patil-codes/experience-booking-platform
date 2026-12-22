-- DropIndex
DROP INDEX "Experience_city_priceCents_idx";

-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "priceEurCents" INTEGER NOT NULL DEFAULT 0;

-- Fill the new column for existing experiences, with the same rates as src/lib/currency.ts.
UPDATE "Experience" SET "priceEurCents" = ROUND("priceCents" * CASE "currency"
  WHEN 'USD' THEN 0.87
  WHEN 'GBP' THEN 1.16
  WHEN 'INR' THEN 0.0098
  ELSE 1
END);

-- CreateIndex
CREATE INDEX "Experience_city_priceEurCents_idx" ON "Experience"("city", "priceEurCents");
