"use client";

import { useRef, useState } from "react";

// Shared "preview, then select" behavior for clickable map areas (D-63).
// - Mouse: hover previews, click selects.
// - Touch: first tap previews, second tap selects.
// - Keyboard: focus previews, Enter or Space selects.
export function usePreviewSelect<Key extends string>(initial: Key | null = null) {
  const [preview, setPreview] = useState<Key | null>(null);
  const [selected, setSelected] = useState<Key | null>(initial);
  const lastPointerType = useRef<string>("mouse");

  function handlersFor(key: Key) {
    return {
      onPointerDown: (e: React.PointerEvent) => {
        lastPointerType.current = e.pointerType;
      },
      onPointerEnter: (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") setPreview(key);
      },
      onPointerLeave: (e: React.PointerEvent) => {
        if (e.pointerType === "mouse") setPreview(null);
      },
      onFocus: () => setPreview(key),
      onBlur: () => setPreview(null),
      onClick: () => {
        if (lastPointerType.current === "touch" && preview !== key) {
          setPreview(key);
          return;
        }
        setSelected(key);
      },
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setSelected(key);
        }
      },
    };
  }

  return { preview, selected, setSelected, active: preview ?? selected, handlersFor };
}
