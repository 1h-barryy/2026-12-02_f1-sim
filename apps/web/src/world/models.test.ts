import { describe, expect, it } from "vitest";

// The web workspace has DOM types only. Keep its test-only Node API surface local.
interface Entry {
  name: string;
  isDirectory(): boolean;
}
interface FileSystem {
  readFileSync(path: URL): Uint8Array;
  statSync(path: URL): { size: number };
  readdirSync(path: URL, options: { withFileTypes: true }): Entry[];
}
const fsModule = "node:fs";
const { readFileSync, readdirSync, statSync }: FileSystem = await import(
  fsModule
);
const decoder = new TextDecoder();

interface Model {
  images?: { bufferView?: number; mimeType?: string }[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number }[];
  meshes: { primitives: { material?: number }[] }[];
  materials: unknown[];
}

const palette = readFileSync(
  new URL("../../../../art/palette/palette.png", import.meta.url),
);
const directory = new URL("../../public/models/", import.meta.url);

function validate(data: Uint8Array) {
  const bytes = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const uint = (offset: number) => bytes.getUint32(offset, true);
  if (data.length >= 500_000) throw Error("Model exceeds file budget");
  if (
    data.length < 20 ||
    decoder.decode(data.subarray(0, 4)) !== "glTF" ||
    uint(4) !== 2 ||
    uint(8) !== data.length ||
    decoder.decode(data.subarray(16, 20)) !== "JSON"
  )
    throw Error("Invalid GLB header");
  const length = uint(12);
  const end = 20 + length;
  if (length % 4 || end > data.length) throw Error("Invalid JSON chunk length");
  const model: Model = JSON.parse(decoder.decode(data.subarray(20, end)));
  const images = model.images ?? [];
  if (images.length > 1) throw Error("Too many images");
  for (const image of images) {
    const view = model.bufferViews?.[image.bufferView ?? -1];
    if (
      !view ||
      view.buffer !== 0 ||
      image.mimeType !== "image/png" ||
      data.length < end + 8 ||
      uint(end + 4) !== 0x004e4942 ||
      uint(end) !== data.length - end - 8
    )
      throw Error("Invalid palette buffer");
    const start = end + 8 + (view.byteOffset ?? 0);
    if (
      view.byteLength !== palette.length ||
      !palette.every((byte, i) => data[start + i] === byte)
    )
      throw Error("Image differs from the shared palette");
  }
  for (const mesh of model.meshes) {
    const used = new Set(mesh.primitives.map((part) => part.material));
    const [id] = used;
    if (
      used.size !== 1 ||
      id === undefined ||
      !Number.isInteger(id) ||
      !model.materials?.[id]
    )
      throw Error("Expected one material per mesh");
  }
}

function modelFiles(folder: URL): URL[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = new URL(
      encodeURIComponent(entry.name) + (entry.isDirectory() ? "/" : ""),
      folder,
    );
    if (entry.isDirectory()) return modelFiles(path);
    return [path];
  });
}

describe("shipped model budgets", () => {
  const files = modelFiles(directory);
  const models = files.filter((file) =>
    file.pathname.toLowerCase().endsWith(".glb"),
  );
  it(
    models.length
      ? "checks every shipped GLB and the total size"
      : "passes with an empty models folder",
    () => {
      const total = files.reduce((sum, file) => sum + statSync(file).size, 0);
      for (const file of models) {
        const data = readFileSync(file);
        expect(() => validate(data), file.pathname).not.toThrow();
      }
      expect(total).toBeLessThan(10_000_000);
    },
  );

  it("rejects a mesh that uses two materials", () => {
    const json = JSON.stringify({
      meshes: [{ primitives: [{ material: 0 }, { material: 1 }] }],
      materials: [{}, {}],
    });
    const size = Math.ceil(json.length / 4) * 4;
    const bad = new Uint8Array(20 + size).fill(32);
    const header = new DataView(bad.buffer);
    const encoder = new TextEncoder();
    bad.set(encoder.encode("glTF"));
    header.setUint32(4, 2, true);
    header.setUint32(8, bad.length, true);
    header.setUint32(12, size, true);
    bad.set(encoder.encode("JSON"), 16);
    bad.set(encoder.encode(json), 20);
    expect(() => validate(bad)).toThrow("one material per mesh");
  });
});
