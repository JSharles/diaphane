import { afterEach, describe, expect, it, vi } from "vitest";
import { PhotoUnreadableError, squarePhoto } from "./square-photo";

function stubBitmap(width: number, height: number) {
  const bitmap = { width, height, close: vi.fn() };
  vi.stubGlobal("createImageBitmap", vi.fn().mockResolvedValue(bitmap));
  return bitmap;
}

function stubCanvas(blob: Blob | null = new Blob(["jpeg"], { type: "image/jpeg" })) {
  const drawImage = vi.fn();
  const canvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => ({ drawImage })),
    toBlob: vi.fn((callback: (b: Blob | null) => void) => callback(blob)),
  };
  const original = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation((tag: string) =>
    tag === "canvas" ? (canvas as unknown as HTMLCanvasElement) : original(tag),
  );
  return { canvas, drawImage };
}

describe("squarePhoto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("crops the centre square of a landscape photo and shrinks it to 512px JPEG", async () => {
    const bitmap = stubBitmap(4000, 3000);
    const { canvas, drawImage } = stubCanvas();

    const blob = await squarePhoto(new Blob(["raw"]));

    expect(canvas.width).toBe(512);
    expect(canvas.height).toBe(512);
    expect(drawImage).toHaveBeenCalledWith(bitmap, 500, 0, 3000, 3000, 0, 0, 512, 512);
    expect(canvas.toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.88);
    expect(blob.type).toBe("image/jpeg");
    expect(bitmap.close).toHaveBeenCalled();
  });

  it("never enlarges a small photo", async () => {
    stubBitmap(200, 300);
    const { canvas, drawImage } = stubCanvas();

    await squarePhoto(new Blob(["raw"]));

    expect(canvas.width).toBe(200);
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 50, 200, 200, 0, 0, 200, 200);
  });

  it("says the photo is unreadable when the browser cannot decode it", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("decode")));

    await expect(squarePhoto(new Blob(["raw"]))).rejects.toBeInstanceOf(PhotoUnreadableError);
  });

  it("says the photo is unreadable when no 2D canvas is available", async () => {
    const bitmap = stubBitmap(100, 100);
    const { canvas } = stubCanvas();
    canvas.getContext.mockReturnValue(null as never);

    await expect(squarePhoto(new Blob(["raw"]))).rejects.toBeInstanceOf(PhotoUnreadableError);
    expect(bitmap.close).toHaveBeenCalled();
  });

  it("says the photo is unreadable when the JPEG cannot be written", async () => {
    stubBitmap(100, 100);
    stubCanvas(null);

    await expect(squarePhoto(new Blob(["raw"]))).rejects.toBeInstanceOf(PhotoUnreadableError);
  });
});
