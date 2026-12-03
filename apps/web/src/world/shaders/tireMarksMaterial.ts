// 1. The ribbon UVs measure distance around the lap and across the tire pair.
// 2. Two soft-edged bands put rubber under the left and right wheels.
// 3. Smooth noise breaks each band into patches. Wrap the noise at the lap seam.
// 4. Multiply the remaining rubber by this week's fade before blending it onto the road.
import { Color, DoubleSide, ShaderMaterial } from "three";
import { palette } from "../palette";

export function tireMarksMaterial(opacity: number, ageInWeeks: number) {
  return new ShaderMaterial({
    uniforms: {
      rubber: { value: new Color(palette.rubber) },
      opacity: { value: opacity },
      seed: { value: ageInWeeks },
    },
    side: DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `
      varying vec2 lane;
      void main() {
        lane = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 rubber;
      uniform float opacity;
      uniform float seed;
      varying vec2 lane;

      float hash(float x) {
        return fract(sin(x * 19.31 + seed * 7.27) * 4375.17);
      }
      float noise(float lap, float segments, float side) {
        float cell = lap * segments;
        float from = floor(cell);
        return mix(hash(mod(from, segments) + side),
                   hash(mod(from + 1.0, segments) + side),
                   smoothstep(0.0, 1.0, fract(cell)));
      }
      void main() {
        float side = step(0.5, lane.y) * 53.0;
        float distanceToTire = abs(abs(lane.y - 0.5) - 0.34);
        float edge = max(0.025, fwidth(distanceToTire) * 0.5);
        float band = 1.0 - smoothstep(0.065 - edge, 0.065 + edge, distanceToTire);
        float patches = smoothstep(0.23, 0.70, noise(lane.x, 37.0, side));
        float grain = mix(0.65, 1.0, noise(lane.x, 211.0, side));
        gl_FragColor = vec4(rubber, opacity * band * patches * grain);
        #include <colorspace_fragment>
      }`,
  });
}
