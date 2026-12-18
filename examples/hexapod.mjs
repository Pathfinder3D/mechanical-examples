// SPDX-License-Identifier: Apache-2.0
import { base, cut, join } from "./features.mjs";
import movement from "./motion/hexapod.mjs";

// Reuse one mounting envelope for all MG996R servos.
const mg996r = () => [
  base("Case", "box", { width: 40.7, depth: 19.7, height: 36.6 }, { at: [10.15, 0, -26.6] }),
  join("Ears", "box", { width: 54, depth: 19.7, height: 2.5 }, { at: [10.15, 0, 0] }),
  cut(
    "Ear holes",
    "hole",
    { diameter: 4.4, height: 0 },
    { at: [10.15, 0, 2.5], pattern: { kind: "grid", count: [2, 2], step: [49, 10] } },
  ),
  join("Output housing", "cylinder", { diameter: 13, height: 3 }, { at: [0, 0, 9.5] }),
  join("Output shaft", "cylinder", { diameter: 5.8, height: 4.3 }, { at: [0, 0, 12] }),
];

// Reuse one mounting envelope for all SG90 servos.
const sg90 = () => [
  base("Case", "box", { width: 22.8, depth: 12.2, height: 22.7 }, { at: [5.3, 0, -15.9] }),
  join("Ears", "box", { width: 32.2, depth: 12.2, height: 2.5 }, { at: [5.3, 0, 0] }),
  cut(
    "Ear holes",
    "hole",
    { diameter: 2.2, height: 0 },
    { at: [5.3, 0, 2.5], pattern: { kind: "line", count: 2, step: [27.8, 0] } },
  ),
  join("Output housing", "cylinder", { diameter: 11.8, height: 4.5 }, { at: [0, 0, 6.3] }),
  join("Output shaft", "cylinder", { diameter: 4.8, height: 3.7 }, { at: [0, 0, 10.3] }),
];

// Stagger the servo plates to clear the chassis. Opposite corners share a profile.
// The thigh offset along local Y is the negative knee offset along local Z.
const near = { offset: 4, thighClearance: 80, kneeClearance: 140 };
const middle = { offset: -9, thighClearance: 75, kneeClearance: 122 };
const far = { offset: -22, thighClearance: 98, kneeClearance: 158 };

// Leg codes combine front, middle or rear with left or right.
const stations = {
  FR: { x: 57.5, y: -37.5, yaw: -70, hipYaw: -135, mount: near },
  RR: { x: -57.5, y: -37.5, yaw: -110, hipYaw: 135, mount: far },
  ML: { x: 0, y: 50, yaw: 90, hipYaw: 180, mount: middle },
  MR: { x: 0, y: -50, yaw: -90, hipYaw: 180, mount: middle },
  FL: { x: 57.5, y: 37.5, yaw: 70, hipYaw: 135, mount: far },
  RL: { x: -57.5, y: 37.5, yaw: 110, hipYaw: -135, mount: near },
};

function leg(code) {
  const { x, y, yaw, mount } = stations[code];
  const { offset } = mount;
  return [
    {
      name: `Leg ${code} Coxa`,
      parent: "Chassis",
      color: "steel",
      density: 1240,
      at: [x, y, 0],
      rot: [0, 0, yaw],
      joint: { kind: "hinge", axis: "z", min: -35, max: 35, value: 0 },
      features: [
        base(
          "Thigh servo plate",
          "extrude",
          {
            height: 6,
            points: [
              [-10, -39.5],
              [24.5, -39.5],
              [24.5, 20],
              [-10, 20],
            ],
          },
          { at: [0, offset + 6, 0], rot: [90, 0, 0] },
        ),
        join(
          "Hip horn plate",
          "box",
          { width: 24, depth: mount === far ? 34 : 24, height: 6 },
          { at: [0, mount === far ? -5 : 0, 19] },
        ),
        cut(
          "Hip horn bolt slot",
          "extrude",
          {
            height: 5,
            points: [
              [9.2, -1.65],
              [9.2, 1.65],
              [3.2, 1.65],
              [1.5, 3.6],
              [-1.5, 3.6],
              [-3.2, 1.65],
              [-9.2, 1.65],
              [-9.2, -1.65],
              [-3.2, -1.65],
              [-1.5, -3.6],
              [1.5, -3.6],
              [3.2, -1.65],
            ],
          },
          { at: [0, 0, 21] },
        ),
        cut(
          "MG996R pocket",
          "extrude",
          {
            height: 20.1,
            points: [
              [-10.4, -26.8],
              [30.7, -26.8],
              [30.7, 0],
              [37.35, 0],
              [37.35, mount.thighClearance],
              [-17.05, mount.thighClearance],
              [-17.05, 0],
              [-10.4, 0],
            ],
          },
          { at: [22.05, offset, 0], rot: [180, 90, 0], mount: `Servo ${code} Thigh`, clearance: true },
        ),
        cut(
          "MG996R screws",
          "hole",
          { diameter: 2.5, height: 0, screw: 3 },
          {
            at: [12, offset, -10.15],
            rot: [90, 90, 0],
            mount: `Servo ${code} Thigh`,
            pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
          },
        ),
      ],
    },
    {
      name: `Leg ${code} Femur`,
      parent: `Leg ${code} Coxa`,
      color: "terracotta",
      density: 1240,
      at: [12, 0, 0],
      rot: [90, 0, 0],
      joint: { kind: "hinge", axis: "z", min: -30, max: 40, value: 0 },
      features: [
        base(
          "Thigh link plate",
          "extrude",
          {
            height: 5,
            points:
              mount !== near
                ? [
                    [-5.83, 10.49],
                    [-11.54, 3.3],
                    [-10.49, -5.83],
                    [-3.3, -11.54],
                    [5.83, -10.49],
                    [50.83, 14.51],
                    [56.54, 21.7],
                    [55.49, 30.83],
                    [48.3, 36.54],
                    [39.17, 35.49],
                  ]
                : [
                    [-3.89, 6.99],
                    [-10.9, 2],
                    [-10.49, -5.83],
                    [-3.3, -11.54],
                    [5.83, -10.49],
                    [50.83, 14.51],
                    [56.54, 21.7],
                    [55.49, 30.83],
                    [47.5, 35.2],
                    [41.11, 31.99],
                  ],
          },
          { at: [0, 0, 17.5 - offset] },
        ),
        cut(
          "Thigh horn bolt slot",
          "extrude",
          {
            height: 6,
            points: [
              [8.84, 3.03],
              [7.24, 5.91],
              [2, 3],
              [-0.44, 3.88],
              [-3.06, 2.42],
              [-3.6, -0.11],
              [-8.84, -3.03],
              [-7.24, -5.91],
              [-2, -3],
              [0.44, -3.88],
              [3.06, -2.42],
              [3.6, 0.11],
            ],
          },
          { at: [0, 0, 17 - offset] },
        ),
        cut(
          "Knee horn bolt slot",
          "extrude",
          {
            height: 6,
            points: [
              [53.84, 28.03],
              [52.24, 30.91],
              [47, 28],
              [44.56, 28.88],
              [41.94, 27.42],
              [41.4, 24.89],
              [36.16, 21.97],
              [37.76, 19.09],
              [43, 22],
              [45.44, 21.12],
              [48.06, 22.58],
              [48.6, 25.11],
            ],
          },
          { at: [0, 0, 17 - offset] },
        ),
      ],
    },
    {
      name: `Leg ${code} Tibia`,
      parent: `Leg ${code} Femur`,
      color: "pewter",
      density: 1240,
      at: [45, 25, 0],
      joint: { kind: "hinge", axis: "z", min: -40, max: 40, value: 0 },
      features: [
        base(
          "Shin with knee servo plate",
          "extrude",
          {
            height: 6,
            points:
              mount === middle
                ? [
                    [-12.5, 19.5],
                    [-12.5, -39.5],
                    [24, -95],
                    [30, -95],
                    [33, -90],
                    [19, -25],
                    [19, 19.5],
                  ]
                : [
                    [-12.5, 19.5],
                    [-12.5, -39.5],
                    [14.5, -80],
                    [30.8, -80],
                    [19, -25],
                    [19, 19.5],
                  ],
          },
          { at: [0, 0, -offset - 6] },
        ),
        ...(mount === middle
          ? []
          : [
              join(
                "Foot strut",
                "extrude",
                {
                  height: 6,
                  points:
                    mount === far
                      ? [
                          [16, -60],
                          [16, -72],
                          [1.5, -95],
                          [6.5, -95],
                          [22, -76],
                          [22, -60],
                        ]
                      : [
                          [-10, -76],
                          [1.5, -95],
                          [6.5, -95],
                          [-4, -72],
                          [-4, -60],
                          [-10, -60],
                        ],
                },
                { at: [30, 0, 0], rot: [0, -90, 0] },
              ),
            ]),
        cut(
          "MG996R pocket",
          "extrude",
          {
            height: 20.1,
            points: [
              [-10.4, -26.8],
              [30.7, -26.8],
              [30.7, 0],
              [37.35, 0],
              [37.35, mount.kneeClearance],
              [-17.05, mount.kneeClearance],
              [-17.05, 0],
              [-10.4, 0],
            ],
          },
          { at: [10.05, 0, -offset], rot: [90, 0, -90], mount: `Servo ${code} Knee`, clearance: true },
        ),
        cut(
          "MG996R screws",
          "hole",
          { diameter: 2.5, height: 0, screw: 3 },
          {
            at: [0, -10.15, -offset],
            rot: [0, 0, -90],
            mount: `Servo ${code} Knee`,
            pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
          },
        ),
      ],
    },
  ];
}

function legServo(name, parent, at, rot) {
  return {
    name,
    parent,
    color: "graphite",
    density: 1816,
    noPrint: true,
    stock: "mg996r",
    at,
    rot,
    features: mg996r(),
  };
}

function hip(code) {
  const { x, y, hipYaw } = stations[code];
  return legServo(`Servo ${code} Hip`, "Chassis", [x, y, 42.5], [180, 0, hipYaw]);
}
function thigh(code) {
  return legServo(
    `Servo ${code} Thigh`,
    `Leg ${code} Coxa`,
    [12, stations[code].mount.offset, 0],
    [90, 90, 0],
  );
}
function knee(code) {
  return legServo(
    `Servo ${code} Knee`,
    `Leg ${code} Tibia`,
    [0, 0, -stations[code].mount.offset],
    [0, 0, -90],
  );
}

// Six three-joint legs support a chassis, sensor head and linkage gripper.
export default function createModel({ cycleSeconds = 4 } = {}) {
  return {
    name: "Hexapod walker robot",
    parts: [
      {
        name: "Chassis",
        color: "graphite",
        density: 1240,
        at: [0, 0, 70],
        joint: { kind: "slide", axis: "x", min: 0, max: 120, value: 0 },
        features: [
          base(
            "Profile extrusion",
            "extrude",
            {
              height: 6,
              points: [
                [-50.88, -64.2],
                [27.5, -64.2],
                [34.8, -71.51],
                [42.79, -72.29],
                [78, -37.08],
                [78, 37.08],
                [42.79, 72.29],
                [34.8, 71.51],
                [27.5, 64.2],
                [-50.88, 64.2],
                [-92, 23.08],
                [-92, -23.08],
              ],
            },
            { at: [0, 0, 34] },
          ),
          join(
            "Turret servo tower",
            "box",
            { width: 34, depth: 18, height: 17.4 },
            { at: [-25.5, 0, 39.5] },
          ),
          join("Neck servo tower", "box", { width: 34, depth: 18, height: 17.4 }, { at: [46.5, 0, 39.5] }),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -205],
                [37.35, -205],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [0, -39.95, 42.5], rot: [-90, 0, 180], mount: "Servo MR Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [0, -50, 32.3], rot: [0, 0, 180], mount: "Servo MR Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [-10.15, -50, 40],
              rot: [0, 0, 180],
              mount: "Servo MR Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -205],
                [37.35, -205],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [0, 60.05, 42.5], rot: [-90, 0, 180], mount: "Servo ML Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [0, 50, 32.3], rot: [0, 0, 180], mount: "Servo ML Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [-10.15, 50, 40],
              rot: [0, 0, 180],
              mount: "Servo ML Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -220],
                [37.35, -220],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [50.394, -30.394, 42.5], rot: [-90, 0, -135], mount: "Servo FR Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [57.5, -37.5, 32.3], rot: [0, 0, -135], mount: "Servo FR Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [50.323, -44.677, 40],
              rot: [0, 0, -135],
              mount: "Servo FR Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -220],
                [37.35, -220],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [64.606, 44.606, 42.5], rot: [-90, 0, 135], mount: "Servo FL Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [57.5, 37.5, 32.3], rot: [0, 0, 135], mount: "Servo FL Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [50.323, 44.677, 40],
              rot: [0, 0, 135],
              mount: "Servo FL Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -220],
                [37.35, -220],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [-50.394, -30.394, 42.5], rot: [-90, 0, 135], mount: "Servo RR Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [-57.5, -37.5, 32.3], rot: [0, 0, 135], mount: "Servo RR Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [-64.677, -30.323, 40],
              rot: [0, 0, 135],
              mount: "Servo RR Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "MG996R pocket",
            "extrude",
            {
              height: 20.1,
              points: [
                [-17.05, -220],
                [37.35, -220],
                [37.35, 2.5],
                [30.7, 2.5],
                [30.7, 10.2],
                [-10.4, 10.2],
                [-10.4, 2.5],
                [-17.05, 2.5],
              ],
            },
            { at: [-64.606, 44.606, 42.5], rot: [-90, 0, -135], mount: "Servo RL Hip", clearance: true },
          ),
          cut(
            "MG996R shaft opening",
            "hole",
            { diameter: 13.4, height: 0 },
            { at: [-57.5, 37.5, 32.3], rot: [0, 0, -135], mount: "Servo RL Hip", clearance: true },
          ),
          cut(
            "MG996R screws",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            {
              at: [-64.677, 30.323, 40],
              rot: [0, 0, -135],
              mount: "Servo RL Hip",
              pattern: { kind: "grid", count: [2, 2], step: [49, 10] },
            },
          ),
          cut(
            "SG90 pocket",
            "extrude",
            {
              height: 12.6,
              points: [
                [-6.3, -16.1],
                [16.9, -16.1],
                [16.9, 0],
                [21.6, 0],
                [21.6, 200],
                [-11, 200],
                [-11, 0],
                [-6.3, 0],
              ],
            },
            { at: [-20, -6.3, 56.9], rot: [90, 0, 180], mount: "Servo Turret", clearance: true },
          ),
          cut(
            "SG90 screws",
            "hole",
            { diameter: 1.6, height: 0, screw: 2 },
            {
              at: [-25.3, 0, 56.9],
              rot: [0, 0, 180],
              mount: "Servo Turret",
              pattern: { kind: "line", count: 2, step: [27.8, 0] },
            },
          ),
          cut(
            "SG90 pocket",
            "extrude",
            {
              height: 12.6,
              points: [
                [-6.3, -16.1],
                [16.9, -16.1],
                [16.9, 0],
                [21.6, 0],
                [21.6, 217],
                [-11, 217],
                [-11, 0],
                [-6.3, 0],
              ],
            },
            { at: [52, -6.3, 56.9], rot: [90, 0, 180], mount: "Servo Neck", clearance: true },
          ),
          cut(
            "SG90 screws",
            "hole",
            { diameter: 1.6, height: 0, screw: 2 },
            {
              at: [46.7, 0, 56.9],
              rot: [0, 0, 180],
              mount: "Servo Neck",
              pattern: { kind: "line", count: 2, step: [27.8, 0] },
            },
          ),
        ],
      },
      ...Object.keys(stations).flatMap(leg),
      {
        name: "Turret Base",
        parent: "Chassis",
        color: "brass",
        density: 1240,
        at: [-20, 0, 72],
        joint: { kind: "hinge", axis: "z", min: -90, max: 90, value: 0 },
        features: [
          base("Turret disc", "cylinder", { diameter: 56, height: 7 }),
          join(
            "Shoulder servo plate",
            "box",
            { width: 34, depth: 16.5, height: 4 },
            { at: [-5.5, 19.1, 14.75], rot: [90, 0, 0] },
          ),
          cut(
            "SG90 pocket",
            "extrude",
            {
              height: 12.6,
              points: [
                [-6.3, -16.1],
                [16.9, -16.1],
                [16.9, 0],
                [21.6, 0],
                [21.6, 75],
                [-11, 75],
                [-11, 0],
                [-6.3, 0],
              ],
            },
            { at: [0, 15.1, 7.7], rot: [0, 0, 180], mount: "Servo Shoulder", clearance: true },
          ),
          cut(
            "SG90 screws",
            "hole",
            { diameter: 1.6, height: 0, screw: 2 },
            {
              at: [-5.3, 15.1, 14],
              rot: [-90, 0, 180],
              mount: "Servo Shoulder",
              pattern: { kind: "line", count: 2, step: [27.8, 0] },
            },
          ),
          cut(
            "Turret horn slot",
            "extrude",
            {
              height: 8,
              points: [
                [8, -1.1],
                [8, 1.1],
                [2.4, 1.1],
                [1.2, 2.7],
                [-1.2, 2.7],
                [-2.4, 1.1],
                [-8, 1.1],
                [-8, -1.1],
                [-2.4, -1.1],
                [-1.2, -2.7],
                [1.2, -2.7],
                [2.4, -1.1],
              ],
            },
            { at: [0, 0, -0.5] },
          ),
        ],
      },
      {
        name: "Arm Upper",
        parent: "Turret Base",
        color: "enamel",
        density: 1240,
        at: [0, 0, 14],
        rot: [90, 0, 0],
        joint: { kind: "hinge", axis: "z", min: -40, max: 60, value: 0 },
        features: [
          base("Upper arm plate", "extrude", {
            height: 5,
            points: [
              [-6.23, -1.48],
              [-3.36, -5.45],
              [1.48, -6.23],
              [5.45, -3.36],
              [14.14, 28.11],
              [19.77, 63.16],
              [17.29, 66.6],
              [4.45, 68.66],
              [1.01, 66.18],
              [-4.62, 31.13],
            ],
          }),
          cut(
            "Shoulder horn slot",
            "extrude",
            {
              height: 6,
              points: [
                [2.51, 8.71],
                [0.34, 9.06],
                [-0.71, 2.54],
                [-2.48, 1.61],
                [-2.86, -0.76],
                [-1.47, -2.2],
                [0.71, -2.54],
                [2.48, -1.61],
                [2.86, 0.76],
                [1.47, 2.2],
              ],
            },
            { at: [0, 0, -0.5] },
          ),
          cut(
            "SG90 pocket",
            "extrude",
            {
              height: 12.6,
              points: [
                [-6.3, -16.1],
                [16.9, -16.1],
                [16.9, 0],
                [21.6, 0],
                [21.6, 136],
                [-11, 136],
                [-11, 0],
                [-6.3, 0],
              ],
            },
            { at: [15.22, 55, 5], rot: [90, 0, -99.13], mount: "Servo Elbow", clearance: true },
          ),
          cut(
            "SG90 screws",
            "hole",
            { diameter: 1.6, height: 0, screw: 2 },
            {
              at: [8.159, 50.767, 5],
              rot: [0, 0, -99.13],
              mount: "Servo Elbow",
              pattern: { kind: "line", count: 2, step: [27.8, 0] },
            },
          ),
        ],
      },
      {
        name: "Arm Forearm",
        parent: "Arm Upper",
        color: "terracotta",
        density: 1240,
        at: [9, 56, 20.1],
        joint: { kind: "hinge", axis: "z", min: -70, max: 70, value: 0 },
        features: [
          base("Profile extrusion", "extrude", {
            height: 8,
            points: [
              [-7, -6],
              [6, -7],
              [50, -4],
              [56, 0],
              [50, 4],
              [6, 7],
              [-7, 6],
            ],
          }),
          cut(
            "Elbow horn slot",
            "extrude",
            {
              height: 9,
              points: [
                [9, -1.1],
                [9, 1.1],
                [2.4, 1.1],
                [1.2, 2.7],
                [-1.2, 2.7],
                [-2.4, 1.1],
                [-2.4, -1.1],
                [-1.2, -2.7],
                [1.2, -2.7],
                [2.4, -1.1],
              ],
            },
            { at: [0, 0, -0.5] },
          ),
          cut(
            "Palm screw threads",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            { at: [40, 0, 8], pattern: { kind: "line", count: 2, step: [12, 0] } },
          ),
        ],
      },
      {
        name: "Gripper Palm",
        parent: "Arm Forearm",
        color: "steel",
        density: 1240,
        at: [0, 0, 8],
        features: [
          base("Palm deck", "extrude", {
            height: 4,
            points: [
              [28, -7],
              [60, -7],
              [60, -25],
              [93, -25],
              [93, 25],
              [60, 25],
              [60, 7],
              [28, 7],
            ],
          }),
          join(
            "Finger rail A",
            "extrude",
            {
              height: 17.5,
              points: [
                [-2, 0],
                [2, 0],
                [3.5, 3],
                [-3.5, 3],
              ],
            },
            { at: [80, 25, 4], rot: [90, 0, 0] },
          ),
          join(
            "Finger rail B",
            "extrude",
            {
              height: 17.5,
              points: [
                [-2, 0],
                [2, 0],
                [3.5, 3],
                [-3.5, 3],
              ],
            },
            { at: [80, -7.5, 4], rot: [90, 0, 0] },
          ),
          cut(
            "Palm screws",
            "hole",
            { diameter: 3.4, height: 0, screw: 3 },
            { at: [40, 0, 4], pattern: { kind: "line", count: 2, step: [12, 0] } },
          ),
          cut(
            "SG90 pocket",
            "extrude",
            {
              height: 12.6,
              points: [
                [-11, -193],
                [21.6, -193],
                [21.6, 2.5],
                [16.9, 2.5],
                [16.9, 7],
                [-6.3, 7],
                [-6.3, 2.5],
                [-11, 2.5],
              ],
            },
            { at: [80, -6.3, -2.5], rot: [90, 0, 180], mount: "Servo Gripper", clearance: true },
          ),
          cut(
            "SG90 shaft opening",
            "hole",
            { diameter: 12.2, height: 0 },
            { at: [80, 0, 4.5], rot: [180, 0, 180], mount: "Servo Gripper", clearance: true },
          ),
          cut(
            "SG90 screws",
            "hole",
            { diameter: 1.6, height: 0, screw: 2 },
            {
              at: [74.7, 0, 0],
              rot: [180, 0, 180],
              mount: "Servo Gripper",
              pattern: { kind: "line", count: 2, step: [27.8, 0] },
            },
          ),
        ],
      },
      {
        name: "Gripper Finger B",
        parent: "Gripper Palm",
        color: "graphite",
        density: 1240,
        at: [80, -11.49, 4.2],
        joint: { kind: "slide", axis: "y", min: -8, max: 0.5, value: -6.973, passive: true },
        features: [
          base("Finger body", "extrude", {
            height: 7.3,
            points: [
              [-6, -3.5],
              [30, -3.5],
              [30, 10.5],
              [14, 10.5],
              [14, 3.5],
              [-6, 3.5],
            ],
          }),
          cut(
            "Rail groove",
            "extrude",
            {
              height: 7.2,
              points: [
                [-2.3, -0.1],
                [2.3, -0.1],
                [3.85, 3],
                [-3.85, 3],
              ],
            },
            { at: [0, 3.6, 0], rot: [90, 0, 0] },
          ),
          cut("Link pin thread", "hole", { diameter: 2.5, height: 0, screw: 3 }, { at: [0, 0, 7.3] }),
        ],
      },
      {
        name: "Head Neck",
        parent: "Chassis",
        color: "pewter",
        density: 1240,
        at: [52, 0, 72],
        joint: { kind: "hinge", axis: "z", min: -60, max: 60, value: 0 },
        features: [
          base("Neck horn disc", "cylinder", { diameter: 24, height: 6 }),
          cut(
            "Neck horn slot",
            "extrude",
            {
              height: 7,
              points: [
                [8, -1.1],
                [8, 1.1],
                [2.4, 1.1],
                [1.2, 2.7],
                [-1.2, 2.7],
                [-2.4, 1.1],
                [-8, 1.1],
                [-8, -1.1],
                [-2.4, -1.1],
                [-1.2, -2.7],
                [1.2, -2.7],
                [2.4, -1.1],
              ],
            },
            { at: [0, 0, -0.5] },
          ),
        ],
      },
      {
        name: "Sensor Head",
        parent: "Head Neck",
        color: "enamel",
        density: 1240,
        at: [3, 0, 6],
        features: [base("Block", "box", { width: 26, depth: 36, height: 18 })],
      },
      {
        name: "Eye Left",
        parent: "Sensor Head",
        color: "brass",
        density: 1240,
        at: [14, 9, 2],
        rot: [0, 90, 0],
        features: [base("Cylinder", "cylinder", { diameter: 10, height: 5 })],
      },
      {
        name: "Eye Right",
        parent: "Sensor Head",
        color: "brass",
        density: 1240,
        at: [14, -9, 2],
        rot: [0, 90, 0],
        features: [base("Cylinder", "cylinder", { diameter: 10, height: 5 })],
      },

      ...["MR", "ML", "FR", "FL", "RR", "RL"].map(hip),
      ...["FR", "RL", "RR", "FL", "ML", "MR"].map(thigh),
      ...["FR", "RL", "RR", "FL", "ML", "MR"].map(knee),
      {
        name: "Servo Turret",
        parent: "Chassis",
        color: "enamel",
        density: 1272,
        noPrint: true,
        stock: "sg90",
        at: [-20, 0, 56.9],
        rot: [0, 0, 180],
        features: sg90(),
      },
      {
        name: "Servo Neck",
        parent: "Chassis",
        color: "enamel",
        density: 1272,
        noPrint: true,
        stock: "sg90",
        at: [52, 0, 56.9],
        rot: [0, 0, 180],
        features: sg90(),
      },
      {
        name: "Servo Shoulder",
        parent: "Turret Base",
        color: "enamel",
        density: 1272,
        noPrint: true,
        stock: "sg90",
        at: [0, 15.1, 14],
        rot: [-90, 0, 180],
        features: sg90(),
      },
      {
        name: "Servo Elbow",
        parent: "Arm Upper",
        color: "enamel",
        density: 1272,
        noPrint: true,
        stock: "sg90",
        at: [9, 56, 5],
        rot: [0, 0, -99.13],
        features: sg90(),
      },
      {
        name: "Servo Gripper",
        parent: "Gripper Palm",
        color: "enamel",
        density: 1272,
        noPrint: true,
        stock: "sg90",
        at: [80, 0, -2.5],
        rot: [0, 0, 180],
        features: sg90(),
      },
      {
        name: "Gripper Crank",
        parent: "Gripper Palm",
        color: "sage",
        density: 1240,
        at: [80, 0, 11],
        joint: { kind: "hinge", axis: "z", min: -5, max: 55, value: 45 },
        features: [
          base("Crank body", "extrude", {
            height: 4,
            points: [
              [-11.5, -3.5],
              [-5, -5],
              [5, -5],
              [11.5, -3.5],
              [11.5, 3.5],
              [5, 5],
              [-5, 5],
              [-11.5, 3.5],
            ],
          }),
          cut(
            "Horn screw hole",
            "hole",
            { diameter: 2.4, height: 0, head: 4.5, screw: 2 },
            { at: [0, 0, 4] },
          ),
          cut(
            "Link pin threads",
            "hole",
            { diameter: 2.5, height: 0, screw: 3 },
            { at: [0, 0, 4], pattern: { kind: "line", count: 2, step: [16, 0] } },
          ),
          cut("Horn hub recess", "cylinder", { diameter: 7.6, height: 1.5 }),
          cut("Horn arm recess", "extrude", {
            height: 1.5,
            points: [
              [0, -2.95],
              [10.2, -2.3],
              [10.2, 2.3],
              [0, 2.95],
            ],
          }),
        ],
      },
      {
        name: "Gripper Link A",
        parent: "Gripper Crank",
        color: "sage",
        density: 1240,
        at: [8, 0, 4.3],
        joint: { kind: "hinge", axis: "z", min: 30, max: 160, value: 68.832, passive: true },
        features: [
          base("Block", "box", { width: 22, depth: 8, height: 3 }, { at: [7, 0, 0] }),
          cut(
            "Pin holes",
            "hole",
            { diameter: 3.4, height: 0, screw: 3 },
            { at: [7, 0, 3], pattern: { kind: "line", count: 2, step: [14, 0] } },
          ),
          join("Pin boss", "cylinder", { diameter: 7, height: 3.5 }, { at: [14, 0, -3.5] }),
          cut("Boss pin hole", "hole", { diameter: 3.4, height: 0, screw: 3 }, { at: [14, 0, 3] }),
        ],
      },
      {
        name: "Gripper Link B",
        parent: "Gripper Crank",
        color: "sage",
        density: 1240,
        at: [-8, 0, 4.3],
        rot: [0, 0, 180],
        joint: { kind: "hinge", axis: "z", min: 30, max: 160, value: 68.832, passive: true },
        features: [
          base("Block", "box", { width: 22, depth: 8, height: 3 }, { at: [7, 0, 0] }),
          cut(
            "Pin holes",
            "hole",
            { diameter: 3.4, height: 0, screw: 3 },
            { at: [7, 0, 3], pattern: { kind: "line", count: 2, step: [14, 0] } },
          ),
          join("Pin boss", "cylinder", { diameter: 7, height: 3.5 }, { at: [14, 0, -3.5] }),
          cut("Boss pin hole", "hole", { diameter: 3.4, height: 0, screw: 3 }, { at: [14, 0, 3] }),
        ],
      },
      {
        name: "Gripper Finger A",
        parent: "Gripper Palm",
        color: "graphite",
        density: 1240,
        at: [80, 11.49, 4.2],
        joint: { kind: "slide", axis: "y", min: -0.5, max: 8, value: 6.973, passive: true },
        features: [
          base("Finger body", "extrude", {
            height: 7.3,
            points: [
              [-6, -3.5],
              [14, -3.5],
              [14, -10.5],
              [30, -10.5],
              [30, 3.5],
              [-6, 3.5],
            ],
          }),
          cut(
            "Rail groove",
            "extrude",
            {
              height: 7.2,
              points: [
                [-2.3, -0.1],
                [2.3, -0.1],
                [3.85, 3],
                [-3.85, 3],
              ],
            },
            { at: [0, 3.6, 0], rot: [90, 0, 0] },
          ),
          cut("Link pin thread", "hole", { diameter: 2.5, height: 0, screw: 3 }, { at: [0, 0, 7.3] }),
        ],
      },
      {
        name: "Servo Gripper Horn",
        parent: "Gripper Crank",
        color: "sage",
        density: 1010,
        noPrint: true,
        at: [0, 0, -2.5],
        features: [
          base("Cylinder", "cylinder", { diameter: 7.2, height: 4 }),
          join(
            "Horn arm",
            "extrude",
            {
              height: 1.5,
              points: [
                [0, -2.75],
                [10, -2.1],
                [10, 2.1],
                [0, 2.75],
              ],
            },
            { at: [0, 0, 2.5] },
          ),
          cut("Spline bore", "hole", { diameter: 5, height: 3.2 }, { rot: [180, 0, 0] }),
          cut("Screw hole", "hole", { diameter: 2.4, height: 0, screw: 2 }, { at: [0, 0, 4] }),
        ],
      },
      {
        name: "Test Bar 50 g",
        color: "sage",
        density: 7850,
        noPrint: true,
        at: [113.435, -15.25, 211.84],
        rot: [90, 0, 0],
        features: [base("Cylinder", "cylinder", { diameter: 14, height: 41.4 })],
      },
    ],
    loops: [
      {
        name: "Finger A pin",
        a: "Gripper Finger A",
        b: "Gripper Link A",
        at: [0, 0, 11.1],
        to: [14, 0, 0],
      },
      {
        name: "Finger B pin",
        a: "Gripper Finger B",
        b: "Gripper Link B",
        at: [0, 0, 11.1],
        to: [14, 0, 0],
      },
    ],
    motion: movement(cycleSeconds),
  };
}
