interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Marks page content placed inside the grid (column picker, row menus) that is not flipped. */
export const UPRIGHT_ATTRIBUTE = "data-grid-upright";

/** Read by mirroredGrid.module.css to place the cell editor. */
const MIRROR_AXIS_PROPERTY = "--grid-mirror-axis";

const MOUSE_EVENTS = ["mousedown", "mousemove", "mouseup", "click", "contextmenu"] as const;
const TOUCH_EVENTS = ["touchstart", "touchend"] as const;

const OPPOSITE_ARROW: Record<string, { key: string; keyCode: number }> = {
  ArrowLeft: { key: "ArrowRight", keyCode: 39 },
  ArrowRight: { key: "ArrowLeft", keyCode: 37 },
};

const override = (target: object, values: Record<string, unknown>): void => {
  Object.entries(values).forEach(([name, value]) => {
    Object.defineProperty(target, name, { value, configurable: true });
  });
};

/**
 * Left plus right edge: `edges - x` is the mirror image of `x` inside the grid. Glide measures from
 * the canvas, which is narrower than the grid when there is a vertical scrollbar.
 */
const getEdges = (host: HTMLElement): number => {
  const { left, right } = (host.querySelector("canvas") ?? host).getBoundingClientRect();

  return left + right;
};

/** Glide reports where a cell would be without the flip. Returns where it is on the page. */
export const getMirroredBounds = <T extends Bounds>(host: HTMLElement | null, bounds: T): T =>
  host ? { ...bounds, x: getEdges(host) - bounds.x - bounds.width } : bounds;

/**
 * Glide works out the cell under the pointer as if the grid was not flipped. This gives it the
 * mirrored pointer position and swaps the left and right arrow keys, before Glide sees the event.
 */
export const mirrorGridEvents = (host: HTMLElement): (() => void) => {
  // A column resize or drag goes on when the pointer leaves the grid.
  let isDragging = false;

  const isInGrid = (event: Event): boolean =>
    event.target instanceof Element &&
    host.contains(event.target) &&
    !event.target.closest(`[${UPRIGHT_ATTRIBUTE}]`);

  const placeEditor = (): void => {
    document
      .getElementById("portal")
      ?.style.setProperty(MIRROR_AXIS_PROPERTY, `${getEdges(host)}px`);
  };

  const onMouse = (event: MouseEvent): void => {
    const inGrid = isInGrid(event);

    if (!inGrid && !isDragging) {
      return;
    }

    override(event, { clientX: getEdges(host) - event.clientX });

    if (event.type === "mousedown") {
      isDragging = true;
      placeEditor();
    } else if (event.type === "mouseup") {
      isDragging = false;
    }
  };

  const onTouch = (event: TouchEvent): void => {
    if (!isInGrid(event)) {
      return;
    }

    const edges = getEdges(host);

    placeEditor();
    // The same touch can be in both lists.
    new Set([...Array.from(event.touches), ...Array.from(event.changedTouches)]).forEach(touch =>
      override(touch, { clientX: edges - touch.clientX }),
    );
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (!isInGrid(event)) {
      return;
    }

    placeEditor();

    const opposite = OPPOSITE_ARROW[event.key];

    if (opposite) {
      override(event, { ...opposite, code: opposite.key, which: opposite.keyCode });
    }
  };

  // The browser scrolls a flipped element the wrong way round for sideways wheels and trackpads.
  const onWheel = (event: WheelEvent): void => {
    const scroller = host.querySelector(".dvn-scroller");

    if (!scroller || !event.deltaX || !isInGrid(event)) {
      return;
    }

    if (scroller.scrollWidth <= scroller.clientWidth) {
      return;
    }

    event.preventDefault();
    scroller.scrollBy({ left: -event.deltaX, top: event.deltaY, behavior: "auto" });
  };

  MOUSE_EVENTS.forEach(name => window.addEventListener(name, onMouse, true));
  TOUCH_EVENTS.forEach(name => window.addEventListener(name, onTouch, true));
  window.addEventListener("keydown", onKeyDown, true);
  host.addEventListener("wheel", onWheel, { passive: false });

  return (): void => {
    MOUSE_EVENTS.forEach(name => window.removeEventListener(name, onMouse, true));
    TOUCH_EVENTS.forEach(name => window.removeEventListener(name, onTouch, true));
    window.removeEventListener("keydown", onKeyDown, true);
    host.removeEventListener("wheel", onWheel);
  };
};
