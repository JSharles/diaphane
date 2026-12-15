// Side of the photo sent for a profile, in pixels: sharp on the largest
// avatar shown (the 6rem person card, at 2x) and about 100 KB as JPEG.
export const PHOTO_SIZE = 512;

// The browser could not read the file as a picture (not an image, or a
// format it cannot decode, such as HEIC outside Safari).
export class PhotoUnreadableError extends Error {
  constructor() {
    super("This file could not be read as a photo.");
    this.name = "PhotoUnreadableError";
  }
}

// Crops the centre square of a photo and shrinks it to PHOTO_SIZE, as JPEG.
// A smaller photo keeps its size: it is never enlarged. createImageBitmap
// applies the EXIF rotation, so a portrait taken on a phone stays upright.
export async function squarePhoto(file: Blob, size = PHOTO_SIZE): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new PhotoUnreadableError();
  }

  const side = Math.min(bitmap.width, bitmap.height);
  const out = Math.min(size, side);
  const canvas = document.createElement("canvas");
  canvas.width = out;
  canvas.height = out;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new PhotoUnreadableError();
  }
  context.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    out,
    out,
  );
  bitmap.close();

  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new PhotoUnreadableError())),
      "image/jpeg",
      0.88,
    ),
  );
}
