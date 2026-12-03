# M3-01 hero car A

The A side crop set the rising nose, compact wheelbase, stepped airbox and high
rear wing. The front crop set the paired pale wing planes and the front halo
support. From the rear, the exhaust sits over a single red lamp between the
diffuser fences. From above, the M stripe runs up the nose and picks up again
along the shoulders as they taper ahead of the rear wheels. The rim rings and
T-bar repeat the accent. The four livery views show the base growth state.

The private inlet reference sets the mouth size. A dark blind wall sits inside
a rolled, forward-facing lip. Below it the surface turns inward, then fills
out toward the floor. The slot is about 6 cm high over a local body depth of
about 25-35 cm. The engine cover, cockpit and floor stay on the shared chassis
when the sidepods are swapped.

## Geometry tradeoffs

The first pass used 9,160 triangles. After the side and top checks at 64 px,
the tire profiles lost redundant rings. Rounded shoulders, a dished hub and
a broad accent ring survive at overview size. Each upright has three simple
links. The cockpit has a recessed seat and halo. The double-zero stencil and
the sill flash can each be hidden independently. The endplates and actuator
stay fixed when the upper rear flap opens. The review rig checks that the
leading edge moves up and back between the two stops.

Final GLB triangles by mesh:

- Chassis, including fixed wings, cockpit, suspension and diffuser: 4,152
- Four wheels: 620 each, 2,480 total
- A sidepod pair: 888
- DRS flap: 96
- Rain light: 68
- Growth sill stripe: 120
- Growth nose number: 160
- Total: 7,964 of 8,000

## Review

- Measured width x height x length: 2.0072 x 1.0000 x 5.0000 m.
- GLB: 260,816 bytes. Seven flat cells, one material, zero hard-edge warnings.
- Maximum albedo Delta E 2000: 0. Grayscale value spread: 0.851.
- Regenerate with art/run.sh CA_Car_A. The report folder contains contact.png
  and extra.jpg. The contact JPG is an RGB conversion at Pillow quality 92.
- Time spent: about 12 minutes from worktree creation through visual review.
- Barry's decision: compare the compact shoulder, inlet depth and accent width
  against the A sheet and approve the preferred version before app integration.
