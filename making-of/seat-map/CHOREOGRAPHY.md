# Seat Map choreography

The auditorium is one original Blender set. Twelve individual velvet seat shells, numbered stage positions, riveted doors, aisle markers and a rubber projection-clerk puppet sit on an angled scale-model base. Camera projection exports twelve precise screen anchors. A CSS control fits over each corresponding chair rather than floating over the whole scene.

- A click or keyboard activation preloads the seat through 148 ms of shortening, then the value commits while the upholstery takes on the projector’s red.
- Crossed chairs are unavailable; focus is roved with the arrows to usable seats. The viewport, focus order and form value do not depend on a screen reader interpreting the asset.
- Escape before contact reverses the preview without changing the form; disabled and reset also stop pending work. A four-seat limit reports why another chair could not be added.
- Reduced motion replaces the visual beat with exactly the same value and focus behavior. There is no sound or network activity.

Run `sh render.sh` from this folder to recreate the checked-in asset and bundle. Browser tests use the exact committed render.
