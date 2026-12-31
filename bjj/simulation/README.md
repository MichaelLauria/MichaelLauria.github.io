# Butterfly sweep simulation

Open the [comparison player](../sweeps/butterfly/index.html#butterfly-4) or the [five-round report](runs/butterfly-01/index.html). Playback works offline. Pick steps 3 through 4, set speed to 0.5× and press Play. Choose the same number twice for a single step. The end point includes the entire last step. All steps resets the range.

**Optimized** uses candidate 04-074. **Baseline** is the first guided Jolt study. **Original** uses the authored animation. Switch versions while paused to preserve camera, zoom and time. The Contacts layer follows the arm constraint, left instep against the partner’s right thigh, and right foot against the mat. Joint limits marks both athletes’ knees and elbows and identifies the angle closest to extension or its configured flexion stop. Amber means within five degrees and red means beyond the stop by over 0.25°. The final two seconds hold the last sample.

## Run a new search

On this Mac the build uses the Command Line Tools compiler and SDK, Python 3, Node.js and the installed Chrome browser. No package install or remote service is needed. The bundled [Jolt 5.5.0 source](JoltPhysics-5.5.0/) and the existing [Three.js](../assets/LICENSE) renderer are MIT licensed. The build checks all 439 Jolt source, inline and header declarations. Chrome runs in a temporary profile for the review renders. Set CHROME_BIN to use a different local Chromium executable.

```sh
cd ~/bjj/simulation
python3 iterate.py --name butterfly-02 --rounds 5 --size 100 --jobs 5 --seed 804
```

Use a fresh name each time. The command builds the solver as needed, samples the original clip, searches, reruns the five best candidates per round, creates five-angle sheets and writes a provisional selection, contact data, strength check and index.html under the new run. It leaves the live player and videos unchanged. The saved run used seed 803. Add `--grip-range 150 1200` to test breakable arm constraints in the search. These example thresholds are numerical stress tests. They do not describe a human grip.

## Review and reproduce

Start with the sheets. Watch whether the hips load before the roll, the blocked arm stays controlled, the instep remains inside, the lower foot pivots without skating, and both knees clear the partner. [Danaher’s compact position](https://www.youtube.com/watch?v=qiSDTWD7evk&t=628s) and [sweep under pressure](https://www.youtube.com/watch?v=qiSDTWD7evk&t=684s) are visual references. The model uses its own slower timing and guided mount finish.

The published run keeps scores, settings and images. To rebuild its raw finalist trajectories and create a separate export folder, run the following from this directory. Each replay is checked against the stored metrics. Different compiler or CPU versions can change floating point results.

```sh
python3 prepare.py butterfly-01
python3 select_track.py butterfly-01 04-074
python3 check_force.py butterfly-01
node measure.cjs ../assets runs/butterfly-01/round-04/04-074.txt runs/butterfly-01/round-04/04-074.js
```

For a different selection, use a passing finalist ID from that run, then repeat check_force.py and report.py with the run name. The export directory contains three scripts for a copy of the player’s assets. Updating those files alone leaves MP4s and posters unchanged. Render matching videos before publishing a new version. Run `node review.cjs butterfly-01` after preparing the track files to regenerate the sheets.

## What the checks mean

- The two 14-body models follow position and orientation targets. Each simulation uses 120 steps per second, gravity, friction, collision response and eight motorized hinges. The player interpolates a smoothed 40 Hz pose track. It samples contact flags and hinge angles from the raw 120 Hz run.
- The seed determines proposals for friction, drive and damping, hinge stiffness, rotation, hook path, foot placement, knee recovery, grip point, release, angular stops and solver substeps. After round one, 90% of proposals vary prior leaders with smaller changes each round. The rest sample the original bounds. Passing candidates always rank first. Lower weighted loss is better. See [the scoring function](optimize.py) for weights.
- Both peak body overlap and peak mat overlap must be below 1 cm. Jolt reports collision depths before correction on simplified shapes. These values do not measure every point on the displayed skin.
- Hook contact is required from the start through 7.2 s. Last hook contact before 9 s must be between 7.35 and 7.85 s. The right foot must touch the mat from 4.8 to 7.2 s with less than 1 cm of drift at the constrained pivot. The ankle may turn around it. The maximum arm constraint error through 6.5 s must be below 0.5 cm. The optional break test rejects an early release.
- Each hinge must stay within the common 0–152.41° knee or 0–154.13° elbow screen, allowing 0.25° numerical tolerance. The overlay uses each track’s actual stops, which can be tighter. No segment center may move 3 cm or more in one step. The final knee centerlines must clear their counterparts laterally by at least 12 cm and torso drift must stay below 0.6 cm over an additional guided half second.
- The baseline and optimized trajectories both use a temporary arm constraint and a pivot constraint. The stress test estimates constraint force from the last substep impulse. A sharp impulse, the chosen timestep or the drives can cause an early break. The reported force is specific to this solver. The result does not establish realistic human grip strength.
- Fingers and toes follow authored curls. The solver omits self-collision, individual finger pressure, soft tissue deformation and active opposition. A passed run is a guided movement study. It cannot establish a sweep success rate or anatomical safety.

