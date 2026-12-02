import { useEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { Group, Plane, Raycaster, Vector2, Vector3 } from "three";
import { insidePitLane } from "./pit";
const ground = new Plane(new Vector3(0, 1, 0), -0.05);
export function usePitDrag(
  car: RefObject<Group | null>,
  onTap?: () => void,
  onDrop?: () => void,
) {
  const { gl, camera, controls } = useThree();
  const dragging = useRef(false);
  useEffect(() => {
    if (!onTap && !onDrop) return;
    const canvas = gl.domElement;
    const ray = new Raycaster();
    const pointer = new Vector2();
    const groundPoint = new Vector3();
    let active: number | null = null;
    let startX = 0;
    let startY = 0;
    function aim(e: PointerEvent) {
      const bounds = canvas.getBoundingClientRect();
      pointer.set(
        (2 * (e.clientX - bounds.left)) / bounds.width - 1,
        1 - (2 * (e.clientY - bounds.top)) / bounds.height,
      );
      ray.setFromCamera(pointer, camera);
    }
    function down(e: PointerEvent) {
      if (active !== null || !e.isPrimary || e.button !== 0 || !car.current)
        return;
      aim(e);
      if (!ray.intersectObject(car.current, true).length) return;
      // Claim this gesture before CameraControls handles the canvas event.
      e.stopImmediatePropagation();
      active = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      if (controls && "enabled" in controls) controls.enabled = false;
      canvas.setPointerCapture(active);
    }
    function move(e: PointerEvent) {
      if (active !== e.pointerId) return;
      e.stopImmediatePropagation();
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 4)
        dragging.current = true;
      if (!dragging.current || !onDrop) return;
      aim(e);
      const hit = ray.ray.intersectPlane(ground, groundPoint);
      if (hit) car.current?.position.copy(hit);
      return hit;
    }
    function release() {
      if (active === null) return;
      const id = active;
      active = null;
      dragging.current = false;
      if (controls && "enabled" in controls) controls.enabled = true;
      if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    }
    function up(e: PointerEvent) {
      if (active !== e.pointerId) return;
      const dropPoint = move(e);
      const wasDragged = dragging.current;
      const inPit = insidePitLane(dropPoint);
      release();
      if (inPit) onDrop?.();
      else if (!wasDragged) onTap?.();
    }
    function cancel(e: PointerEvent) {
      if (active === e.pointerId) release();
    }
    canvas.addEventListener("pointerdown", down, true);
    canvas.addEventListener("pointermove", move, true);
    canvas.addEventListener("pointerup", up, true);
    canvas.addEventListener("pointercancel", cancel);
    canvas.addEventListener("lostpointercapture", cancel);
    return () => {
      release();
      canvas.removeEventListener("pointerdown", down, true);
      canvas.removeEventListener("pointermove", move, true);
      canvas.removeEventListener("pointerup", up, true);
      canvas.removeEventListener("pointercancel", cancel);
      canvas.removeEventListener("lostpointercapture", cancel);
    };
  }, [gl, camera, controls, car, onTap, onDrop]);
  return dragging;
}
