import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatePicker, DateRangePicker } from "../../components/DatePicker";
import { computeCalendarStyle } from "../calendarPosition";

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, right: left + width, bottom: top + height, width, height, x: left, y: top, toJSON() {} }) as DOMRect;

let anchor: DOMRect;
let panelHeight: number;
let onResize: ResizeObserverCallback;
const disconnect = vi.fn();

beforeEach(() => {
  anchor = rect(900, 650, 200, 32);
  panelHeight = 306;
  vi.stubGlobal("innerWidth", 1120);
  vi.stubGlobal("innerHeight", 720);
  vi.stubGlobal("visualViewport", undefined);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return this.classList.contains("rideos-datepicker-popup") ? rect(0, 0, 272, panelHeight) : anchor;
  });
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: ResizeObserverCallback) { onResize = callback; }
    observe() {}
    disconnect = disconnect;
  });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); disconnect.mockClear(); });

function styleAt(position: DOMRect) {
  anchor = position;
  const trigger = document.createElement("div");
  const popup = document.createElement("div");
  popup.className = "rideos-datepicker-popup";
  return computeCalendarStyle(trigger, popup);
}

describe("calendar viewport positioning", () => {
  it("flips above and shifts left at the bottom-right edge", () => {
    expect(styleAt(anchor)).toMatchObject({ left: 840, top: 340, maxHeight: 638, overflow: "auto" });
  });
  it("opens below when there is space and avoids the left edge", () => {
    expect(styleAt(rect(-10, 20, 200, 32))).toMatchObject({ left: 8, top: 56 });
  });
  it("limits both dimensions in a short, narrow viewport", () => {
    vi.stubGlobal("innerWidth", 240);
    vi.stubGlobal("innerHeight", 200);
    expect(styleAt(rect(20, 120, 200, 32))).toMatchObject({ left: 8, top: 8, maxWidth: 224, maxHeight: 108 });
  });
  it("uses the visible viewport bounds while zoomed or with the keyboard open", () => {
    vi.stubGlobal("visualViewport", { width: 600, height: 400, offsetLeft: 100, offsetTop: 50 });
    expect(styleAt(rect(600, 380, 80, 30))).toMatchObject({ left: 420, top: 70, maxWidth: 584, maxHeight: 318 });
  });
  it("uses full scroll content height after the calendar was constrained", () => {
    const popup = document.createElement("div");
    popup.className = "rideos-datepicker-popup";
    panelHeight = 100;
    Object.defineProperty(popup, "scrollHeight", { value: 306 });
    expect(computeCalendarStyle(document.createElement("div"), popup).top).toBe(340);
  });

  for (const range of [false, true]) {
    it(`${range ? "range" : "single"} calendar follows drawer scroll, resize and content changes, and still selects dates`, () => {
      const onChange = vi.fn();
      const view = render(range
        ? <DateRangePicker defaultValue={["2026-10-10", "2026-10-12"]} onChange={onChange} aria-label="calendar" />
        : <DatePicker defaultValue="2026-10-12" onChange={onChange} aria-label="calendar" />);
      fireEvent.click(screen.getByRole("button", { name: "calendar" }));
      const panel = document.querySelector(".rideos-datepicker-popup") as HTMLElement;
      expect(panel.parentElement).toBe(document.body);
      expect(panel.style.left).toBe("840px");
      expect(panel.style.top).toBe("340px");
      anchor = rect(20, 20, 200, 32);
      fireEvent.scroll(view.container);
      expect(panel.style.top).toBe("56px");
      vi.stubGlobal("innerHeight", 280);
      fireEvent(window, new Event("resize"));
      expect(panel.style.maxHeight).toBe("216px");
      anchor = rect(300, 650, 200, 32);
      vi.stubGlobal("innerHeight", 720);
      panelHeight = 330;
      act(() => onResize([], {} as ResizeObserver));
      expect(panel.style.top).toBe("316px");
      expect(panel.style.left).toBe("300px");
      fireEvent.click(within(panel).getByText("20"));
      if (range) fireEvent.click(within(panel).getByText("22"));
      expect(onChange).toHaveBeenLastCalledWith(range ? ["2026-10-20", "2026-10-22"] : "2026-10-20");
      expect(document.querySelector(".rideos-datepicker-popup")).toBeNull();
      expect(disconnect).toHaveBeenCalled();
    });
  }
});
