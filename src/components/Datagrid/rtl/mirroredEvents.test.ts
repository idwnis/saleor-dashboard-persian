import { getMirroredBounds, mirrorGridEvents, UPRIGHT_ATTRIBUTE } from "./mirroredEvents";

const rect = { left: 100, right: 500, top: 0, bottom: 100, width: 400, height: 100 };

describe("mirroredEvents", () => {
  let host: HTMLDivElement;
  let canvas: HTMLCanvasElement;
  let stop: () => void;

  beforeEach(() => {
    host = document.createElement("div");
    canvas = document.createElement("canvas");
    canvas.getBoundingClientRect = () => rect as DOMRect;
    host.append(canvas);
    document.body.append(host);
    stop = mirrorGridEvents(host);
  });

  afterEach(() => {
    stop();
    document.body.replaceChildren();
  });

  const press = (target: Element, type: string, clientX: number): number => {
    let seen = NaN;
    const listener = (event: Event): void => {
      seen = (event as MouseEvent).clientX;
    };

    window.addEventListener(type, listener, { once: true });
    target.dispatchEvent(new MouseEvent(type, { clientX, bubbles: true }));

    return seen;
  };

  it("mirrors the pointer position inside the grid", () => {
    // Arrange & Act & Assert - 10px from the right edge becomes 10px from the left edge
    expect(press(canvas, "mousemove", 490)).toBe(110);
  });

  it("leaves events outside the grid and on upright content alone", () => {
    // Arrange
    const button = document.createElement("button");

    button.setAttribute(UPRIGHT_ATTRIBUTE, "");
    host.append(button);

    // Act & Assert
    expect(press(document.body, "mousemove", 490)).toBe(490);
    expect(press(button, "mousemove", 490)).toBe(490);
  });

  it("keeps mirroring while a column is dragged outside the grid", () => {
    // Arrange
    press(canvas, "mousedown", 490);

    // Act & Assert
    expect(press(document.body, "mousemove", 50)).toBe(550);
    expect(press(document.body, "mouseup", 50)).toBe(550);
    expect(press(document.body, "mousemove", 50)).toBe(50);
  });

  it("swaps the left and right arrow keys", () => {
    // Arrange
    const keys: string[] = [];

    host.addEventListener("keydown", event => keys.push(event.key));

    // Act
    ["ArrowLeft", "ArrowRight", "ArrowUp"].forEach(key =>
      canvas.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })),
    );

    // Assert
    expect(keys).toEqual(["ArrowRight", "ArrowLeft", "ArrowUp"]);
  });

  it("returns where a cell is on the page", () => {
    // Arrange & Act & Assert
    expect(getMirroredBounds(host, { x: 100, y: 5, width: 50, height: 40 })).toEqual({
      x: 450,
      y: 5,
      width: 50,
      height: 40,
    });
  });

  it("stops after cleanup", () => {
    // Arrange
    stop();

    // Act & Assert
    expect(press(canvas, "mousemove", 490)).toBe(490);
  });
});
