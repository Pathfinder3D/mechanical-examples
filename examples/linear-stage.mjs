// SPDX-License-Identifier: Apache-2.0
import { base, cut } from "./features.mjs";

// The carriage slides along X. Its travel limits are −30 mm and +35 mm.
export default function createModel({ carriageMm = 0 } = {}) {
  return {
    name: "Linear positioning stage",
    parts: [
      {
        name: "Mounting bed",
        color: "graphite",
        features: [
          base("Chamfered outline", "extrude", {
            height: 6,
            points: [
              [-78, -27],
              [-73, -32],
              [73, -32],
              [78, -27],
              [78, 27],
              [73, 32],
              [-73, 32],
              [-78, 27],
            ],
          }),
          cut("Mounting hole 1", "cylinder", { diameter: 6, height: 8 }, { at: [-68, -24, -1] }),
          cut("Mounting hole 2", "cylinder", { diameter: 6, height: 8 }, { at: [68, -24, -1] }),
          cut("Mounting hole 3", "cylinder", { diameter: 6, height: 8 }, { at: [-68, 24, -1] }),
          cut("Mounting hole 4", "cylinder", { diameter: 6, height: 8 }, { at: [68, 24, -1] }),
        ],
      },
      {
        name: "Left bearing block",
        parent: "Mounting bed",
        color: "terracotta",
        at: [-61, 0, 6],
        features: [
          base("Upright", "box", { width: 10, depth: 45, height: 22 }),
          cut(
            "Front guide bore",
            "cylinder",
            { diameter: 6.1, height: 12 },
            { at: [-6, -15, 14], rot: [0, 90, 0] },
          ),
          cut(
            "Spindle bore",
            "cylinder",
            { diameter: 6.4, height: 12 },
            { at: [-6, 0, 14], rot: [0, 90, 0] },
          ),
          cut(
            "Rear guide bore",
            "cylinder",
            { diameter: 6.1, height: 12 },
            { at: [-6, 15, 14], rot: [0, 90, 0] },
          ),
        ],
      },
      {
        name: "Right bearing block",
        parent: "Mounting bed",
        color: "terracotta",
        at: [61, 0, 6],
        features: [
          base("Upright", "box", { width: 10, depth: 45, height: 22 }),
          cut(
            "Front guide bore",
            "cylinder",
            { diameter: 6.1, height: 12 },
            { at: [-6, -15, 14], rot: [0, 90, 0] },
          ),
          cut(
            "Spindle bore",
            "cylinder",
            { diameter: 6.4, height: 12 },
            { at: [-6, 0, 14], rot: [0, 90, 0] },
          ),
          cut(
            "Rear guide bore",
            "cylinder",
            { diameter: 6.1, height: 12 },
            { at: [-6, 15, 14], rot: [0, 90, 0] },
          ),
        ],
      },
      {
        name: "Front guide rod",
        parent: "Mounting bed",
        color: "steel",
        at: [-66, -15, 20],
        rot: [0, 90, 0],
        features: [base("Ground rod", "cylinder", { diameter: 6, height: 132 })],
      },
      {
        name: "Rear guide rod",
        parent: "Mounting bed",
        color: "steel",
        at: [-66, 15, 20],
        rot: [0, 90, 0],
        features: [base("Ground rod", "cylinder", { diameter: 6, height: 132 })],
      },
      {
        name: "Drive spindle",
        parent: "Mounting bed",
        color: "brass",
        at: [-69, 0, 20],
        rot: [0, 90, 0],
        joint: { kind: "hinge", axis: "z", min: 0, max: 360, value: 0 },
        features: [base("Shaft", "cylinder", { diameter: 6, height: 151 })],
      },
      {
        name: "Sliding carriage",
        parent: "Mounting bed",
        color: "pewter",
        at: [-4, 0, 11],
        joint: { kind: "slide", axis: "x", min: -30, max: 35, value: carriageMm },
        features: [
          base("Carriage blank", "box", { width: 39, depth: 42, height: 17 }),
          cut(
            "Front guide passage",
            "cylinder",
            { diameter: 6.5, height: 41 },
            { at: [-20.5, -15, 9], rot: [0, 90, 0] },
          ),
          cut(
            "Spindle passage",
            "cylinder",
            { diameter: 7, height: 41 },
            { at: [-20.5, 0, 9], rot: [0, 90, 0] },
          ),
          cut(
            "Rear guide passage",
            "cylinder",
            { diameter: 6.5, height: 41 },
            { at: [-20.5, 15, 9], rot: [0, 90, 0] },
          ),
          cut("Fixture hole 1", "cylinder", { diameter: 3.4, height: 9 }, { at: [-13, -8, 9] }),
          cut("Fixture hole 2", "cylinder", { diameter: 3.4, height: 9 }, { at: [13, -8, 9] }),
          cut("Fixture hole 3", "cylinder", { diameter: 3.4, height: 9 }, { at: [-13, 8, 9] }),
          cut("Fixture hole 4", "cylinder", { diameter: 3.4, height: 9 }, { at: [13, 8, 9] }),
        ],
      },
      {
        name: "Fixture plate",
        parent: "Sliding carriage",
        color: "steel",
        at: [0, 0, 17],
        features: [
          base("Octagonal plate", "extrude", {
            height: 3,
            points: [
              [-20, -10],
              [-16, -14],
              [16, -14],
              [20, -10],
              [20, 10],
              [16, 14],
              [-16, 14],
              [-20, 10],
            ],
          }),
          cut("Clearance hole 1", "cylinder", { diameter: 3.8, height: 5 }, { at: [-13, -8, -1] }),
          cut("Clearance hole 2", "cylinder", { diameter: 3.8, height: 5 }, { at: [13, -8, -1] }),
          cut("Clearance hole 3", "cylinder", { diameter: 3.8, height: 5 }, { at: [-13, 8, -1] }),
          cut("Clearance hole 4", "cylinder", { diameter: 3.8, height: 5 }, { at: [13, 8, -1] }),
        ],
      },
      {
        name: "Handwheel",
        parent: "Drive spindle",
        color: "brass",
        at: [0, 0, 140],
        features: [
          base("Turned rim and hub", "revolve", {
            points: [
              [3, 0],
              [7, 0],
              [7, 4],
              [18, 4],
              [18, 10],
              [15, 10],
              [15, 7],
              [6, 7],
              [6, 11],
              [3, 11],
            ],
          }),
          cut("Lightening hole 1", "cylinder", { diameter: 6, height: 12 }, { at: [10.8, 0, 0] }),
          cut("Lightening hole 2", "cylinder", { diameter: 6, height: 12 }, { at: [0, 10.8, 0] }),
          cut("Lightening hole 3", "cylinder", { diameter: 6, height: 12 }, { at: [-10.8, 0, 0] }),
          cut("Lightening hole 4", "cylinder", { diameter: 6, height: 12 }, { at: [0, -10.8, 0] }),
        ],
      },
    ],
  };
}
