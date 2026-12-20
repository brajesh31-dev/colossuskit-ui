# Cue Points choreography

An original practical film bench: cast rectangular shell and milled cue rail, two independent modeled reels at rest, and a small rubber booth clerk behind the nameplate. The exported camera coordinates give the editing strip and keys their actual pointer locations; no asset is fetched at runtime.

- Move the red cursor anywhere on the precise marked rail. Its seconds are independent of the committed cue list.
- Press the vermilion key to register a cue at this position. The press compresses for 135 ms before the marker seats and the form changes. Escape or another seek before contact cancels that mark.
- Press the ivory key to remove the cue exactly at the cursor, or use an accessible marked-time shortcut to navigate. Reduced motion cuts the wait, not the semantics.
- All soundtrack tracks stay silent; this control is a local positions editor, not a player. From this folder run `sh render.sh` to regenerate the art and single-file bundle.
