import { useEffect } from "react";

// iOS selection handles send no touchend to the page, so a quiet period also counts as done.
const SETTLE_MS = 800;

export function useSettledSelection(onSettled: (range: Range) => void, onChange: () => void) {
  useEffect(() => {
    let timer: number | undefined;
    let pressing = false;
    const settle = () => {
      const selection = document.getSelection();
      if (selection && !selection.isCollapsed && selection.rangeCount) onSettled(selection.getRangeAt(0));
    };
    const schedule = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, ms);
    };
    const down = () => {
      pressing = true;
    };
    const up = () => {
      pressing = false;
      schedule(0);
    };
    const cancel = () => {
      pressing = false;
    };
    const change = () => {
      window.clearTimeout(timer);
      if (document.getSelection()?.isCollapsed) return;
      onChange();
      if (!pressing) schedule(SETTLE_MS);
    };
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    document.addEventListener("pointercancel", cancel);
    document.addEventListener("selectionchange", change);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", cancel);
      document.removeEventListener("selectionchange", change);
    };
  }, [onSettled, onChange]);
}
