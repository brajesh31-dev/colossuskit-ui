# Intermission Clock

The lobby clock has a cast backstand, machined nickel ring, worn ivory dial, individually seated indexes, and a rubber concession clerk in its upper enclosure. Its camera projection locates the hand, digital inset, red plunger and the reset plate. Asset and textures were modeled for this scene.

- Push the plunger and the needle advances toward the intermission mark while the remaining readout counts down. A second press freezes the exact deadline offset; pressing again resumes from it. There is no pretend playback in the demo.
- The red plunger and engraved reset plate are real keyboard/pointer buttons over the same objects. An altered duration or host form reset returns to a quiet rest state without a false completion.
- The deadline uses monotonic elapsed time, not frame counts. The readout and form data remain accurate even if an animation frame is throttled. A turn that ends fires completion once, then stays stopped.
- Reduced motion preserves the controls and deadline but removes the interpolation between observed second positions.

Render from this folder with `sh render.sh`: Blender writes the plate/projection; FFmpeg converts the plate to WebP; Node assembles the standalone browser script.
