// Written by tools/docs.mjs from tools/spec.mjs. Edit the spec, not this file.
const REPO = "brajesh31-dev/colossuskit-ui";
const ITEMS = [
 {
  "id": "password",
  "name": "Password",
  "tag": "kaiju-password",
  "sub": "A password field behind blast doors.",
  "html": "<kaiju-password name=\"password\"></kaiju-password>",
  "hint": "Type a made-up password. Make it longer and more mixed to shut the doors; delete to let it back out.",
  "shape": 0.686,
  "narrow": false,
  "mb": "1.6",
  "wire": [
   "Use <kaiju-password></kaiju-password>. Read el.value for the text and listen for input. The text is deliberately left out of form data.",
   "It is a real <input type=\"password\"> in the shadow root, with a show/hide button beside it.",
   "The text is not submitted. The element keeps the text out of its form's data on purpose, so a demo page never posts a password. Read el.value and send it yourself.",
   "The strength is a simple score from length and how many kinds of character are used (lower case, upper case, digits, symbols). It drives the scene; it is not a security check."
  ]
 },
 {
  "id": "accordion",
  "name": "Accordion",
  "tag": "kaiju-accordion",
  "sub": "An accordion with a monster behind every row.",
  "html": "<kaiju-accordion name=\"accordion\"></kaiju-accordion>",
  "hint": "Open each row. Choose the open one again to close it.",
  "shape": 0.686,
  "narrow": false,
  "mb": "1.7",
  "wire": [
   "Use <kaiju-accordion></kaiju-accordion>. Read el.value (\"story\", \"cast\", \"credits\" or \"\") and listen for change.",
   "The headings are real buttons with aria-expanded, each controlling a role=\"region\" panel. Up, Down, Home and End move between headings; Space and Enter open and close.",
   "It starts with Cast open, and a form reset returns it there."
  ]
 },
 {
  "id": "progress",
  "name": "Progress",
  "tag": "kaiju-progress",
  "sub": "A progress bar that is a tower being climbed.",
  "html": "<kaiju-progress name=\"progress\" value=\"35\"></kaiju-progress>",
  "hint": "Press Load for a pretend load, or drag up and down on the tower. Arrow keys work too.",
  "shape": 1.25,
  "narrow": false,
  "mb": "1.2",
  "wire": [
   "Use <kaiju-progress value=\"35\"></kaiju-progress>. Set el.value (0 to 100) from your own loader; it fires input and change. Works in forms with a name.",
   "A real <input type=\"range\"> lies over the tower for the keyboard and the screen reader, so the value can also be set by hand: drag vertically or use the arrow keys.",
   "The Load button is a demonstration. It runs a built-in timer from the current value to 100, and can be paused and resumed. Your own code sets el.value instead.",
   "complete fires when the value reaches 100."
  ]
 },
 {
  "id": "drop",
  "name": "File drop",
  "tag": "kaiju-drop",
  "sub": "Drag a red car onto a giant toad’s tongue to attach a file.",
  "html": "<kaiju-drop name=\"drop\"></kaiju-drop>",
  "hint": "Drag the car onto the tongue or press it. Browse loads a file that stays on this page.",
  "shape": 0.667,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-drop></kaiju-drop>. After a file has been fed, el.value is the File. Nothing is uploaded: the file stays in the page.",
   "Nothing is uploaded. The element never sends the file anywhere. It hands you a File in el.value and what happens next is your code.",
   "One file, up to 25 MB. More than one file, or a bigger one, is refused with a message.",
   "A real <input type=\"file\"> is behind the Browse button. The car is a button, so Space and Enter feed it without dragging. After a file is eaten, pressing its name downloads it back, and × clears it."
  ]
 },
 {
  "id": "checklist",
  "name": "Checklist",
  "tag": "kaiju-checklist",
  "sub": "A checklist whose every box is a city block.",
  "html": "<kaiju-checklist name=\"checklist\"></kaiju-checklist>",
  "hint": "Check a task, or tap its block on the model. Uncheck to rebuild.",
  "shape": 0.667,
  "narrow": false,
  "mb": "1.1",
  "wire": [
   "Use <kaiju-checklist name=\"steps\" items=\"Script|Shoot|Edit|Export\"></kaiju-checklist>. el.value is an array of the checked names; it fires change. Works in forms with a name, one entry per checked box.",
   "Four real checkboxes in a group, with a status line (\"2 / 4 done\") for screen readers.",
   "Hovering or focusing a task lights its block on the model, so you can see which is which before you commit."
  ]
 },
 {
  "id": "radio",
  "name": "Showtime",
  "tag": "kaiju-radio",
  "sub": "A radio group that wakes a monster for each showing.",
  "html": "<kaiju-radio name=\"radio\"></kaiju-radio>",
  "hint": "Pick a showing. Each of the three has a different attack.",
  "shape": 0.671,
  "narrow": false,
  "mb": "1.8",
  "wire": [
   "Use <kaiju-radio name=\"show\" value=\"18:30\"></kaiju-radio>. Read el.value (\"14:00\", \"18:30\" or \"21:45\") and listen for change. Works in forms with a name.",
   "Three real radio buttons in a radiogroup: arrow keys move the choice, as in any radio group."
  ]
 },
 {
  "id": "send",
  "name": "Send",
  "tag": "kaiju-send",
  "sub": "A hold-to-confirm button flown from a cockpit.",
  "html": "<kaiju-send name=\"send\"></kaiju-send>",
  "hint": "Hold the button, or the scene. Let go early to cancel.",
  "shape": 0.674,
  "narrow": false,
  "mb": "1.6",
  "wire": [
   "Use <kaiju-send></kaiju-send>. Hold for about 1.7 s to confirm; it then fires a send event once. Releasing early cancels and fires nothing.",
   "It is a real <button>. Holding Space or Enter works the same as holding the pointer.",
   "send fires once, at the end of a full hold, along with input and change. A cancelled hold fires nothing.",
   "It arms itself again. The button says \"Sent\" and el.value is \"1\" for about two and a half seconds, then both go back.",
   "The disabled attribute, or a disabled fieldset, disables it."
  ]
 },
 {
  "id": "agent",
  "name": "Agent",
  "tag": "kaiju-agent",
  "sub": "An agent status display played by a cicada.",
  "html": "<kaiju-agent name=\"agent\" value=\"idle\"></kaiju-agent>",
  "hint": "Press Run for a pretend run, or choose a state from the menu to hold it.",
  "shape": 0.579,
  "narrow": false,
  "mb": "2.2",
  "wire": [
   "Use <kaiju-agent value=\"idle\"></kaiju-agent>. Set el.value to idle, loading, thinking, working, writing, paused, done or error as your agent changes state.",
   "The state menu is a real <select> labelled \"Agent state\", and the current state is also in an <output>.",
   "Run is a demonstration. It steps through loading, thinking, working and writing to done on a timer, firing start and then finish. Your own code sets el.value."
  ]
 },
 {
  "id": "volume",
  "name": "Volume",
  "tag": "kaiju-volume",
  "sub": "A volume slider that aims a roar.",
  "html": "<kaiju-volume name=\"volume\" value=\"62\"></kaiju-volume>",
  "hint": "Slide it, then press the round button to hear it.",
  "shape": 0.692,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-volume value=\"62\"></kaiju-volume>. Read el.value (0 to 100); it fires input and change. Works in forms with a name.",
   "A real <input type=\"range\"> labelled \"Volume\": arrow keys, Home and End.",
   "Listen plays a layered roar at the selected volume. The slider ticks softly when the roar is stopped."
  ]
 },
 {
  "id": "rating",
  "name": "Rating",
  "tag": "kaiju-rating",
  "sub": "A rating in paper lanterns.",
  "html": "<kaiju-rating name=\"rating\" value=\"3\"></kaiju-rating>",
  "hint": "Pick a lantern.",
  "shape": 0.608,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-rating value=\"3\"></kaiju-rating>. Read el.value (1 to 5) and listen for change. Works in forms with a name.",
   "Five real radio buttons in a radiogroup labelled \"Rating\", each named \"1 out of 5\" and so on. Arrow keys move the rating."
  ]
 },
 {
  "id": "night",
  "name": "Night",
  "tag": "kaiju-night",
  "sub": "A switch that turns the night on.",
  "html": "<kaiju-night name=\"night\" value=\"1\"></kaiju-night>",
  "hint": "Switch it off and on.",
  "shape": 0.579,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-night value=\"1\"></kaiju-night>. Read el.value (\"1\" on, \"0\" off) and listen for change. Works in forms with a name.",
   "It is a <button role=\"switch\"> labelled \"Night\": Space and Enter flip it."
  ]
 },
 {
  "id": "takes",
  "name": "Takes",
  "tag": "kaiju-takes",
  "sub": "A number stepper counted in hatchlings.",
  "html": "<kaiju-takes name=\"takes\" value=\"3\"></kaiju-takes>",
  "hint": "Add one with plus. Take one away with minus.",
  "shape": 0.579,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-takes value=\"3\"></kaiju-takes>. Read el.value (\"0\" to \"5\") and listen for change. Works in forms with a name.",
   "Two real buttons, \"Remove a take\" and \"Add a take\", with the count in an <output> between them. Each disables itself at its end of the range."
  ]
 },
 {
  "id": "trim",
  "name": "Trim",
  "tag": "kaiju-trim",
  "sub": "A two-handled trim bar fought over by two monsters.",
  "html": "<kaiju-trim name=\"trim\" value=\"6,24\"></kaiju-trim>",
  "hint": "Move either handle. Each one sets off the monster on its own side.",
  "shape": 0.659,
  "narrow": false,
  "mb": "1.7",
  "wire": [
   "Use <kaiju-trim value=\"6,24\"></kaiju-trim>. el.value is \"start,end\" in seconds (0 to 30); it fires input and change. Works in forms with a name.",
   "Two real <input type=\"range\">s, \"Trim start\" and \"Trim end\". Each stops one second short of the other, so the handles cannot cross."
  ]
 },
 {
  "id": "aperture",
  "name": "Aperture",
  "tag": "kaiju-aperture",
  "sub": "A dial that turns a monster to burn the city round it.",
  "html": "<kaiju-aperture name=\"aperture\" value=\"4\"></kaiju-aperture>",
  "hint": "Drag round the plaza, or use the − and + buttons. Arrow keys, Home and End work too.",
  "shape": 0.686,
  "narrow": false,
  "mb": "0.8",
  "wire": [
   "Use <kaiju-aperture value=\"4\"></kaiju-aperture>. el.value is the f-number, one of 22 stops from 1.4 to 16; it fires input and change. Works in forms with a name.",
   "The plaza is a role=\"slider\" with aria-valuetext such as \"f/4\". Arrow keys move one stop, Page Up and Page Down three, Home and End go to the ends.",
   "Two buttons, \"Open aperture\" and \"Close aperture\", step it without dragging."
  ]
 },
 {
  "id": "weather",
  "name": "Weather",
  "tag": "kaiju-weather",
  "sub": "Three weather keys under a giant owl.",
  "html": "<kaiju-weather name=\"weather\" value=\"cloud\"></kaiju-weather>",
  "hint": "Change the weather over the town.",
  "shape": 0.506,
  "narrow": true,
  "mb": "2.1",
  "wire": [
   "Use <kaiju-weather value=\"cloud\"></kaiju-weather>. Read el.value (\"clear\", \"cloud\" or \"storm\") and listen for change. Works in forms with a name.",
   "Three real radio buttons in a radiogroup labelled \"Weather\". Arrow keys move the choice.",
   "It is the smallest of the set: about 350 pixels wide at most."
  ]
 },
 {
  "id": "scrub",
  "name": "Scrubber",
  "tag": "kaiju-scrub",
  "sub": "An audio scrubber whose playhead is an express train.",
  "html": "<kaiju-scrub name=\"scrub\" value=\"7.6\"></kaiju-scrub>",
  "hint": "Press play, or drag along the waveform. It has sound.",
  "shape": 0.331,
  "narrow": false,
  "mb": "1.3",
  "wire": [
   "Use <kaiju-scrub src=\"track.mp3\"></kaiju-scrub>. With no src it plays its own 14-second track. el.value is the position in seconds; it fires input and change.",
   "A real <input type=\"range\"> labelled \"Seek\" lies over the waveform, and Play is a real button. Arrow keys nudge the playhead.",
   "It plays sound, only after Play is pressed. The built-in track is a short piece of monster-movie effects made for this set.",
   "The waveform is not analysed for you. For your own track, pass peaks (and duration) or the bars keep the built-in track's shape."
  ]
 },
 {
  "id": "ticket-punch",
  "name": "Ticket Punch",
  "tag": "kaiju-ticket-punch",
  "sub": "The Bijou clerk punches your matinee ticket.",
  "html": "<kaiju-ticket-punch name=\"admission\" ticket=\"BALC C-07\"></kaiju-ticket-punch>",
  "hint": "Tap the scarlet grip to punch it. Tap the stub to load a fresh ticket; Escape cancels a stroke.",
  "shape": 0.589,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-ticket-punch name=\"admission\"></kaiju-ticket-punch>. Read el.value (0 or 1) or listen for change. A named field submits only a punched ticket.",
   "Keyboard, touch, disabled and form reset use native controls.",
   "Optional synthesized contact effects. Reduced motion preserves the outcome."
  ]
 },
 {
  "id": "splice-tray",
  "name": "Splice Tray",
  "tag": "kaiju-splice-tray",
  "sub": "Reorder three theater reels in an editor’s metal tray.",
  "html": "<kaiju-splice-tray name=\"reels\" value=\"a,b,c\" sound></kaiju-splice-tray>",
  "hint": "Drag a tin between slots or tap two tins. Space picks up or commits, arrow keys move, and Escape cancels.",
  "shape": 0.568,
  "narrow": false,
  "wide": true,
  "mb": "0.2",
  "wire": [
   "Use <kaiju-splice-tray name=\"reels\"></kaiju-splice-tray>. Read el.value for the committed order; listen for change.",
   "Name supplies the form field. Lifting previews placement only; input commits on drop.",
   "There are real large labels for touch and keyboard; animation respects reduced motion."
  ]
 },
 {
  "id": "marquee-index",
  "name": "Marquee Index",
  "tag": "kaiju-marquee-index",
  "sub": "Find a screening on the theater’s porcelain letterboard.",
  "html": "<kaiju-marquee-index name=\"screening\"></kaiju-marquee-index>",
  "hint": "Type molt, then tap Midnight Molt. Keyboard navigation reaches and commits the same result.",
  "shape": 0.578,
  "narrow": false,
  "wide": true,
  "phoneShape": 0.847,
  "mb": "0.4",
  "wire": [
   "Use <kaiju-marquee-index name=\"screening\"></kaiju-marquee-index>. Read el.value for the selected title ID; listen for change.",
   "Text filters the board but does not submit a value. A chosen screening is supplied under the component’s name.",
   "Real input and result buttons, with keyboard, touch and reduced motion."
  ]
 },
 {
  "id": "seat-map",
  "name": "Seat Map",
  "tag": "kaiju-seat-map",
  "sub": "Choose seats in a miniature Bijou auditorium.",
  "html": "<kaiju-seat-map name=\"seats\" unavailable=\"A4,C1\"></kaiju-seat-map>",
  "hint": "Tap a visible chair to select or release it. Arrows change focus; the demo allows up to four seats.",
  "shape": 0.61,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-seat-map name=\"seats\" unavailable=\"A4,C1\"></kaiju-seat-map>. Read el.value as comma-separated IDs in auditorium order.",
   "Native buttons, form reset, unavailable seats and a selection limit. Escape cancels before contact."
  ]
 },
 {
  "id": "frame-compare",
  "name": "Frame Compare",
  "tag": "kaiju-frame-compare",
  "sub": "Compare two registered views of the same miniature set.",
  "html": "<kaiju-frame-compare name=\"nitrate\" value=\"50\"></kaiju-frame-compare>",
  "hint": "Drag the scarlet carriage or scrub the film window. Keyboard Home/End and arrows adjust it as well.",
  "shape": 0.568,
  "narrow": false,
  "wide": true,
  "mb": "0.2",
  "wire": [
   "Use <kaiju-frame-compare name=\"nitrate\" value=\"50\"></kaiju-frame-compare>. Read el.value for nitrate plate coverage, from 0 to 100.",
   "The clip previews movement; the named form value changes only when the comparison is committed. Escape cancels."
  ]
 },
 {
  "id": "subtitle-frame",
  "name": "Subtitle Frame",
  "tag": "kaiju-subtitle-frame",
  "sub": "Write a two-line caption on an optical dubbing booth.",
  "html": "<kaiju-subtitle-frame name=\"caption\"></kaiju-subtitle-frame>",
  "hint": "Tap the ivory slip and type. Enter starts a new line; the film frame shows the actual text.",
  "shape": 0.611,
  "narrow": false,
  "wide": true,
  "phoneShape": 0.847,
  "mb": "0.3",
  "wire": [
   "Use <kaiju-subtitle-frame name=\"caption\"></kaiju-subtitle-frame>. Read el.value for the caption, preserving line breaks.",
   "The native caption field is limited to 72 UTF-16 units and supplies its text in FormData."
  ]
 },
 {
  "id": "intermission-clock",
  "name": "Intermission Clock",
  "tag": "kaiju-intermission-clock",
  "sub": "A lobby stopwatch for the interval between shows.",
  "html": "<kaiju-intermission-clock name=\"seconds\" duration=\"45\"></kaiju-intermission-clock>",
  "hint": "Press the red plunger to start or pause. The Reset plate returns the hand to its cue.",
  "shape": 0.6,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-intermission-clock name=\"seconds\" duration=\"45\"></kaiju-intermission-clock>. Read el.value for remaining seconds and listen for complete.",
   "Monotonic deadlines preserve accurate remaining time. No automatic start or audio."
  ]
 },
 {
  "id": "soundstage-marker",
  "name": "Soundstage Marker",
  "tag": "kaiju-soundstage-marker",
  "sub": "Place a scarlet rehearsal mark on the miniature stage floor.",
  "html": "<kaiju-soundstage-marker name=\"floor-mark\" value=\"50,50\"></kaiju-soundstage-marker>",
  "hint": "Drag the scarlet puck or click the marked floor. The native X and Y controls are keyboard-editable.",
  "shape": 0.568,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-soundstage-marker name=\"floor-mark\" value=\"50,50\"></kaiju-soundstage-marker>. Read el.value as {x,y} and listen for change.",
   "The form serializes x,y only upon commit. Escape cancels preview movement."
  ]
 },
 {
  "id": "program-pocket",
  "name": "Program Pocket",
  "tag": "kaiju-program-pocket",
  "sub": "Pull the red tab for a miniature lobby program.",
  "html": "<kaiju-program-pocket></kaiju-program-pocket>",
  "hint": "Click or tap the scarlet Program tab. Close the sheet with Escape, its close button, or an outside tap.",
  "shape": 0.611,
  "narrow": false,
  "wide": true,
  "phoneShape": 0.87,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-program-pocket></kaiju-program-pocket>. Read el.open or listen for change.",
   "The popover opens from a real tab and preserves keyboard focus. Programmatic open changes are silent."
  ]
 },
 {
  "id": "billboard-calendar",
  "name": "Billboard Calendar",
  "tag": "kaiju-billboard-calendar",
  "sub": "Choose a date on the Bijou’s porcelain week board.",
  "html": "<kaiju-billboard-calendar name=\"screening-date\" week=\"2026-12-21\" unavailable=\"2026-12-24\"></kaiju-billboard-calendar>",
  "hint": "Tap a date to choose it. Red knobs browse weeks; the crossed-out date is unavailable.",
  "shape": 0.547,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-billboard-calendar name=\"screening-date\" week=\"2026-12-21\"></kaiju-billboard-calendar>. The chosen value is an ISO date.",
   "Browsing does not select a date. UTC arithmetic preserves exact days across months and years."
  ]
 },
 {
  "id": "poster-rack",
  "name": "Poster Rack",
  "tag": "kaiju-poster-rack",
  "sub": "Change the full poster on a miniature lobby roller rack.",
  "html": "<kaiju-poster-rack name=\"poster\" value=\"ferry\"></kaiju-poster-rack>",
  "hint": "Sweep a whole poster sideways, or press the Previous and Next poster knobs.",
  "shape": 0.568,
  "narrow": false,
  "wide": true,
  "mb": "0.3",
  "wire": [
   "Use <kaiju-poster-rack name=\"poster\" value=\"ferry\"></kaiju-poster-rack>. Read el.value for the settled poster ID and listen for change.",
   "Short pulls cancel. The chosen poster is committed once and serialized under its name."
  ]
 },
 {
  "id": "reel-label-press",
  "name": "Reel Label Press",
  "tag": "kaiju-reel-label-press",
  "sub": "Copy a reel ID with a physical adhesive label printer.",
  "html": "<kaiju-reel-label-press copy-text=\"REEL 06-A\"></kaiju-reel-label-press>",
  "hint": "Press the red wheel to copy the fictional reel ID. If the browser blocks the clipboard, choose Select label.",
  "shape": 0.611,
  "narrow": false,
  "wide": true,
  "phoneShape": 0.855,
  "mb": "0.2",
  "wire": [
   "Use <kaiju-reel-label-press copy-text=\"REEL 06-A\"></kaiju-reel-label-press>. Listen for copy-success or select the label manually if copying is blocked.",
   "Nothing writes automatically or submits a form. The stock feeds only after actual asynchronous clipboard success."
  ]
 },
 {
  "id": "cue-points",
  "name": "Cue Points",
  "tag": "kaiju-cue-points",
  "sub": "Mark cue times on a miniature film editing bench.",
  "html": "<kaiju-cue-points name=\"cues\" value=\"9,21\"></kaiju-cue-points>",
  "hint": "Move the scarlet playhead and press Mark cue. Jump to a marked second using a cue label; Remove acts only on the current time.",
  "shape": 0.575,
  "narrow": false,
  "wide": true,
  "mb": "0.2",
  "wire": [
   "Use <kaiju-cue-points name=\"cues\" value=\"9,21\"></kaiju-cue-points>. Read el.value for exact cue seconds and el.playhead for the editing position.",
   "Form data is the ordered cue list. Escape before the key seats cancels a new mark."
  ]
 },
 {
  "id": "patch-bay",
  "name": "Patch Bay",
  "tag": "kaiju-patch-bay",
  "sub": "Patch a rehearsal signal on a miniature booth panel.",
  "html": "<kaiju-patch-bay name=\"routing\"></kaiju-patch-bay>",
  "hint": "Tap a source and a destination jack. Escape drops the loose cable; Disconnect and Undo are explicit.",
  "shape": 0.609,
  "narrow": false,
  "wide": true,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-patch-bay name=\"routing\"></kaiju-patch-bay>. Read el.value for the committed routes and listen for change.",
   "Arming shows a preview without changing the named form. The output is compact JSON."
  ]
 },
 {
  "id": "lens-loupe",
  "name": "Lens Loupe",
  "tag": "kaiju-lens-loupe",
  "sub": "Move a physical loupe over a single contact still.",
  "html": "<kaiju-lens-loupe name=\"inspection\"></kaiju-lens-loupe>",
  "hint": "Drag the visible lens over the still. Keyboard arrows move it; plus and minus change the magnification.",
  "shape": 0.611,
  "narrow": false,
  "wide": true,
  "phoneShape": 0.834,
  "mb": "0.1",
  "wire": [
   "Use <kaiju-lens-loupe name=\"inspection\"></kaiju-lens-loupe>. Read el.value for x, y and zoom; listen for change on commit.",
   "Pointer preview is reversible; the form value is committed on release. There is no camera or network."
  ]
 }
];
