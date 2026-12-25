import { describe, expect, it } from "vitest";
import { isHidden } from "@/core/perception/is-hidden";

const zone = { x: 0, z: 0, radius: 10 };

describe("isHidden", () => {
  it("hides a grounded animal moving below 7 inside a zone", () => {
    expect(
      isHidden({ x: 3, z: 4, speed: 6.99, canFly: false }, [zone]),
    ).toBe(true);
  });

  it("does not hide an animal that can fly", () => {
    expect(
      isHidden({ x: 0, z: 0, speed: 0, canFly: true }, [zone]),
    ).toBe(false);
  });

  it("does not hide an animal moving at exactly 7", () => {
    expect(
      isHidden({ x: 0, z: 0, speed: 7, canFly: false }, [zone]),
    ).toBe(false);
  });

  it("does not hide an animal moving faster than 7", () => {
    expect(
      isHidden({ x: 0, z: 0, speed: 7.01, canFly: false }, [zone]),
    ).toBe(false);
  });

  it("uses a strict zone radius boundary", () => {
    expect(
      isHidden({ x: 10, z: 0, speed: 0, canFly: false }, [zone]),
    ).toBe(false);
  });

  it("does not hide an animal outside every zone", () => {
    expect(
      isHidden({ x: 11, z: 0, speed: 0, canFly: false }, [zone]),
    ).toBe(false);
  });

  it("hides an animal inside any one of several zones", () => {
    const distantZone = { x: 100, z: 100, radius: 5 };

    expect(
      isHidden(
        { x: 99, z: 100, speed: 2, canFly: false },
        [zone, distantZone],
      ),
    ).toBe(true);
  });

  it("does not hide an animal when there are no zones", () => {
    expect(
      isHidden({ x: 0, z: 0, speed: 0, canFly: false }, []),
    ).toBe(false);
  });
});
