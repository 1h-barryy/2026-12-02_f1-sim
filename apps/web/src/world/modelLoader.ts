/// <reference types="vite/client" />
import {
  BufferGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  NearestFilter,
  Object3D,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { WORLD_SCALE } from "./scale";
import { palette } from "./palette";

// Vite expands these keys at build time, including on GitHub Pages.
const files = Object.keys(import.meta.glob("../../public/models/*.glb"));
export function modelUrl(name: string) {
  return files.includes(`../../public/models/${name}.glb`)
    ? `${import.meta.env.BASE_URL}models/${name}.glb`
    : undefined;
}
export function scaledModel(scene: Object3D) {
  const root = new Group();
  root.scale.setScalar(WORLD_SCALE);
  root.add(scene);
  scene.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    node.castShadow = true;
    node.receiveShadow = true;
    for (const material of [node.material].flat()) {
      if (material.map) {
        material.map.minFilter = material.map.magFilter = NearestFilter;
        material.map.generateMipmaps = false;
      }
    }
  });
  return root;
}
export function ghostModel(source: Object3D) {
  const parts: BufferGeometry[] = [];
  source.updateMatrixWorld(true);
  source.traverse((node) => {
    if (!(node instanceof Mesh) || !node.visible) return;
    const geo = node.geometry.index
      ? node.geometry.toNonIndexed()
      : node.geometry.clone();
    for (const key of Object.keys(geo.attributes))
      if (key !== "position" && key !== "normal") geo.deleteAttribute(key);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    parts.push(geo.applyMatrix4(node.matrixWorld));
  });
  const geometry = mergeGeometries(parts)!;
  parts.forEach((part) => part.dispose());
  return new Mesh(
    geometry,
    new MeshStandardMaterial({
      color: palette.ghost,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
}
const cache = new Map<string, Promise<Object3D | null>>();
export function loadModel(name: string): Promise<Object3D | null> {
  const url = modelUrl(name);
  if (!url) return Promise.resolve(null);
  let model = cache.get(url);
  if (!model) {
    model = new GLTFLoader()
      .loadAsync(url)
      .then((glb) => scaledModel(glb.scene))
      .catch(() => null);
    cache.set(url, model);
  }
  return model;
}
