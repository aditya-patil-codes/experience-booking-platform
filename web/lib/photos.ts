import type { StaticImageData } from "next/image";
import bikeTour from "@/public/photos/bike-tour.jpg";
import boat from "@/public/photos/boat.jpg";
import coffee from "@/public/photos/coffee.jpg";
import cookingClass from "@/public/photos/cooking-class.jpg";
import foodWalk from "@/public/photos/food-walk.jpg";
import historyWalk from "@/public/photos/history-walk.jpg";
import kayak from "@/public/photos/kayak.jpg";
import photoWalk from "@/public/photos/photo-walk.jpg";
import pottery from "@/public/photos/pottery.jpg";
import streetArt from "@/public/photos/street-art.jpg";
import sunriseHike from "@/public/photos/sunrise-hike.jpg";
import wineTasting from "@/public/photos/wine-tasting.jpg";

export type Activity = {
  name: string; // shown to people
  match: string; // the words to look for in an experience title, also used as the search
  photo: StaticImageData;
  alt: string;
  by: string; // photographer, credited in the footer
};

// Hosts cannot upload photos yet, so each activity has one photo from Unsplash.
export const ACTIVITIES: Activity[] = [
  { name: "Food walks", match: "Food Walk", photo: foodWalk, alt: "Two cooks turning satay skewers over a smoking grill", by: "Kelvin Zyteng" },
  { name: "Cooking classes", match: "Cooking Class", photo: cookingClass, alt: "Three friends shaping pizza dough together at a floured table", by: "Apartment Life" },
  { name: "Pottery workshops", match: "Pottery Workshop", photo: pottery, alt: "Hands shaping a clay bowl on a pottery wheel", by: "Laura Tommasina" },
  { name: "Bike tours", match: "Bike Tour", photo: bikeTour, alt: "Four people cycling along the waterfront in bright sun", by: "Helio Dilolwa" },
  { name: "Street art tours", match: "Street Art", photo: streetArt, alt: "Someone walking past a bright yellow and pink mural", by: "John Cobb" },
  { name: "Photography walks", match: "Photography Walk", photo: photoWalk, alt: "A photographer kneeling on a cobbled street to take a picture", by: "Jahanzeb Ahsan" },
  { name: "Wine tastings", match: "Wine Tasting", photo: wineTasting, alt: "White wine being poured at a long wooden table", by: "Caroline Attwood" },
  { name: "Boat cruises", match: "Boat Cruise", photo: boat, alt: "A small boat crossing a wide city canal", by: "Daniel Klein" },
  { name: "Kayak trips", match: "Kayak Trip", photo: kayak, alt: "A person in a green kayak beside an old red dock", by: "Joss Broward" },
  { name: "History walks", match: "History Walk", photo: historyWalk, alt: "People walking down an old town street between painted houses", by: "Alice" },
  { name: "Coffee roasting", match: "Coffee Roasting", photo: coffee, alt: "Fresh coffee beans pouring into a roaster's cooling tray", by: "Tim Mossholder" },
  { name: "Sunrise hikes", match: "Sunrise Hike", photo: sunriseHike, alt: "A small group hiking up a sunlit hill", by: "Luke Porter" },
];

// Finds the photo for an experience by its title. Undefined when no activity fits.
export function activityFor(title: string) {
  const text = title.toLowerCase();
  return ACTIVITIES.find((a) => text.includes(a.match.toLowerCase()));
}
