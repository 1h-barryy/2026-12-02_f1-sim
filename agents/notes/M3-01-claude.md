# M3-01 hero car A (Claude Code)

Contact sheet: agents/screenshots/M3-01-car-claude.jpg. DRS end stops and the four liveries: agents/screenshots/M3-01-car-extra-claude.jpg.

## Result

- art/run.sh CA_Car_A passes every gate: 7,788 triangles (budget 8,000), 247 KB, size 2.00 x 1.00 x 5.00 m, 7 palette cells, value spread 0.85, max Delta E 0, 0 hard-edge warnings, all 10 named node pivots within 1 mm.
- Objects in the GLB: root CA_Car_A (body), 2 steering empties, 4 wheels, DRS flap, rain light, livery stripe, livery number. 9 meshes, so 9 draw calls per car.

## Matched from the A sheet

- Side: low nose rising to the cockpit, halo, roll hoop intake with a T-bar on top, engine cover sloping down to a low crash structure, big wheels, rear wing above the rear tires.
- Two-tone body: livery body color above the waterline, trim color under it (nose underside, lower chassis, sidepod undercut), as the sheet's teal over navy.
- Front wing: three elements rising toward chunky endplates, wing color with a trim-colored middle element.
- Rear wing: wing-colored endplates and main plane, accent-colored DRS flap on top, dark beam wing, swan-neck pillar with the actuator pod, red rain light under the crash structure.
- Wheels: black tires, dark hub, thin accent rim ring.
- Sidepods (A): high, flat shelf at the front, dropping toward the rear wheels, undercut curving in to the floor. The inlet follows the README Sidepod rule, not the render: a narrow dark slot high on the sidepod front, about a quarter of the sidepod height there.
- Stripe flow: accent band along the nose top widening toward the cockpit, then one band on each sidepod shelf drifting inboard toward the engine cover (top-view flow borrowed from the M sheet).

## Simplified, and why

- Height is held to the listed 1.0 m, so the car is lower and longer than the sheet's taller toy proportions. Wheels are 0.82 m (about 13% over a real 18 inch wheel).
- Rear wing endplates stop below the flap (the flap shows above them, as on the sheet). Real endplates cover more of the flap, but then open and closed look the same from the side.
- The cockpit is a dark recess shell with no driver or steering wheel. Mirrors and suspension are simple boxes; the arms do not follow the steering.
- The sidepod inlet is a dark slot, not a hole, so every part stays a closed shell.
- The race number is placeholder "60", built from seven-segment bars (no font). It sits on the nose (reads from the front, like a real car) and on both sides of the roll hoop intake.
- Suspension arms, stripe and number are baked after the body with themselves hidden, so the body carries no shadows of parts that may be hidden or are very thin. Same bake function as every other asset.
- Large flat parts (endplates, boxes, bars) get area-weighted normals; curved bodywork stays plain smooth, which removed lumpy shading on the sidepods and nose.

## Triangle split (per part)

- Wheels: 1,760 (4 x 440)
- Sidepods: 1,176 (both, inlets included)
- Chassis, nose and engine cover: 1,040
- Front wing: 660
- Airbox, mouth and T-bar: 484
- Rear wing (endplates, main plane, beam wing, pillar, actuator pod): 460
- Livery number: 432 (3 placements); livery stripe: 528 (nose 192, sidepods 336)
- Floor and diffuser strakes: 300
- Halo: 252; suspension: 240; cockpit: 180; mirrors: 120; DRS flap: 108; rain light: 48
- Total: 7,788. Without the two growth parts the car is 6,828.

## Palette

- The provisional team cells (team, navy, lemon) and the team_fade strip are gone. Every other slot kept its rectangle and color. A new normal cell, graphite, took the team cell position; two cells and one strip row are spare.
- The livery block is 4 rows x 4 roles (body, accent, trim, wing) on the right edge; palette.png grew from 128 x 72 to 192 x 72.
- Row 3 follows the prompt literally (trim ivory, wing graphite), so that car has an ivory lower body. The sheet's emerald car has a dark lower body; swapping trim and wing would match it better.

## Time spent

About 1.5 hours, most of it on shape passes (front wing, sidepods, rear wing readability) and the triangle budget.

## Barry decides

- Race number (placeholder "60") and whether the nose number should read from the front (as now) or from above.
- Row 3 trim and wing order (see Palette).
- Draw calls: 9 meshes per car, so 5 cars use 45 of the 80-call scene budget. Ghost cars could merge their wheels into the body (they don't need to steer), or the app can merge static parts at load.
- Whether the DRS open angle of 28 degrees is enough at overview zoom.
