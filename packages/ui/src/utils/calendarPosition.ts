import { useLayoutEffect, useState } from "react";
import type { CSSProperties, RefObject } from "react";

/** Keep portalled calendars inside the visible viewport, including a zoomed viewport. */
export function computeCalendarStyle(trigger: HTMLElement, popup: HTMLElement): CSSProperties {
  const gap = 4;
  const margin = 8;
  const viewport = window.visualViewport;
  const leftEdge = (viewport?.offsetLeft ?? 0) + margin;
  const topEdge = (viewport?.offsetTop ?? 0) + margin;
  const viewportWidth = viewport?.width ?? (document.documentElement.clientWidth || window.innerWidth);
  const viewportHeight = viewport?.height ?? window.innerHeight;
  const availableWidth = Math.max(1, viewportWidth - margin * 2);
  const availableHeight = Math.max(1, viewportHeight - margin * 2);
  const rightEdge = leftEdge + availableWidth;
  const bottomEdge = topEdge + availableHeight;
  const anchor = trigger.getBoundingClientRect();
  const panel = popup.getBoundingClientRect();
  // scrollHeight retains the full content height after maxHeight has constrained the panel.
  const borderHeight = Math.max(0, popup.offsetHeight - popup.clientHeight);
  const naturalHeight = Math.max(panel.height, popup.scrollHeight + borderHeight);
  const width = Math.min(panel.width, availableWidth);
  const below = Math.max(0, bottomEdge - anchor.bottom - gap);
  const above = Math.max(0, anchor.top - gap - topEdge);
  const openUp = naturalHeight > below && above > below;
  const maxHeight = Math.max(1, Math.min(availableHeight, openUp ? above : below));
  const height = Math.min(naturalHeight, maxHeight);
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

  return {
    position: "fixed",
    left: clamp(anchor.left, leftEdge, rightEdge - width),
    top: clamp(openUp ? anchor.top - gap - height : anchor.bottom + gap, topEdge, bottomEdge - height),
    maxWidth: availableWidth,
    maxHeight,
    boxSizing: "border-box",
    overflow: "auto",
    overscrollBehavior: "contain",
    zIndex: "calc(var(--rideos-z-overlay, 1200) + 20)",
  };
}

export function useCalendarPosition(
  triggerRef: RefObject<HTMLElement | null>,
  popupRef: RefObject<HTMLElement | null>,
  open: boolean,
) {
  const [style, setStyle] = useState<CSSProperties>({ visibility: "hidden" });
  useLayoutEffect(() => {
    if (!open) return undefined;
    const update = () => {
      const trigger = triggerRef.current;
      const popup = popupRef.current;
      if (!trigger || !popup) return;
      const next = computeCalendarStyle(trigger, popup);
      setStyle((previous) =>
        previous.visibility !== "hidden" && Object.entries(next).every(([key, value]) => previous[key as keyof CSSProperties] === value)
          ? previous
          : next,
      );
    };
    update();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    if (triggerRef.current) observer?.observe(triggerRef.current);
    if (popupRef.current) observer?.observe(popupRef.current);
    const viewport = window.visualViewport;
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    viewport?.addEventListener("resize", update);
    viewport?.addEventListener("scroll", update);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      viewport?.removeEventListener("resize", update);
      viewport?.removeEventListener("scroll", update);
    };
  }, [open, triggerRef, popupRef]);
  return style;
}
