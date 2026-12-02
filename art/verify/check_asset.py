"""blender -b -P check_asset.py -- SPEC GLB REPORT_DIR"""
import json
import math
import re
import struct
import sys
from collections import defaultdict
from pathlib import Path

import bpy
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "generators"))
from common import ATLAS, PALETTE, reset


def read_glb(path):
    data = path.read_bytes()
    magic, version, length, n, kind = struct.unpack_from("<4sIII4s", data)
    if (magic, version, length, kind) != (b"glTF", 2, len(data), b"JSON"):
        raise ValueError("invalid GLB header")
    doc = json.loads(data[20:20+n])
    return doc, data[28+n:]


def palette_ok(doc, binary):
    images, materials = doc.get("images", []), doc.get("materials", [])
    if len(images) != 1 or len(materials) != 1:
        return False
    mat = materials[0]
    pbr = mat["pbrMetallicRoughness"]
    tex = pbr["baseColorTexture"]
    view = doc["bufferViews"][images[0]["bufferView"]]
    start = view.get("byteOffset", 0)
    return (binary[start:start+view["byteLength"]] == PALETTE.read_bytes()
            and len(doc["textures"]) == 1 and doc["textures"][tex["index"]]["source"] == 0
            and tex.get("texCoord", 0) == 0 and not tex.get("extensions")
            and pbr.get("baseColorFactor", [1]*4) == [1]*4
            and all(k not in mat for k in ("normalTexture", "emissiveTexture", "occlusionTexture"))
            and "metallicRoughnessTexture" not in pbr)


def slot_for(points):
    w, h = ATLAS["size"]
    for name, cell in ATLAS["slots"].items():
        a,b,c,d = cell["rect"]
        if all(a+1-1e-5 <= u*w <= c-1+1e-5 and b+1-1e-5 <= v*h <= d-1+1e-5
               for u,v in points):
            return name
    return None


def inspect_mesh(obj, closed, hard_edges):
    mesh = obj.data
    uv = mesh.uv_layers.active
    cells, vertices, edges = set(), set(), defaultdict(list)
    defects = []
    for face in mesh.polygons:
        loops = list(face.loop_indices)
        cells.add(slot_for([uv.data[i].uv for i in loops]) if uv else None)
        if face.area <= 1e-12:
            defects.append(f"zero area face {face.index}")
        for i,j in zip(loops, loops[1:]+loops[:1]):
            pair = [mesh.loops[k].vertex_index for k in (i,j)]
            vertices.update(pair)
            # GLB splits vertices at UV seams and normal discontinuities.
            points = tuple(tuple(mesh.vertices[k].co) for k in pair)
            normals = tuple(mesh.corner_normals[k].vector.copy() for k in (i,j))
            edges[tuple(sorted(points))].append((points, normals, face.normal.copy()))
    if len(vertices) != len(mesh.vertices):
        defects.append("loose vertices")
    for edge, sides in edges.items():
        if len(sides) != 2:
            if closed or len(sides)>2:
                defects.append(f"non-manifold {edge}")
            continue
        (a, an, af), (b, bn, bf) = sides
        if a == b:
            defects.append(f"inconsistent winding {edge}")
        elif af.angle(bf, 0) > math.radians(60) and any((x-y).length > 0.001 for x,y in zip(an,reversed(bn))):
            hard_edges.append(dict(mesh=obj.name, endpoints=edge))
    return cells, defects


def spec_differences(spec):
    """Read section 3; some entries share variants or specify height alone."""
    source = (PALETTE.parents[2] / "docs/asset-list.md").read_text()
    section = source.split("## 3. Assets by scene", 1)[1].split("\n## 4.", 1)[0]
    for entry in re.split(r"(?m)^- ", section)[1:]:
        names, _, body = entry.partition("\n")
        if spec["name"] not in names.split(", "):
            continue
        fields = dict(re.findall(r"(?m)^  - (Tier|Size|Max tris): (.+)$", body))
        budget = int(re.match(r"[\d,]+", fields["Max tris"])[0].replace(",", ""))
        size = fields["Size"].split("(")[0].split(",")[0]
        dims = [float(n) for n in re.findall(r"\d+(?:\.\d+)?", size)]
        expected = {"tier": fields["Tier"], "tri_max": budget}
        if len(dims) == 3:
            expected["size_m"] = dims
        elif len(dims) == 1 and "m tall" in size:
            if spec["size_m"][1] != dims[0]:
                return [f"size_m height must be {dims[0]} m"]
        else:
            return [f"Unrecognized list dimensions: {size}"]
        return [f"{key} must be {value}" for key, value in expected.items()
                if spec[key] != value]
    return [f"{spec['name']} missing from asset-list.md section 3"]


def inspect(spec, path):
    doc, binary = read_glb(path)
    reset()
    bpy.ops.import_scene.gltf(filepath=str(path))
    objs = list(bpy.context.scene.objects)
    meshes = [o for o in objs if o.type == "MESH"]
    vertices = [o.matrix_world @ v.co for o in meshes for v in o.data.vertices]
    lo, hi = [Vector([fn(v[i] for v in vertices) for i in range(3)]) for fn in (min,max)]
    dims = hi-lo
    size = [dims.x,dims.z,dims.y]
    center = (lo+hi)/2
    pivot = Vector((lo.x if spec["pivot"]=="start-bottom" else center.x,center.y,lo.z))
    primitives = [p for m in doc["meshes"] for p in m["primitives"]]
    cells, defects, warnings = set(), [], []
    tris = 0
    for obj in meshes:
        used, bad = inspect_mesh(obj, spec.get("closed", True), warnings)
        cells.update(used)
        defects.extend(f"{obj.name}: {msg}" for msg in bad)
        obj.data.calc_loop_triangles()
        tris += len(obj.data.loop_triangles)
    name = spec["name"]
    nodes = {o.name:o for o in objs}
    named = {n["name"] for n in spec["named_nodes"]}
    roots = [o for o in objs if o.parent is None]
    valid_names = all(o.name == name or o.name in named or o.name.startswith(name+"_")
                      for o in objs) and all(not re.search(r"\.\d{3}$", o.name) for o in objs)
    flat = {c for c in cells if c and ATLAS["slots"][c]["kind"]=="flat"}
    strips = cells-flat-{None}
    drift = spec_differences(spec)
    gates = {
        "spec_matches_list": not drift,
        "size": all(abs(actual-target)<=target*spec["tolerance"] for actual,target in zip(size,spec["size_m"])),
        "pivot": len(roots)==1 and roots[0].matrix_world.translation.length<0.001 and pivot.length<0.001,
        "transforms": all(all(abs(s-1)<1e-5 for s in o.scale) and o.matrix_local.to_quaternion().angle<1e-4 for o in objs),
        "triangles": 0<tris<=spec["tri_max"],
        "topology": not defects and all(p.get("mode",4)==4 for p in primitives),
        "material": palette_ok(doc,binary) and all(p.get("material")==0 for p in primitives),
        "palette_uv": None not in cells and all("TEXCOORD_0" in p["attributes"] for p in primitives),
        "palette_budget": len(flat)<=min(spec["max_palette_cells"],{"T1":8,"T2":4,"T3":2}[spec["tier"]]) and (spec["tier"]=="T1" or len(strips)<=1),
        "vertex_colors": all("COLOR_0" in p["attributes"] for p in primitives),
        "named_nodes": all(n["name"] in nodes and (nodes[n["name"]].matrix_world.translation-Vector(n["pivot"])).length<0.001 for n in spec["named_nodes"]),
        "naming": bool(re.fullmatch(r"(CA|CH|PR|BL|BR|EN)_[A-Za-z0-9]+_[A-Za-z0-9]+", name)) and path.stem==name and len(roots)==1 and roots[0].name==name and valid_names and all(m.get("name") in nodes for m in doc["meshes"]),
        "file_size": path.stat().st_size<500000,
    }
    return dict(gates=gates, passed=all(gates.values()), triangles=tris, bytes=path.stat().st_size,
                size_m=size, spec_differences=drift, slots=sorted(c for c in cells if c), defects=defects,
                hard_edges=warnings if spec["tier"]!="T3" else [])


if __name__ == "__main__":
    spec, path, dest = map(Path,sys.argv[sys.argv.index("--")+1:])
    dest.mkdir(parents=True,exist_ok=True)
    try:
        result = inspect(json.loads(spec.read_text()),path)
    except Exception as exc:
        result = dict(passed=False,error=str(exc))
    (dest/"gates.json").write_text(json.dumps(result,indent=2)+"\n")
    print(result, flush=True)
    if not result["passed"]:
        sys.exit(1)
