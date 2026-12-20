-- AlterTable
ALTER TABLE "Experience" ADD COLUMN     "galleryKeys" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "included" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "meetingPoint" TEXT,
ADD COLUMN     "planSteps" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "timeZone" TEXT NOT NULL DEFAULT 'Europe/Berlin';
