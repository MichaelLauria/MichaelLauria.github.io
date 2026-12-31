# Butterfly sweep simulation · archived baseline

Open [the player](../index.html#butterfly-4). The player opens on **Optimized**. This folder documents **Baseline**, the earlier Jolt motion. See [the comparison and search history](../../../simulation/runs/butterfly-01/index.html) for the current run. Pause on **Drive and steer** and switch between **Baseline** and **Original**. The frame, camera, zoom and partner opacity stay the same. The original recording is also [available separately](../media/butterfly-original.mp4).

## What to watch

- **Hands** at 0–4.8 s. Look for the right hand controlling the partner’s left upper arm. The hand can turn with the arm.
- **Base foot** at 4.8–7.2 s. The front of the right foot supports the turn while the heel changes angle.
- **Hook** at 7.2 s. The left instep rides under the right thigh. Continue slowly to see the hook release, the leg clear and both knees come outside for mount.

## What the simulation can tell you

A native [Jolt Physics 5.5.0](https://github.com/jrouwe/JoltPhysics/tree/v5.5.0) calculation runs at 120 Hz. Each grappler has 14 rigid segments. The solver handles gravity, friction, mat contact and collisions between the two grapplers. Eight motorized hinges limit knee and elbow flexion. A temporary point constraint models arm control and a second anchors the pivot. The lifting hook uses collision contact without a tether. Both athletes follow authored movements using position and orientation drives. The sweep outcome is guided.

In this run the solver reported contact between the hook and thigh from the start through 7.57 s, and between the supporting foot and mat throughout 4.8–7.2 s. At 7.2 s a point on the lifting foot was 10.5 cm from the thigh’s center line, compared with 0.28 cm in the original. That center-line distance checks for the foot passing through the leg. It is not a gap between skin surfaces.

The viewer interpolates a smoothed 40 Hz recording and retains the original finger curls and toe articulation. The mat adjustment for visible toe pads is separate from the rigid-body calculation. The player works offline with Three.js. The models approximate surface contact, omit same-person collisions and do not simulate tissue compression, individual finger forces, active resistance or real pressure. Watch the linked instructor footage for those details.

## Source and license

The [Jolt license](JOLT-LICENSE.txt) is MIT. The native build checked all 439 C++ source, header and inline files for MIT declarations and compiled 125 Jolt translation units. The build uses the local Apple C++ toolchain. No Jolt binary, JavaScript wrapper, external physics package or remote service is required to play the clip.

## Reproduce the motion on this Mac

Run these commands from this simulation folder with Node, Python 3 and Apple Command Line Tools installed. They write a new track under the local simulation directory, leaving the live player unchanged.

```sh
curl -fL https://codeload.github.com/jrouwe/JoltPhysics/tar.gz/refs/tags/v5.5.0 -o jolt-src.tgz
echo "3dae862a32c9092fca5b17f8e5d32cd57e035d30c3145c00040f13ca58a866df  jolt-src.tgz" | shasum -a 256 -c -
tar -xzf jolt-src.tgz JoltPhysics-5.5.0/Jolt JoltPhysics-5.5.0/LICENSE
python3 build.py
node targets.cjs ../../../assets
./sweep
python3 pack.py
cmp assets/butterfly-jolt.js ../../../assets/butterfly-jolt.js
node measure.cjs ../../../assets
```

The measurement script reads raw contact flags from the new run and compares both playback modes in the specified viewer assets. Different compilers may produce small floating-point differences. The MP4 files are separate renders of the player.

