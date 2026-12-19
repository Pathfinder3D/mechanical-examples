# Pathfinder3D mechanical examples
https://pathfinder3d.io
Build seven editable mechanical designs with plain JavaScript. Start with a link and two bores, explore a sliding carriage, or change the timing of a walking robot. The files build locally with Node.js 20 or newer. There are no npm dependencies.

## Build and open a model

~~~sh
git clone https://github.com/Pathfinder3D/mechanical-examples.git
cd mechanical-examples
node tools/build.mjs humanoid-hand excavator
node --test
~~~

This writes `build/humanoid-hand.rscad.json` and `build/excavator.rscad.json`. Open the [hand example](https://pathfinder3d.io/start/hand), choose **Open / Import** and select the hand file. Open **Motion** to play the grip, lift and release. Use the arm editor for the planar pick-and-place file.

Run `node tools/build.mjs` without arguments to build all seven. Each link in the first column opens editable source. The last column opens the corresponding example in Pathfinder3D.

| Source | What to explore | Default parameter | Preview |
| --- | --- | --- | --- |
| [Profiled link](examples/profiled-link.mjs) | Extrude a tapered plate and drill two through holes | `thicknessMm = 4`, `boreMm = 6.2` | [Link](https://pathfinder3d.io/start/link) |
| [Pick-and-place arm](examples/pick-and-place.mjs) | Position a loose link and connect its two bores in the planar editor | `spacingMm = 60`, `boreMm = 6.2` | [Arm](https://pathfinder3d.io/start/arm) |
| [Linear stage](examples/linear-stage.mjs) | Slide the carriage along two rails from −30 to +35 mm | `carriageMm = 0` | [Stage](https://pathfinder3d.io/start/parts) |
| [Six-axis robot](examples/six-axis-robot.mjs) | Follow the gripper from tray to vise through eight waypoints | `payloadGrams = 250` | [Robot](https://pathfinder3d.io/start/robot) |
| [Humanoid hand](examples/humanoid-hand.mjs) | Inspect the coupled finger joints and dumbbell contact points | `padForceN = 8` | [Hand](https://pathfinder3d.io/start/hand) |
| [Excavator](examples/excavator.mjs) | See how the actuators and four loop joints drive the arm | `cycleSeconds = 29` | [Excavator](https://pathfinder3d.io/start/excavator) |
| [Hexapod](examples/hexapod.mjs) | Trace the six legs through a walking cycle | `cycleSeconds = 4` | [Walker](https://pathfinder3d.io/start/hexapod) |

## Change a parameter

To slow the hexapod to half speed, save the following as `slow-walk.mjs` in the repository root and run `node slow-walk.mjs`. The writer scales key times and the grip interval together. Joint positions stay the same.

~~~js
import { writeFile } from "node:fs/promises";
import createWalker from "./examples/hexapod.mjs";
import { documentFor } from "./tools/document.mjs";

const walker = createWalker({ cycleSeconds: 8 });
const file = documentFor(walker);
await writeFile("slow-walk.rscad.json", JSON.stringify(file, null, 2) + "\n");
~~~

## Read the source

- Each model returns fresh data. Parts refer to parents, mounts and coupled joints by name. The ordered feature list starts with a solid and then adds or removes material.
- [Motion studies](examples/motion) store keyframes as `[elapsed seconds, joint value]`. Hinges use degrees and slides use millimetres. Locations are local to their parent.
- The [file writer](tools/document.mjs) resolves names to stable IDs, converts dimensions to micrometres and angles to millidegrees, and calculates a SHA-256 checksum. The planar arm uses `pathfinder3d/assembly@2`. Spatial designs use `pathfinder3d/design@1`. Edit the source and rebuild to keep the checksum current.

These examples are for simulation. Check clearances, material properties and actuator limits before building physical hardware.

[Contributing](CONTRIBUTING.md) · [Apache License 2.0](LICENSE) · [Semiconductor examples](https://github.com/Pathfinder3D/semiconductor-examples)
