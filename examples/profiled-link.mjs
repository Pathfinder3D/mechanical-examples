// SPDX-License-Identifier: Apache-2.0
import { base, cut } from "./features.mjs";

// The outline is in the XY plane. Extend the cutter 1 mm past each face.
export default function createModel({ thicknessMm = 4, boreMm = 6.2 } = {}) {
  if (!(thicknessMm > 0 && boreMm > 0 && boreMm < 10))
    throw new RangeError("Use positive thickness and a bore under 10 mm.");
  const cutDepth = thicknessMm + 2;
  return {
    name: "Profiled arm link",
    parts: [
      {
        name: "Tapered link",
        color: "sage",
        features: [
          base("Tapered plate", "extrude", {
            height: thicknessMm,
            points: [
              [-6, -4],
              [-3, -6],
              [8, -6],
              [12, -8],
              [24, -8],
              [29, -6],
              [52, -6],
              [65, -4],
              [66, 4],
              [62, 6],
              [17, 5],
              [3, 7],
              [-6, 5],
            ],
          }),
          cut("Elbow bore", "cylinder", { diameter: boreMm, height: cutDepth }, { at: [0, 0, -1] }),
          cut("Gripper bore", "cylinder", { diameter: boreMm, height: cutDepth }, { at: [60, 0, -1] }),
        ],
      },
    ],
  };
}
