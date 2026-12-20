# Ticket Punch choreography

- **Art:** two registered orthographic Blender passes: the stationary booth and the separate press arm. The stock palette is warm paper and aged iron; the scarlet control is the only saturated movable part. The paper ticket is vector artwork with separate punched state and eject motion, so the bezel and actor do not move with it.
- **Anticipation / contact:** a small rise then 17° downstroke. At 155 ms, the ticket hole opens, a paper chad drops, and the optional synthesized click fires. The form value changes at contact.
- **Settle:** 2° of compression, a short rebound, then the lever rests. The punched paper stays behind until the user asks for a fresh ticket.
- **Cancel:** Escape invalidates unfinished motion and emits no form event. Reduced motion removes visual travel, not the action.
- **Reproduce:** run `sh render.sh` from this directory with Blender and FFmpeg available. It writes the two WebP passes, camera projection, and single-file bundle. The browser checks consume the checked-in renders; they do not re-render on CI.

**Reference review.** In the original Showtime preview, selecting the visible late-show label moved the red wake-up accent from 18:30 to 21:45. Selecting the last physical lantern in Rating changed the count from 3 to 5 and lit that bank. Those scenes use gray sculptural forms, a scarlet action accent and a real pointer target. This press uses the same hierarchy without copying their actions: the grip carries red, the ticket only takes a mark at contact, and the booth puppet and its projector disc stay part of the set. The revised art tucks the ticket under the die and adds original rubber horns, cast fangs, and a physical scarlet disc to separate the actor from the window.
