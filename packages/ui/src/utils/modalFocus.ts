import { useId, useLayoutEffect, useRef } from "react";

const tabbable = "button, [href], input, select, textarea, [contenteditable=true], [tabindex]";
const openDialogs: HTMLElement[] = [];
const floatingPanels = new Map<HTMLElement, HTMLElement>();

export function registerModalPopup(trigger?: HTMLElement | null, panel?: HTMLElement | null) {
  if (!trigger || !panel) return undefined;
  floatingPanels.set(panel, trigger);
  return () => { floatingPanels.delete(panel); };
}

export function useModalFocus<T extends HTMLElement = HTMLElement>(open: boolean, onClose?: () => void) {
  const ref = useRef<T>(null);
  const titleId = useId();
  const close = useRef(onClose);
  useLayoutEffect(() => { close.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    const owner = dialog.ownerDocument;
    const opener = owner.activeElement;
    const nestedIndex = openDialogs.findIndex((item) => dialog.contains(item));
    openDialogs.splice(nestedIndex < 0 ? openDialogs.length : nestedIndex, 0, dialog);

    const isTop = () => openDialogs.at(-1) === dialog;
    const controls = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>(tabbable))
      .filter((element) => element.tabIndex >= 0 && !element.matches(":disabled") && !element.closest("[inert]") && element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible");
    const focusStart = () => (dialog.querySelector<HTMLElement>("[data-modal-initial-focus]") ?? controls(dialog)[0] ?? dialog).focus({ preventScroll: true });
    const panels = () => Array.from(floatingPanels).filter(([panel, trigger]) => panel.isConnected && dialog.contains(trigger));
    if (isTop() && !dialog.contains(opener)) focusStart();

    function containFocus(event: FocusEvent) {
      const target = event.target;
      if (!isTop() || !(target instanceof HTMLElement) || target.closest("dialog:modal")) return;
      if (!dialog?.contains(target) && !panels().some(([panel]) => panel.contains(target))) focusStart();
    }

    function keyboard(event: KeyboardEvent) {
      if (!isTop() || event.defaultPrevented || owner.activeElement?.closest("dialog:modal")) return;
      if (event.key === "Escape" && !panels().length && close.current) {
        event.preventDefault();
        close.current();
      }
      if (event.key !== "Tab" || !dialog) return;
      const popups = panels();
      const popup = popups.find(([panel]) => panel.contains(owner.activeElement));
      if (popup) {
        const [panel, trigger] = popup;
        const items = controls(panel);
        if (owner.activeElement !== (event.shiftKey ? items[0] : items.at(-1))) return;
        event.preventDefault();
        trigger.focus({ preventScroll: true });
        return;
      }
      const items = controls(dialog);
      const active = owner.activeElement;
      if (active === (event.shiftKey ? items[0] : items.at(-1)) || !items.some((item) => item === active)) {
        event.preventDefault();
        ((event.shiftKey ? items.at(-1) : items[0]) ?? dialog).focus({ preventScroll: true });
      }
    }

    owner.addEventListener("focusin", containFocus);
    owner.addEventListener("keydown", keyboard);
    return () => {
      const wasTop = isTop();
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      owner.removeEventListener("focusin", containFocus);
      owner.removeEventListener("keydown", keyboard);
      if (wasTop && opener instanceof HTMLElement && opener.isConnected && !dialog.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return { ref, titleId };
}
