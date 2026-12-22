"""Build the planet's surface textures from open elevation and coastline data.

Usage: python scripts/terrain.py TILES GEOJSON OUT
  TILES    Terrarium zoom 5 tiles named x_y.png (AWS elevation-tiles-prod)
  GEOJSON  Natural Earth 10m land, minor islands, lakes, rivers, glaciers
  OUT      folder for lossless PNG masters, compressed by scripts/terrain.mjs

Reservoirs are left out because they postdate almost every map in the atlas.
"""
import json, math, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = None
tiles, geo, out = sys.argv[1:4]
W, H = 8192, 4096


def elevation():
    m = np.zeros((8192, 8192), np.float32)
    for x in range(32):
        for y in range(32):
            t = np.asarray(Image.open(f'{tiles}/{x}_{y}.png').convert('RGB')).astype(np.float32)
            m[y * 256:y * 256 + 256, x * 256:x * 256 + 256] = t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
    # Average three latitudes per output row. Mercator is denser near the poles.
    e = np.zeros((H, W), np.float32)
    for o in (-1 / 3, 0, 1 / 3):
        lat = np.radians(90 - (np.arange(H) + .5 + o) * 180 / H).clip(-1.484, 1.484)
        y = ((1 - np.log(np.tan(lat) + 1 / np.cos(lat)) / math.pi) / 2 * 8192 - .5).clip(0, 8190)
        i = y.astype(int); f = (y - i)[:, None].astype(np.float32)
        e += (m[i] * (1 - f) + m[i + 1] * f) / 3
    # No tiles beyond 85 degrees. Ease the last row toward its mean at each pole.
    n = int(4.95 / 180 * H)
    for rows, edge in ((range(n), n), (range(H - 1, H - 1 - n, -1), H - 1 - n)):
        for k, r in enumerate(rows):
            t = k / n
            e[r] = e[edge] * t + e[edge].mean() * (1 - t)
            e[r] = nd.uniform_filter1d(e[r], max(1, int((1 - t) * 900) + 1), mode='wrap')
    return e


def rings(name, keep=lambda p: True):
    for f in json.load(open(f'{geo}/{name}.geojson'))['features']:
        g = f['geometry']
        if g and keep(f['properties']):
            for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
                yield poly


def raster(polys, w=W * 2, h=H * 2):
    im = Image.new('L', (w, h)); d = ImageDraw.Draw(im)
    for poly in polys:
        for k, r in enumerate(poly):
            d.polygon([((x + 180) / 360 * w, (90 - y) / 180 * h) for x, y, *_ in r], fill=0 if k else 1)
    return np.asarray(im).astype(bool)


def half(a):
    return (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4


def save(name, *channels):
    a = np.stack([(c.clip(0, 1) * 255 + .5).astype(np.uint8) for c in channels], -1)
    Image.fromarray(a).save(f'{out}/{name}.png')


e = elevation()
print('elevation', e.min(), e.max())
land = raster(rings('ne_10m_land')) | raster(rings('ne_10m_minor_islands'))
lakes = raster(rings('ne_10m_lakes', lambda p: p['featurecla'] != 'Reservoir' and p['scalerank'] <= 6))
ground = land & ~lakes
# Signed distance to the shore, in output pixels. Positive on land.
sd = half((nd.distance_transform_edt(ground) - nd.distance_transform_edt(~ground)).astype(np.float32)) / 2
del land, lakes

# Rivers as distance fields stay crisp when magnified. Wider rivers sit deeper.
im = Image.new('L', (W * 2, H * 2)); d = ImageDraw.Draw(im)
for f in json.load(open(f'{geo}/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    g, p = f['geometry'], f['properties']
    if not g or p['scalerank'] > 7: continue
    rank = int(1 + max(0, 8 - p['scalerank']))
    for line in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']):
        d.line([((x + 180) / 360 * W * 2, (90 - y) / 180 * H * 2) for x, y, *_ in line], fill=rank, width=1)
ranks = np.asarray(im)
dist, idx = nd.distance_transform_edt(ranks == 0, return_indices=True)
weight = ranks[idx[0], idx[1]].astype(np.float32) / 9
river = half((dist.astype(np.float32) / 2 / (.35 + weight * 1.1)))
del dist, idx, ranks
river[sd < 0] = 9
save('water', .5 + sd / 64, 1 - river / 6, ground[::2, ::2].astype(np.float32))

# Relief that reads from orbit needs several scales of slope at once.
dy = 180 / H * 111320
cos = np.cos(np.radians(90 - (np.arange(H) + .5) * 180 / H)).clip(.12)[:, None]
base = np.where(sd > -1, np.maximum(e, 0), e * .55)
gx = np.zeros_like(e); gy = np.zeros_like(e); ao = np.zeros_like(e)
for s, k in ((.7, 1.), (3, 1.7), (9, 2.4), (28, 2.4)):
    b = nd.gaussian_filter(base, s, mode=('nearest', 'wrap'))
    gx += k * (np.roll(b, -1, 1) - np.roll(b, 1, 1)) / (2 * dy * cos)
    gy += k * (np.roll(b, 1, 0) - np.roll(b, -1, 0)) / (2 * dy)
    ao += ((base - b) / (260 * s ** .5)).clip(-1, 1) if s > 1 else 0
q = 22
save('relief', .5 + .5 * gx * q / (1 + np.abs(gx * q)), .5 + .5 * gy * q / (1 + np.abs(gy * q)), .5 + ao / 6)

# Height: square-root scale, sea level at one third. Plus vegetation and ice.
h = np.where(sd > 0, 1 / 3 + 2 / 3 * np.sqrt(e.clip(0) / 8800), 1 / 3 - 1 / 3 * np.sqrt((-e).clip(0) / 11000))
old = np.asarray(Image.open('research/relief-hd.webp').convert('RGB').resize((2048, 1024), Image.LANCZOS)).astype(np.float32) / 255
green = nd.gaussian_filter(((old[..., 1] - old[..., 0]) * 3.2 + .45).clip(0, 1), 1.2)
ice = raster(rings('ne_10m_glaciated_areas'), W, H).astype(np.float32)
small = lambda a: np.asarray(Image.fromarray(a.astype(np.float32)).resize((2048, 1024), Image.BOX))
save('ground', small(h), green, nd.gaussian_filter(small(ice), .8))
print('done')
