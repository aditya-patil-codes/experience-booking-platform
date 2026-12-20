import type { StaticImageData } from "next/image";
import type { PhotoSource } from "@/components/Photo";
import { imageUrl } from "./image";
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
import foodWalk2 from "@/public/photos/food-walk-2.jpg";
import foodWalk3 from "@/public/photos/food-walk-3.jpg";
import streetArt2 from "@/public/photos/street-art-2.jpg";
import streetArt3 from "@/public/photos/street-art-3.jpg";
import pottery2 from "@/public/photos/pottery-2.jpg";
import pottery3 from "@/public/photos/pottery-3.jpg";
import bikeTour2 from "@/public/photos/bike-tour-2.jpg";
import bikeTour3 from "@/public/photos/bike-tour-3.jpg";
import cookingClass2 from "@/public/photos/cooking-class-2.jpg";
import cookingClass3 from "@/public/photos/cooking-class-3.jpg";
import photoWalk2 from "@/public/photos/photo-walk-2.jpg";
import photoWalk3 from "@/public/photos/photo-walk-3.jpg";
import wineTasting2 from "@/public/photos/wine-tasting-2.jpg";
import wineTasting3 from "@/public/photos/wine-tasting-3.jpg";
import kayak2 from "@/public/photos/kayak-2.jpg";
import kayak3 from "@/public/photos/kayak-3.jpg";
import historyWalk2 from "@/public/photos/history-walk-2.jpg";
import historyWalk3 from "@/public/photos/history-walk-3.jpg";
import coffee2 from "@/public/photos/coffee-2.jpg";
import coffee3 from "@/public/photos/coffee-3.jpg";
import sunriseHike2 from "@/public/photos/sunrise-hike-2.jpg";
import sunriseHike3 from "@/public/photos/sunrise-hike-3.jpg";
import boat2 from "@/public/photos/boat-2.jpg";
import boat3 from "@/public/photos/boat-3.jpg";

export type Activity = {
  name: string; // shown to people
  match: string; // the words to look for in an experience title, also used as the search
  photo: StaticImageData;
  alt: string;
  by: string; // photographer, credited in the footer
  more: { photo: StaticImageData; by: string }[]; // so a page of bike tours is not one photo 12 times
};

// Stock photos from Unsplash, for experiences without their own photo.
export const ACTIVITIES: Activity[] = [
  { name: "Food walks", match: "Food Walk", photo: foodWalk, alt: "Two cooks turning satay skewers over a smoking grill", by: "Kelvin Zyteng", more: [{ photo: foodWalk2, by: "Bruno Martins" }, { photo: foodWalk3, by: "Daniel Lerman" }] },
  { name: "Cooking classes", match: "Cooking Class", photo: cookingClass, alt: "Three friends shaping pizza dough together at a floured table", by: "Apartment Life", more: [{ photo: cookingClass2, by: "Odiseo Castrejon" }, { photo: cookingClass3, by: "Sweet Life" }] },
  { name: "Pottery workshops", match: "Pottery Workshop", photo: pottery, alt: "Hands shaping a clay bowl on a pottery wheel", by: "Laura Tommasina", more: [{ photo: pottery2, by: "Quino Al" }, { photo: pottery3, by: "Monika Bienert" }] },
  { name: "Bike tours", match: "Bike Tour", photo: bikeTour, alt: "Four people cycling along the waterfront in bright sun", by: "Helio Dilolwa", more: [{ photo: bikeTour2, by: "Miguel A Amutio" }, { photo: bikeTour3, by: "Noralí Nayla" }] },
  { name: "Street art tours", match: "Street Art", photo: streetArt, alt: "Someone walking past a bright yellow and pink mural", by: "John Cobb", more: [{ photo: streetArt2, by: "Samuel Regan-Asante" }, { photo: streetArt3, by: "Mike Von" }] },
  { name: "Photography walks", match: "Photography Walk", photo: photoWalk, alt: "A photographer kneeling on a cobbled street to take a picture", by: "Jahanzeb Ahsan", more: [{ photo: photoWalk2, by: "K X I T H V I S U A L S" }, { photo: photoWalk3, by: "Brad Starkey" }] },
  { name: "Wine tastings", match: "Wine Tasting", photo: wineTasting, alt: "White wine being poured at a long wooden table", by: "Caroline Attwood", more: [{ photo: wineTasting2, by: "Kelsey Chance" }, { photo: wineTasting3, by: "Zan Lazarevic" }] },
  { name: "Boat cruises", match: "Boat Cruise", photo: boat, alt: "A small boat crossing a wide city canal", by: "Daniel Klein", more: [{ photo: boat2, by: "Adrien Olichon" }, { photo: boat3, by: "Secret Travel Guide" }] },
  { name: "Kayak trips", match: "Kayak Trip", photo: kayak, alt: "A person in a green kayak beside an old red dock", by: "Joss Broward", more: [{ photo: kayak2, by: "Matthew Jackson" }, { photo: kayak3, by: "selcuk sarikoz" }] },
  { name: "History walks", match: "History Walk", photo: historyWalk, alt: "People walking down an old town street between painted houses", by: "Alice", more: [{ photo: historyWalk2, by: "Alice" }, { photo: historyWalk3, by: "Tori Lesh" }] },
  { name: "Coffee roasting", match: "Coffee Roasting", photo: coffee, alt: "Fresh coffee beans pouring into a roaster's cooling tray", by: "Tim Mossholder", more: [{ photo: coffee2, by: "Yanapi Senaud" }, { photo: coffee3, by: "Gregory Hayes" }] },
  { name: "Sunrise hikes", match: "Sunrise Hike", photo: sunriseHike, alt: "A small group hiking up a sunlit hill", by: "Luke Porter", more: [{ photo: sunriseHike2, by: "Arthur Poulin" }, { photo: sunriseHike3, by: "Cynthia Magana" }] },
];

// The host's own photo, or else a stock photo that fits the title. The id decides which stock
// photo, so an experience looks the same on every page. Undefined when no activity fits.
export function photoFor(experience: { id: string; title: string; imageKey: string | null }): PhotoSource | undefined {
  const { id, title, imageKey } = experience;
  if (imageKey) return imageUrl(imageKey);
  const activity = activityFor(title);
  if (!activity) return undefined;
  const photos = [activity.photo, ...activity.more.map((m) => m.photo)];
  const sum = [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return photos[sum % photos.length];
}

// Every photo of an experience, the main one first. The host's own photos, or else the stock ones.
export function galleryFor(experience: {
  id: string;
  title: string;
  imageKey: string | null;
  galleryKeys: string[];
}): PhotoSource[] {
  const own = [experience.imageKey, ...experience.galleryKeys].filter((key) => key !== null);
  if (own.length > 0) return own.map(imageUrl);
  const activity = activityFor(experience.title);
  const main = photoFor(experience);
  if (!activity || !main) return [];
  return [main, ...[activity.photo, ...activity.more.map((m) => m.photo)].filter((p) => p !== main)];
}

// Finds the activity by words in the title.
export function activityFor(title: string) {
  const text = title.toLowerCase();
  return ACTIVITIES.find((a) => text.includes(a.match.toLowerCase()));
}

export const PHOTOGRAPHERS = [...new Set(ACTIVITIES.flatMap((a) => [a.by, ...a.more.map((m) => m.by)]))];
