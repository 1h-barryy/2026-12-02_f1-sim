---
name: f1-art-pipeline
description: Build and verify one listed F1 diorama asset in Blender for GLB delivery.
---

# Make one asset

1. Read docs/asset-list.md, art/README.md, docs/art-direction.md and art/specs/<asset>.json. Build only an approved entry. Propose other ideas in the PR. Barry supplies the reference images in references/.
2. Write a short brief in the PR draft. Describe the object's job, its silhouette at 64 px, dimensions, references, palette roles and hinge locations. Identify inferred details.
3. Build art/generators/<asset>.py. Use named constants in real meters. See the generator contract in art/README.md. Author at the spec origin. The app handles WORLD_SCALE.
4. Block the silhouette before detailing. T1 can use 2-3 bevel segments and up to eight flat cells plus strips. T2 gets one segment where needed, four cells and one strip. T3 uses smooth shading, one or two cells and at most one strip. Follow the exact triangle ceiling in the spec.
5. Give each moving part its named node and set its origin at the hinge. Record pivots in the spec. Use one root and one shared material. Apply rotation and scale.
6. Place each face island inside a single inset palette cell or strip. Bake AO and the soft light gradient after assembling the whole model. Export the GLB with common.py.
7. Run art/run.sh <asset>. Read gates.json and render.json. If dimensions share one error factor across assets, inspect export settings. Different error factors point to build constants. Correct the generator and run again.
8. Inspect the contact sheet at overview size. Compare silhouette, light across edges, color hierarchy, scale and context against the brief. Put the sheet and gate results in the PR and label it needs-barry-review.
9. Stop for Barry after each new family. Only Barry approves art. After approval put the approved GLB in apps/web/public/models/. Remove scratch scripts, temporary exports, failed variants and extra renders. Keep the sources needed to regenerate it.
