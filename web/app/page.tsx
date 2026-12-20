import { ActivityIndex } from "@/components/landing/ActivityIndex";
import { CityBoard } from "@/components/landing/CityBoard";
import { Closing, Footer } from "@/components/landing/Closing";
import { Faq } from "@/components/landing/Faq";
import { Hero } from "@/components/landing/Hero";
import { HoldDemo } from "@/components/landing/HoldDemo";
import { HostPreview } from "@/components/landing/HostPreview";
import { JustAdded } from "@/components/landing/JustAdded";
import { SearchSection } from "@/components/landing/SearchSection";
import { SeatsLeft } from "@/components/landing/SeatsLeft";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <SearchSection />
        <JustAdded />
        <ActivityIndex />
        <CityBoard />
        <HoldDemo />
        <SeatsLeft />
        <HostPreview />
        <Faq />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
