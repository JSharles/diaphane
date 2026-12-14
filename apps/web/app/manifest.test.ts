import { describe, expect, it } from "vitest";
import manifest from "./manifest";

describe("manifest", () => {
  it("names the app and lists the brand icons, including a maskable one", () => {
    const result = manifest();

    expect(result.name).toBe("Diaphane");
    expect(result.icons?.map((icon) => icon.src)).toEqual([
      "/icon-192.png",
      "/icon-512.png",
      "/icon-maskable-512.png",
    ]);
    expect(result.icons?.at(-1)?.purpose).toBe("maskable");
  });
});
