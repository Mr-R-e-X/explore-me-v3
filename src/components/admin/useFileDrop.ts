"use client";

import { useRef, useState, type DragEvent } from "react";

/** Drag-and-drop state + handlers for a file drop zone. Spread `handlers` on the zone element. */
export function useFileDrop(onFiles: (files: File[]) => void, disabled = false) {
  const [dragging, setDragging] = useState(false);
  const depth = useRef(0);

  const handlers = {
    onDragEnter(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      depth.current += 1;
      if (e.dataTransfer.types.includes("Files")) setDragging(true);
    },
    onDragLeave(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      depth.current -= 1;
      if (depth.current <= 0) {
        depth.current = 0;
        setDragging(false);
      }
    },
    onDragOver(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = "copy";
    },
    onDrop(e: DragEvent) {
      e.preventDefault();
      e.stopPropagation();
      depth.current = 0;
      setDragging(false);
      if (disabled) return;
      onFiles(Array.from(e.dataTransfer.files ?? []));
    },
  };

  return { dragging, handlers };
}
