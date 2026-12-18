// SPDX-License-Identifier: Apache-2.0
// The planar arm example starts with a loose link. Join its bores in the arm editor.
export default function createArm({ spacingMm = 60, boreMm = 6.2 } = {}) {
  return {
    name: "Pick-and-place arm",
    sketch: { origin: [0, 0], direction: 1, spacing: spacingMm, width: 12, bore: boreMm },
    thickness: 4,
    assembly: { joint: null, a: [80, 60], b: [110, 40], post: [45, 100] },
  };
}
