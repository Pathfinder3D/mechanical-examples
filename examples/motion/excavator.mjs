// SPDX-License-Identifier: Apache-2.0
import { retime } from "../features.mjs";

// Each track pairs elapsed seconds with a joint angle (degrees) or displacement (mm).
export default function movement(cycleSeconds) {
  return retime(
    {
      duration: 29,
      loop: true,
      tracks: [
        {
          body: "House",
          ease: "smooth",
          keys: [
            [0, 0],
            [16, 0],
            [19, 90],
            [24.5, 90],
            [28.5, 0],
            [29, 0],
          ],
        },
        {
          body: "Boom rod",
          ease: "smooth",
          keys: [
            [0, 57.1],
            [4, 26],
            [7, 4.1],
            [9, 12.7],
            [10.5, 8.4],
            [12, 12],
            [16, 46],
            [19, 46],
            [21, 54],
            [24.5, 54],
            [28.5, 57.1],
            [29, 57.1],
          ],
        },
        {
          body: "Stick rod",
          ease: "smooth",
          keys: [
            [0, 33],
            [4, 11.1],
            [7, 6.3],
            [9, 11.6],
            [10.5, 8.7],
            [12, 22],
            [16, 44],
            [19, 44],
            [21, 30],
            [24.5, 30],
            [28.5, 33],
            [29, 33],
          ],
        },
        {
          body: "Bucket rod",
          ease: "smooth",
          keys: [
            [0, 24.6],
            [4, 12.3],
            [7, 16.6],
            [9, 27.3],
            [10.5, 42.5],
            [12, 50],
            [21, 50],
            [24, 16],
            [24.5, 16],
            [28.5, 24.6],
            [29, 24.6],
          ],
        },
      ],
      drives: [
        { body: "House", actuator: "mg996r" },
        { body: "Boom rod", actuator: "l16fast" },
        { body: "Stick rod", actuator: "l16fast" },
        { body: "Bucket rod", actuator: "l16fast" },
      ],
      points: [{ name: "Teeth", body: "Bucket", at: [65.7, 0, -87.5] }],
      trace: { body: "Bucket", at: [65.7, 0, -87.5] },
      payload: 0,
      targets: [],
      waypoints: [
        { name: "Ready", t: 0 },
        { name: "Reach", t: 4 },
        { name: "Touch", t: 7 },
        { name: "Scoop", t: 12 },
        { name: "Lift", t: 16 },
        { name: "Over the bin", t: 19 },
        { name: "Tip out", t: 24 },
      ],
      grips: [],
    },
    cycleSeconds,
  );
}
