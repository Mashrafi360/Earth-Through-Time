export type Camera = { lon: number; lat: number; zoom: number }
export const home: Camera = { lon: 0, lat: 0, zoom: 1 }
export const clamp = (x: number, min: number, max: number) =>
  Math.min(max, Math.max(min, x))
export const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180
export function project(camera: Camera, w: number, h: number) {
  const base = w <= 900 ? w : Math.max(w * 1.09, h * 1.7)
  const width = base * camera.zoom,
    height = width / 1.7
  const limit = Math.max(0, 90 * (1 - h / height))
  const lat = clamp(camera.lat, -limit, limit)
  return { base, width, height, lat, lon: wrap(camera.lon), zoom: camera.zoom }
}
export type Frame = ReturnType<typeof project>
export function move(
  f: Frame,
  dx: number,
  dy: number,
  scale = 1,
  x = 0,
  y = 0,
): Camera {
  const zoom = clamp(f.zoom * scale, 1, 6)
  const offset = 1 - f.zoom / zoom
  return {
    lon: wrap(f.lon + (360 * (x * offset - dx)) / f.width),
    lat: clamp(f.lat - (180 * (y * offset - dy)) / f.height, -90, 90),
    zoom,
  }
}
