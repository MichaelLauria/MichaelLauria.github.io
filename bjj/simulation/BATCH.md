# Full-library simulation runs

[Compare all ten clips](runs/all-01/index.html). Choose a position, pause at a step, then use **Optimized** and **Original** to compare the same instant. The three unfinished transitions open on **Original**. **Trial** shows their experimental motion and a warning. The MP4 link follows the chosen motion.

## What changed

Three rounds of 100 variations were run per clip. For nine clips, each search began with the hand-posed track as a target for the same two articulated Jolt bodies. The butterfly sweep already had its own [search, constraints and scoring](README.md). Its new run is [butterfly-02](runs/butterfly-02/index.html). The previous winner retained the lower loss.

For the mount elbow escape and both half-guard branches, three additional rounds of 60 varied the paths of the limbs as well as the drives. The final player includes those revised paths as trials. The contact checks pass for all three revised winners, yet the shin catch, lower leg withdrawal and inside hook still need work. An accurate surface touch can occur in the wrong place.

## Repeat on this Mac

The simulations use the included MIT Jolt Physics 5.5.0 sources, existing MIT Three.js renderer, system compiler, Python and Node. The review step runs local Chrome in a temporary profile. No new browser driver or physics library is required. From this directory, run the following with a fresh batch name.

```sh
python3 batch.py all-02 --rounds 3 --size 100 --jobs 6 --seed 1610
python3 finalists.py all-02
python3 iterate.py --name butterfly-03 --rounds 3 --size 100 --jobs 5 --seed 805
```

To rerun only one movement, append `--clips roll` to the first command and use `python3 finalists.py all-02 roll` for the second. The batch and finalist scripts use the clip identifiers in [contacts.json](contacts.json). The first batch used seed 1510 and the new butterfly search used 804. Each round keeps the five lowest-loss candidates after prioritizing passes. The next round samples around prior leaders, with every tenth trial exploring the full bounds.

The initial results are archived without raw intermediates. To regenerate all saved finalists, first build the solvers and generate the target data.

```sh
mkdir -p multi
python3 multibuild.py
python3 guidedbuild.py
node multi-targets.cjs ../assets
python3 finalists.py all-01
python3 finalists.py half-path half
python3 finalists.py hooks-path hooks
python3 finalists.py mount-path mount
```

For a fresh path correction search use `python3 refine.py --suffix path-02`, then `python3 finalists.py mount-path-02 mount` and the equivalent commands for half and hooks. These searches leave the installed player unchanged. Each completed folder has scores.json, five-view sheets and a candidate.js file after preparation. Replay verifies recorded metrics exactly, so a different processor or compiler may require a fresh search. The historical report is specific to this review.

## How to interpret the scores

Each movement uses three timed contact checks from [the contact list](contacts.json). The solver applies a capped spring force between selected body segments or a downward force on a post. These are guided poses. The models have no active resistance, skin compression, same-person collision or individual finger forces. The two seconds at the end of playback hold the last frame.

The nine new searches check peak body and mat penetration below 1 cm, motion below 3 cm per 120 Hz step, and guided torso movement below 0.6 cm during an extra half second. The knee and elbow screen allows a 0.25° solver tolerance. Each monitored contact must register on at least 98% of its designated interval, with an estimated maximum gap under 1 cm. Contact flags use Jolt’s collision pairs, including contacts within its speculative margin. Gap estimates use line segments and approximate radii. The overlay reports live pairs throughout the clip, even outside the scored intervals.

The loss also penalizes acceleration and distance from the original pose. Compare loss only within a single movement. Original refers to the authored animation. The numerical baseline is a separate simulation without the additional contact forces. A candidate’s score cannot establish technical accuracy. The original hand and foot shapes still use authored curls and the displayed trajectory is smoothed to 40 Hz.

