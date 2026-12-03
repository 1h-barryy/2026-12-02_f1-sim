# M3-01 hero car A - final wing assembly

## Shape and construction

At the front axle the nose is about 37 cm deep, up from 21 cm. Its crown climbs
into the cockpit surround. The engine cover swells behind the seat, peaks just
behind the airbox, then narrows into the exhaust. The T-bar sets the 1 m height.

The sidepods start about 12 cm behind the front tires. Their crowns reach 77 cm,
up from 65 cm. A swept lip rolls around a small, blind, forward-facing mouth.
The shoulder overhangs a solid inward-curving waist. The lower flank flares back
toward the floor. The rearward sweep of the shoulder stripe follows the M plan
view. Only the A sidepod pair needs replacing for the M model.

The halo has a center blade rooted in the nose and two rear feet seated in
graphite sockets behind the driver. The pale front wing planes bow upward and
sweep back into colored endplates. Two nose pylons pass through both planes.
Each suspension link overlaps the monocoque or gearbox at one end and an
upright at the other. The front uprights steer with their wheels.

The rear swan neck grows out of the crash structure and supports the main plane
and actuator. The flap hinge is at Blender Y 2.457 m, Z 0.835 m. At 28 degrees
open the leading edge rises about 13 cm and moves rearward about 2 cm. Each solid endplate encloses the full chord of both wing tips and sweeps
inboard to meet the outer diffuser edge. Both plates and the central pillar
carry the fixed plane. The upper flap turns inside the fixed plates.

## Triangle split

The tires keep 24 segments around the circumference. Simplifying the tread,
bead and hub cross-section saved 960 triangles across four wheels. The larger
nose and engine cover have more longitudinal sections, and each A sidepod now
has 18 sections through the inlet roll, shoulder, waist and tail.

- Shared chassis, including fixed wings, halo, links and rear uprights: 4,900
- Front steering uprights: 44 each, 88 total
- Wheels: 380 each, 1,520 total (previously 620 each)
- A sidepod pair: 1,144 (previously 888)
- Upper rear flap: 56
- Rear rain light: 68
- Optional sill stripe: 120
- Optional nose number: 96
- Total: 7,992 of 8,000

## Review

- art/run.sh CA_Car_A regenerates contact.png, extra.jpg and compare.jpg.
  The committed contact JPG uses Pillow RGB conversion at quality 92.
- Bounds: 2.000 x 1.000 x 5.000 m. GLB: 264,580 bytes. Seven flat palette
  cells, one material, zero topology defects or hard-edge warnings.
- Maximum albedo Delta E 2000: 0. Value spread: 0.847.
- The review rig recovers the connected solids from the reimported GLB at both
  stops. It checks that every solid touches the assembly, the flap intersects
  both endplates and each flap tip stays below its local endplate roof. The final check also
  verifies direct floor contact and tests every tip vertex of both wing planes
  against the inner and outer skins of its endplate.
- Front, side, top, rear and front three-quarter views were inspected.
  compare.jpg pairs the four requested angles with public A-sheet crops at
  matched projected vehicle widths. The detail rows show the halo, the two DRS stops from
  the side and rear three-quarter, and the closed rear elevation. The four-livery sheet shows the base growth state.
- Time spent: about 12 minutes on the initial build, followed by a separate
  modeling and review pass for round 1.
- The app copy in apps/web/public/models/ matches the checked export byte for
  byte. Barry's merge is the final approval.
