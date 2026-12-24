/// <reference types="vite/client" />
import React, { useState } from "react";
import type { Card } from "../../packages/cards";
import "./artwork.css";
type Subject = Pick<Card, "referenceId" | "faction">;
export function CardArtwork({
  card,
  badge,
}: {
  card: Subject;
  badge?: string;
}) {
  const { referenceId, faction } = card;
  const [failed, setFailed] = useState("");
  const symbol =
    faction === "Monsters"
      ? "\u2666"
      : faction === "Northern Realms"
        ? "\u265c"
        : "\u2726";
  const src = import.meta.env.BASE_URL + "cards/" + referenceId + ".webp";
  return (
    <span
      aria-hidden="true"
      className="artwork"
      data-faction={faction}
      data-reference={referenceId}
    >
      <i>{symbol}</i>
      {failed !== src && (
        <img
          key={src}
          src={src}
          alt=""
          width="480"
          height="720"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(src)}
        />
      )}
      {badge && <b className="role">{badge}</b>}
    </span>
  );
}
