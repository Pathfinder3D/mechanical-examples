// SPDX-License-Identifier: Apache-2.0
import profiledLink from "./profiled-link.mjs";
import pickAndPlace from "./pick-and-place.mjs";
import linearStage from "./linear-stage.mjs";
import sixAxisRobot from "./six-axis-robot.mjs";
import humanoidHand from "./humanoid-hand.mjs";
import excavator from "./excavator.mjs";
import hexapod from "./hexapod.mjs";

export const examples = new Map([
  ["profiled-link", profiledLink],
  ["pick-and-place", pickAndPlace],
  ["linear-stage", linearStage],
  ["six-axis-robot", sixAxisRobot],
  ["humanoid-hand", humanoidHand],
  ["excavator", excavator],
  ["hexapod", hexapod],
]);
