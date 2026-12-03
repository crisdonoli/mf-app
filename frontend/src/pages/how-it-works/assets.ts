// Dynamically discover all visual assets placed in src/static/how-it-works/
const RAW_VISUAL_GLOB = import.meta.glob(
  "../../static/how-it-works/*.{png,jpg,jpeg,webp,svg}",
  { eager: true, import: "default" }
) as Record<string, string>;

function buildAssetMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const [key, url] of Object.entries(RAW_VISUAL_GLOB)) {
    const filename = key.split("/").pop() || "";
    const stem = filename.replace(/\.[^.]+$/, "");
    if (stem) {
      map[stem] = url;
    }
  }
  return map;
}

export const HOW_IT_WORKS_ASSETS: Record<string, string> = buildAssetMap();
