import { describe, expect, it } from "vitest";
import { calculateCameraPose } from "@/client/camera/calculate-camera-pose";

describe("calculateCameraPose", () => {
  it("places the grounded third-person camera six metres behind the player", () => {
    expect(
      calculateCameraPose({
        player: { x: 10, y: 2, z: -3 },
        eyeHeight: 1.2,
        forwardX: 0,
        forwardZ: 1,
        pitch: 0,
        firstPerson: false,
        firstPersonForwardOffset: 1.1,
        isFlying: false,
        verticalOffset: 0,
      }),
    ).toEqual({
      position: { x: 10, y: 4.4, z: -9 },
      target: { x: 10, y: 4.28, z: -8 },
    });
  });

  it("uses a five-metre follow distance for flying animals and clamps camera height", () => {
    expect(
      calculateCameraPose({
        player: { x: 0, y: 0, z: 0 },
        eyeHeight: 0.3,
        forwardX: 0,
        forwardZ: 1,
        pitch: 0,
        firstPerson: false,
        firstPersonForwardOffset: 1.1,
        isFlying: true,
        verticalOffset: -3,
      }).position,
    ).toEqual({ x: 0, y: 0.4, z: -5 });
  });

  it("places first-person view at the species-specific forward offset", () => {
    const pose = calculateCameraPose({
      player: { x: 2, y: 1, z: 4 },
      eyeHeight: 0.55,
      forwardX: 0,
      forwardZ: 1,
      pitch: 0,
      firstPerson: true,
      firstPersonForwardOffset: 0.4,
      isFlying: false,
      verticalOffset: 0.08,
    });

    expect(pose.position.x).toBe(2);
    expect(pose.position.y).toBeCloseTo(1.63);
    expect(pose.position.z).toBeCloseTo(4.4);
    expect(pose.target.x).toBe(2);
    expect(pose.target.y).toBeCloseTo(1.63);
    expect(pose.target.z).toBeCloseTo(5.4);
  });

  it("moves the third-person camera vertically along the pitched view vector", () => {
    const pitch = 0.1;
    const pose = calculateCameraPose({
      player: { x: 0, y: 0, z: 0 },
      eyeHeight: 1,
      forwardX: 0,
      forwardZ: 1,
      pitch,
      firstPerson: false,
      firstPersonForwardOffset: 1.1,
      isFlying: false,
      verticalOffset: 0,
    });

    expect(pose.position.y).toBeCloseTo(1 + 1.2 - Math.sin(pitch) * 6);
    expect(pose.position.z).toBeCloseTo(-Math.cos(pitch) * 6);
  });

  it("applies pitch to camera placement and look direction", () => {
    const pose = calculateCameraPose({
      player: { x: 0, y: 0, z: 0 },
      eyeHeight: 1,
      forwardX: 1,
      forwardZ: 0,
      pitch: Math.PI / 2,
      firstPerson: true,
      firstPersonForwardOffset: 1.1,
      isFlying: false,
      verticalOffset: 0,
    });

    expect(pose.position.x).toBeCloseTo(0);
    expect(pose.position.y).toBeCloseTo(2.1);
    expect(pose.position.z).toBeCloseTo(0);
    expect(pose.target.y).toBeCloseTo(3.1);
  });
});
