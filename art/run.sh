#!/usr/bin/env bash
set -eu
art=$(cd "$(dirname "$0")" && pwd)
asset=${1:-}
[[ "$asset" =~ ^(PR|BR|BL|CA|CH|EN)_[A-Za-z0-9]+_[A-Za-z0-9]+$ ]] || { echo "Usage: art/run.sh PREFIX_Name_Variant" >&2; exit 1; }
blender=""
for candidate in "${BLENDER_BIN:-}" /Applications/Blender.app/Contents/MacOS/Blender blender; do
    if command -v "$candidate" >/dev/null && "$candidate" --version >/dev/null 2>&1; then
        blender="$candidate"
        break
    fi
done
[[ -n "$blender" ]] || { echo "blocked: no Blender"; exit 1; }
python=python3
[[ ! -x "$art/.venv/bin/python" ]] || python="$art/.venv/bin/python"
spec="$art/specs/$asset.json"
glb="$art/exports/$asset.glb"
report="$art/reports/$asset"
generator="$art/generators/$asset.py"
[[ -f "$generator" && -f "$spec" ]] || { echo "Missing generator or spec for $asset" >&2; exit 1; }
mkdir -p "$art/exports" "$art/reports"
# Stage the export so a generator that silently writes nothing cannot reuse a stale GLB.
stage=$(mktemp -d "$art/exports/.build.XXXXXX")
trap 'rm -r "$stage"' EXIT
build() { "$blender" -b --factory-startup --python-exit-code 1 -P "$@"; }
status=0
build "$generator" -- "$spec" "$stage/$asset.glb" || status=1
[[ -f "$stage/$asset.glb" ]] || { echo "Generator produced no GLB" >&2; exit 1; }
mv "$stage/$asset.glb" "$glb"
# Start each review with empty panels so a failed render cannot reuse older images.
fresh="$stage/review"
mkdir "$fresh"
set -- "$spec" "$fresh"
if [[ "$status" == 1 ]]; then set -- "$@" generator; fi
build "$art/verify/check_asset.py" -- "$spec" "$glb" "$fresh" || status=1
build "$art/verify/render.py" -- "$spec" "$glb" "$fresh" || status=1
"$python" "$art/verify/contact_sheet.py" "$@" || status=1
if [[ -d "$report" ]]; then mv "$report" "$stage/previous"; fi
mv "$fresh" "$report"
exit "$status"
