"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const STEP_MS = 75; // one flip
const SPINS = 5; // random letters each tile shows before it lands

type Tile = { char: string; prev: string; flips: number };

const pad = (word: string, size: number) => word.toUpperCase().slice(0, size).padEnd(size, " ");

// Split flap board, like a departure board in a train station. Each tile flips through a few
// letters and lands on the right one, starting from the left.
// It is hidden from screen readers: the parent must also say the word as normal text.
export function SplitFlap({ word, size = 9, className }: { word: string; size?: number; className?: string }) {
  const reduced = useReducedMotion();
  const [tiles, setTiles] = useState<Tile[]>(() =>
    [...pad(word, size)].map((char) => ({ char, prev: char, flips: 0 })),
  );

  useEffect(() => {
    const target = pad(word, size);
    let step = 0;

    const id = setInterval(
      () => {
        step += 1;
        setTiles((tiles) =>
          tiles.map((tile, i) => {
            const landed = reduced || step >= i + SPINS;
            const waiting = !landed && step < i;
            const next = landed
              ? target[i]!
              : waiting
                ? tile.char
                : LETTERS[(step * 7 + i * 11) % LETTERS.length]!;
            // Same letter: return the same object, so this tile does not flip.
            return next === tile.char ? tile : { char: next, prev: tile.char, flips: tile.flips + 1 };
          }),
        );
        if (reduced || step >= size + SPINS) clearInterval(id);
      },
      reduced ? 0 : STEP_MS,
    );
    return () => clearInterval(id); // a new word stops the old animation midway
  }, [word, size, reduced]);

  return (
    <span aria-hidden className={cn("flap-board", className)}>
      {tiles.map((tile, i) => (
        <span key={i} className="flap-tile">
          {/* The new letter waits behind, the old one folds away in front of it. */}
          <span className="flap-half flap-top">{tile.char}</span>
          <span className="flap-half flap-bottom">{tile.prev}</span>
          {tile.flips > 0 && (
            // A new key restarts the CSS animation on every flip.
            <span key={tile.flips}>
              <span className="flap-half flap-top flap-fold">{tile.prev}</span>
              <span className="flap-half flap-bottom flap-land">{tile.char}</span>
            </span>
          )}
        </span>
      ))}
    </span>
  );
}
