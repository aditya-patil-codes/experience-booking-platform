import type { ExperienceListItem } from "./types";

// The card you just clicked. The loading page shows its title and photo at once, so the photo
// can grow from the card. A plain variable is enough: nothing has to re-render when it changes.
let clicked: ExperienceListItem | null = null;

export const setClickedCard = (experience: ExperienceListItem) => {
  clicked = experience;
};
export const getClickedCard = () => clicked;
export const clearClickedCard = () => {
  clicked = null;
};
