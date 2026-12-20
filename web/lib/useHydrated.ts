import { useSyncExternalStore } from "react";

const subscribe = () => () => {}; // nothing to listen to: the answer changes only once

// False on the server and while React attaches to the server's HTML, then true.
// Unlike a useEffect flag, it is true straight away when you move between pages,
// so there is no extra "Loading..." flash.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true, // in the browser
    () => false, // on the server and during hydration
  );
}
