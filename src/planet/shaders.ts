const head = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
`
const equal = `
vec2 equalEarth(float lon, float lat) {
  float t = asin(.8660254 * sin(lat)), t2 = t * t, t6 = t2 * t2 * t2;
  return vec2(3.4641016 * lon * cos(t) /
    (3. * (.034164 * t6 * t2 + .006251 * t6 - .243318 * t2 + 1.340264)),
    t * (.003796 * t6 * t2 + .000893 * t6 - .081106 * t2 + 1.340264));
}`
export const quad = `${head}
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vUv = p;
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`
// Copies an image, or part of one, into the current window.
export const tileVertex = `${head}
uniform vec4 uRect;
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vUv = vec2(p.x, 1. - p.y);
  gl_Position = vec4((uRect.xy + p * uRect.zw) * 2. - 1., 0., 1.);
}`
export const tileFragment = `${head}
in vec2 vUv;
uniform sampler2D uImage;
out vec4 o;
void main() { o = vec4(texture(uImage, vUv).rgb, 1.); }`
export const areaVertex = `${head}
layout(location = 0) in vec2 aPoint;
layout(location = 1) in float aOwner;
uniform vec4 uWindow;
uniform float uShift;
flat out float vOwner;
void main() {
  vOwner = aOwner;
  gl_Position = vec4((aPoint + vec2(uShift, 0.) - uWindow.xy) / uWindow.zw * 2. - 1., 0., 1.);
}`
export const areaFragment = `${head}
flat in float vOwner;
out vec4 o;
void main() {
  float n = floor(vOwner + .5);
  o = vec4(mod(n, 256.) / 255., floor(n / 256.) / 255., 0., 1.);
}`
export const edgeVertex = `${head}
layout(location = 0) in vec4 aEdge;
layout(location = 1) in float aWeight;
uniform vec4 uWindow;
uniform vec2 uSize;
uniform float uShift, uWide;
out vec2 vAt;
flat out vec4 vEnds;
flat out float vWeight;
void main() {
  vec2 a = (aEdge.xy + vec2(uShift, 0.) - uWindow.xy) / uWindow.zw * uSize,
       b = (aEdge.zw + vec2(uShift, 0.) - uWindow.xy) / uWindow.zw * uSize,
       d = b - a;
  float n = length(d);
  d = n > 1e-5 ? d / n : vec2(1., 0.);
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vAt = mix(a, b, q.x) + (d * (q.x * 2. - 1.) + vec2(-d.y, d.x) * (q.y * 2. - 1.)) * (uWide + 1.);
  vEnds = vec4(a, b);
  vWeight = aWeight;
  gl_Position = vec4(vAt / uSize * 2. - 1., 0., 1.);
}`
export const edgeFragment = `${head}
in vec2 vAt;
flat in vec4 vEnds;
flat in float vWeight;
uniform float uWide;
out vec4 o;
void main() {
  vec2 d = vEnds.zw - vEnds.xy, p = vAt - vEnds.xy;
  float t = clamp(dot(p, d) / max(dot(d, d), 1e-6), 0., 1.);
  o = vec4(vWeight * clamp(uWide + .5 - length(p - d * t), 0., 1.));
}`
// Survey outlines are coarser than the coastline. A shoreline pixel the survey
// just misses takes its nearest neighbour. Inland gaps are never filled.
export const shoreFragment = `${head}
in vec2 vUv;
uniform sampler2D uOwner, uWater;
uniform vec2 uTexel;
uniform float uReach;
out vec4 o;
void main() {
  o = texture(uOwner, vUv);
  if (o.r + o.g > 0.) return;
  vec3 w = texture(uWater, vUv).rgb;
  float shore = (w.r - .5) * 64.;
  if (shore < -1.5 || shore > uReach) return;
  for (float r = 1.; r <= 6.; r++)
    for (float a = 0.; a < 12.; a++) {
      float t = (a + mod(r, 2.) * .5) * .5235988;
      vec4 n = texture(uOwner, vUv + vec2(cos(t), sin(t)) * r * uReach / 6. * uTexel);
      if (n.r + n.g > 0.) { o = n; return; }
    }
}`
// The page itself. A new age floods across it from the point of change.
export const groundFragment = `${head}
in vec2 vUv;
uniform vec3 uGround[2], uDeep[2];
uniform vec2 uStage;
uniform vec3 uWave; // origin, progress
uniform int uWaving;
uniform float uSplit;
uniform sampler2D uGrain;
out vec4 o;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uStage;
  float n = texture(uGrain, p / 900.).r, cloud = texture(uGrain, p / 1500.).b;
  float k = 0.;
  if (uWaving == 1) k = smoothstep(0., .035, uWave.z * 1.32 - distance(p, uWave.xy) / length(uStage) - n * .16);
  if (uSplit >= 0.) k = step(uSplit, p.x);
  float vignette = smoothstep(.35, 1.25, distance(p / uStage, vec2(.5, .42)) * 1.25);
  float t = vignette * .62 + (cloud - .5) * .16;
  vec3 col = mix(mix(uGround[0], uDeep[0], t), mix(uGround[1], uDeep[1], t), k);
  col *= 1. + (hash(p) - .5) * .022;
  o = vec4(col, 1.);
}`
// A cast shadow and a faint halo seat the planet in the light of the page.
export const shadowFragment = `${head}
in vec2 vUv;
uniform vec3 uDeep[2], uGlow[2];
uniform vec2 uStage;
uniform vec4 uDisc; // centre, radius, strength
uniform float uMix;
out vec4 o;
void main() {
  vec2 p = vec2(vUv.x, 1. - vUv.y) * uStage;
  float r = distance(p, uDisc.xy) / max(uDisc.z, 1.);
  float shadow = smoothstep(1.32, .8, distance(p, uDisc.xy + uDisc.z * vec2(.1, .14)) / max(uDisc.z, 1.)) * .5 * uDisc.w;
  float halo = exp(-max(r - 1., 0.) * 9.) * .13 * uDisc.w;
  vec3 dark = mix(uDeep[0], uDeep[1], uMix) * .5, glow = mix(uGlow[0], uGlow[1], uMix);
  o = vec4(dark * shadow * (1. - halo) + glow * halo, shadow * (1. - halo) + halo);
}`
export const planetVertex = `${head}
layout(location = 0) in vec2 aGrid;
uniform vec4 uMesh; // west (from centre), south, spans, in radians
uniform vec4 uTurn; // sin, cos of latitude, then of tilt
uniform vec4 uLens; // focal length, altitude, centre
uniform vec2 uStage;
uniform float uFlat, uMiddle, uLon, uRise;
uniform vec4 uWindow; // west, south, spans, in radians
uniform sampler2D uSurface;
out vec2 vUv, vAt;
out vec3 vNormal, vEast, vNorth, vEye;
${equal}
void main() {
  float dl = uMesh.x + aGrid.x * uMesh.z, lat = uMesh.y + aGrid.y * uMesh.w, lon = dl + uLon;
  vAt = vec2(lon, lat);
  vUv = (vAt - uWindow.xy) / uWindow.zw;
  float e = max(texture(uSurface, vec2(lon / 6.2831853 + .5, .5 - lat / 3.14159265)).r - .3373, 0.) * 1.509;
  float up = e * e * uRise;
  float cl = cos(lat);
  vec3 g = vec3(cl * sin(dl), sin(lat), cl * cos(dl));
  vec3 n = vec3(g.x, g.y * uTurn.y - g.z * uTurn.x, g.z * uTurn.y + g.y * uTurn.x);
  vec3 p = n * (1. + up) - vec3(0., 0., 1.);
  vec3 east = vec3(cos(dl), sin(dl) * uTurn.x, -sin(dl) * uTurn.y);
  if (uFlat > 0.) {
    vec2 q = equalEarth(dl, lat);
    p = mix(p, vec3(q.x, q.y - uMiddle, up), uFlat);
    n = normalize(mix(n, vec3(0., 0., 1.), uFlat));
    east = normalize(mix(east, vec3(1., 0., 0.), uFlat));
  }
  mat3 tilt = mat3(1., 0., 0., 0., uTurn.w, -uTurn.z, 0., uTurn.z, uTurn.w);
  vNormal = tilt * n;
  vEast = tilt * east;
  vNorth = cross(vNormal, vEast);
  vec3 q = tilt * p - vec3(0., 0., uLens.y);
  vEye = -q;
  float near = uLens.y * .12, far = uLens.y + 6.;
  vec2 xy = q.xy * uLens.x / uStage * 2.;
  vec2 c = vec2(uLens.z / uStage.x * 2. - 1., 1. - uLens.w / uStage.y * 2.);
  gl_Position = vec4(xy - c * q.z, (-(far + near) * q.z - 2. * far * near) / (far - near), -q.z);
}`
export const planetFragment = `${head}
in vec2 vUv, vAt;
in vec3 vNormal, vEast, vNorth, vEye;
uniform sampler2D uRelief, uWater, uSurface, uGrain;
uniform sampler2D uOwnerA, uOwnerB, uEdgeA, uEdgeB, uTintA, uTintB;
uniform vec3 uLand[2], uGrass[2], uShade[2], uSea[2], uAbyss[2], uLine[2], uAccent[2], uGlow[2];
uniform float uGloss[2];
uniform int uMaterial[2];
uniform vec4 uWindow;
uniform vec2 uStage;
uniform float uScale, uDpr, uFlat, uDetail, uTime;
uniform vec3 uWave;
uniform int uWaving;   // 0 still, 1 flood of a new age, 2 dissolve
uniform float uSplit;  // stage x of a comparison, below zero when unused
uniform vec2 uFocus;   // selection strength, hover strength
uniform float uAreas, uSolo;
out vec4 o;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
int owner(sampler2D s, vec2 uv) {
  vec4 v = texture(s, uv);
  return int(v.r * 255. + .5) + 256 * int(v.g * 255. + .5);
}
// What one pixel covers, of the sphere and in longitude and latitude. Worked out
// at the start, because a graphics chip may not do so inside a branch.
float spread;
vec2 wide;
// Lay the flat grain image over the sphere from its nearest side. Where two
// sides are about as near, one passes into the other without a line.
vec3 cloth(vec3 p, float f) {
  vec3 b = abs(p), c = vec3(0.);
  b = smoothstep(-.14, 0., b - max(b.x, max(b.y, b.z)));
  b /= b.x + b.y + b.z;
  float l = log2(max(spread * f * float(textureSize(uGrain, 0).x), 1e-6));
  if (b.z > 0.) c += textureLod(uGrain, (p.xy + 3.) * f, l).rgb * b.z;
  if (b.x > 0.) c += textureLod(uGrain, (p.yz + 5.) * f, l).rgb * b.x;
  if (b.y > 0.) c += textureLod(uGrain, (p.xz + 7.) * f, l).rgb * b.y;
  return c;
}
float bump(float d, float w) { return smoothstep(w + .6, w - .6, abs(d)); }
// Flecks of pyrite, about one to a cell. Each has its own angle to the light.
float flecks(vec2 at, float f, float share, float grow, vec3 look) {
  float row = floor(at.y * f), c = max(1., floor(cos((row + .5) / f) * f * 6.2831853));
  vec2 p = vec2(at.x / 6.2831853 * c, at.y * f), id = vec2(mod(floor(p.x), c), row);
  vec2 cell = wide * vec2(c / 6.2831853, f);
  float r = hash(id + 3.);
  vec2 d = (fract(p) - .25 - .5 * vec2(hash(id), hash(id + 9.))) / max(cell, vec2(1e-5));
  float glint = .5 + .5 * sin(r * 80. + dot(look, vec3(31., 23., 17.)));
  float size = (.35 + .75 * r * r) * mix(.7, 1.2, glint) * grow * uDpr;
  return smoothstep(size + .5, size - .5, length(d)) * step(hash(id + 5.), share) *
    smoothstep(0., .3, grow) * smoothstep(.4, .2, max(cell.x, cell.y));
}
// Gold, round in section, from the side the light comes from to the side it leaves.
vec3 metal(float lit) {
  vec3 c = mix(vec3(.36, .19, .06), vec3(.88, .65, .24), smoothstep(-.9, .1, lit));
  return mix(c, vec3(1., .95, .74), smoothstep(.15, .95, lit));
}

vec3 surface(int i, vec2 uv, vec2 at, vec2 dx, vec2 dy, vec3 sphere, vec3 look, out vec3 finish) {
  vec3 rel = texture(uRelief, uv).rgb, wat = texture(uWater, uv).rgb;
  vec3 top = texture(uSurface, vec2(at.x / 6.2831853 + .5, .5 - at.y / 3.14159265)).rgb;
  int m = uMaterial[i];
  vec2 slope = (rel.rg - .5) * 2.;
  float hollow = clamp((.5 - rel.b) * 3.2, -1., 1.);
  float shore = (wat.r - .5) * 64.;
  // Screen pixels to the shore. One field step is 1/8192 of the equator.
  float px = shore * 7.67e-4 * uScale;
  float aa = 1. / uDpr;
  float land = smoothstep(-.5 * aa, .5 * aa, px);
  float cloud = cloth(sphere, .8).b;
  float speck = hash(floor(at * uScale * uDpr * .75));

  // Bare ground: the survey records no polity here.
  vec3 bare = mix(uLand[i], uGrass[i], top.g * .85);
  bare = mix(bare, vec3(1., .995, .98), top.b * .8);
  bare *= .97 + .06 * cloud;

  vec3 wash = vec3(0.);
  float cover = 0., chosen = 0., hover = 0., dim = 0., ruled = 0., here = 0., ring = 0.;
  vec2 taps[4] = vec2[4](vec2(.125, .375), vec2(-.375, .125), vec2(-.125, -.375), vec2(.375, -.125));
  // Close in, one texel of the survey covers more than a pixel. Reach further then.
  float reach = clamp(1. / max(length(vec2(dx.y, dy.y)) * float(textureSize(uOwnerA, 0).y), 1e-6), 1., 2.6);
  for (int t = 0; t < 4; t++) {
    vec2 q = uv + (dx * taps[t].x + dy * taps[t].y) * reach;
    int id = i == 0 ? owner(uOwnerA, q) : owner(uOwnerB, q);
    vec4 c = i == 0 ? texelFetch(uTintA, ivec2(id, 0), 0) : texelFetch(uTintB, ivec2(id, 0), 0);
    vec4 s = i == 0 ? texelFetch(uTintA, ivec2(id, 1), 0) : texelFetch(uTintB, ivec2(id, 1), 0);
    wash += c.rgb * c.a * .25;
    cover += c.a * .25;
    hover += s.r * .25;
    chosen += s.g * .25;
    ruled += s.b * .25;
  }
  if (cover > 0.) wash /= cover;
  if (uFocus.x > 0.) {
    for (float a = 0.; a < 12.; a++) {
      vec2 d = vec2(cos(a * .5236), sin(a * .5236)) * 2.6 * uDpr;
      vec2 q = uv + dx * d.x + dy * d.y;
      int id = i == 0 ? owner(uOwnerA, q) : owner(uOwnerB, q);
      ring += (i == 0 ? texelFetch(uTintA, ivec2(id, 1), 0).g : texelFetch(uTintB, ivec2(id, 1), 0).g) / 12.;
    }
    ring = land * (1. - abs(ring - .5) * 2.) * step(.02, ring);
  }
  float edge = i == 0 ? texture(uEdgeA, uv).r : texture(uEdgeB, uv).r;
  float pool = 0.;
  vec2 rise = vec2(0.);
  for (float a = 0.; a < 4.; a++) {
    vec2 d = vec2(cos(a * 1.5708 + .6), sin(a * 1.5708 + .6)) * 3.2 * uDpr;
    vec2 q = uv + dx * d.x + dy * d.y;
    float near = i == 0 ? textureLod(uEdgeA, q, 3.1).r : textureLod(uEdgeB, q, 3.1).r;
    pool += near * .25;
    rise += d / uDpr * near;
  }
  pool = clamp(pool * 2.6, 0., 1.);
  float inland = smoothstep(2., 11., px);
  // Pigment settles in hollows and dries darker along an edge.
  float grain = clamp(.5 + hollow * .55 + (cloud - .5) * .7 + (speck - .5) * .16, 0., 1.);
  vec3 rich = wash * mix(vec3(1.), wash, .85);
  vec3 painted = mix(wash, rich, clamp(pool * .62 * inland + grain * .34 - .06, 0., 1.));
  if (ruled > 0.) {
    float f = exp2(floor(log2(uScale / 7.)));
    float s = abs(fract((at.x * cos(at.y) + at.y) * f * .72) - .5) * 2.;
    painted = mix(painted, mix(uLand[i], wash, .42), ruled * smoothstep(.35, .65, s) * .8);
  }
  float mute = uFocus.x * uSolo * (1. - max(chosen, hover * .6));
  vec3 ground = mix(bare, painted, cover * mix(.94, .24, mute));
  ground = mix(ground, ground * 1.08 + .03, hover * (1. - chosen));

  // Relief under a raking north-west light.
  float lit = dot(slope, vec2(.72, -.72));
  float strength = mix(.62, .86, uDetail);
  vec3 shadeInk = uShade[i];
  ground = mix(ground, ground * shadeInk * 1.15, clamp(-lit, 0., 1.) * strength);
  ground = mix(ground, vec3(1.), clamp(lit, 0., 1.) * .3);
  ground = mix(ground, ground * shadeInk * 1.5, clamp(hollow, 0., 1.) * .18);

  float river = (1. - wat.g) * 6. * 7.67e-4 * uScale;
  float stream = smoothstep(1.05, .25, river) * step(.02, wat.g) * mix(.35, .85, uDetail);
  ground = mix(ground, mix(uSea[i], uShade[i], .18), stream);

  float ink = clamp(edge * 1.25, 0., 1.) * smoothstep(1.5, 7., px);
  ground = mix(ground, uLine[i], ink * mix(.82, .5, mute));

  // Water: depth, sea floor and engraved lines that follow the shore.
  float deep = clamp((.333 - top.r) * 3.1, 0., 1.);
  vec3 sea = mix(uSea[i], uAbyss[i], smoothstep(.1, .8, deep));
  sea *= 1. + lit * .28 + (cloud - .5) * .1;
  float off = max(-px, 0.);
  vec3 crest = mix(uSea[i], uLand[i], .62);
  float lines = bump(off - 4.2, .35) * .62 + bump(off - 9.6, .3) * .42 + bump(off - 16.6, .25) * .27 + bump(off - 25.2, .2) * .16;
  if (m == 1 || m == 9) lines *= .45;
  sea = mix(sea, crest, lines * smoothstep(-40., -.5, shore) * (shore > -31. ? 1. : 0.));
  sea = mix(sea, crest, exp(-off * .42) * .34);

  // How much it shines, how far a polish hides the relief, and how much is metal.
  finish = vec3(uGloss[i] * mix(.16, 1., 1. - land), 0., 0.);
  float wire = 0., bend = 0.;
  if (m == 3) {
    // Cloisonne. Lapis for the sea, chased gold for the land, and glass for
    // every realm, held by a gold wire where the survey has its border. Each
    // part is worked out only where it shows, to spare a phone.
    vec2 sun = vec2(-.6, .8);
    vec2 bank = vec2(texture(uWater, uv + dx * 2. * uDpr).r, texture(uWater, uv + dy * 2. * uDpr).r) - wat.r;
    // One pixel of land to a pixel of distance. Less than that is a marsh or a
    // pond, where the shore has no line to follow. A lake smaller than its own
    // wire goes without one too.
    float slant = length(bank) * 64. * 7.67e-4 * uScale / 2.;
    float open = smoothstep(.56 + .06 * uDetail, .525 + .025 * uDetail, textureLod(uWater, uv, 4.2 + 1.2 * uDetail + log2(uDpr)).r) *
      smoothstep(.3, .7, slant);
    bank /= max(length(bank), 1e-5);
    float girth = mix(.8, 1.3, uDetail), inner = 0., lean = 0., glass = cover * mix(1., .3, mute);
    float outer = smoothstep(girth + .5 * aa, girth - .5 * aa, abs(px)) * open;
    if (land < 1.) {
      float l = log2(max(uScale, 1.) / 260.), n = floor(l);
      // Turned away from the poles and stirred, so the grain shows no weave.
      vec3 stone = mat3(.36, .48, -.8, -.8, .6, 0., .48, .64, .6) * sphere;
      stone += (cloud - .5) * vec3(.4, -.3, .35) * exp2(-n);
      vec3 vein = mix(cloth(stone, .4 * exp2(n)), cloth(stone.yzx, .8 * exp2(n)), smoothstep(0., 1., l - n));
      float seam = pow(1. - abs(vein.b * 2. - 1.), 7.) * smoothstep(.3, .62, vein.r);
      sea = mix(uSea[i], uAbyss[i], clamp(deep * .7 + (.5 - vein.r) * .85, 0., 1.));
      sea *= 1. + lit * .2;
      sea = mix(sea, uSea[i] * 1.5 + .05, seam * .34 + exp(-off * .16) * .3);
      // The coarse flecks shrink as the fine ones grow, so a zoom never jumps.
      float g = log2(max(uScale, 1.) / 9.), f = exp2(floor(g)), t = fract(g), share = .035 + seam * .75;
      float gold = max(flecks(at, f, share, 1. - t, look), flecks(at, f * 2., share, t, look));
      sea = mix(sea, vec3(1., .78, .3), gold * smoothstep(3., 7., off));
      sea *= 1. - smoothstep(girth + 3., girth, off) * .45;
    }
    if (land > 0.) {
      if (pool > 0.) {
        // The outline of a survey can run beside the coast of the same realm.
        // That is a coast drawn twice, so a wire needs two sides.
        float two = smoothstep(11., 15., shore), far = two;
        if (two < 1.) {
          int own = i == 0 ? owner(uOwnerA, uv) : owner(uOwnerB, uv);
          for (float a = 0.; a < 8.; a++) {
            float wander = mod(a, 2.) < .5 ? 2.4 : 7.;
            vec2 q = uv + (dx * cos(a * .785398 + .4) + dy * sin(a * .785398 + .4)) * wander * uDpr;
            float other = (i == 0 ? owner(uOwnerA, q) : owner(uOwnerB, q)) == own ? 0. : 1.;
            far = max(far, other);
            if (wander < 3.) two = max(two, other);
          }
        }
        pool *= far;
        rise *= far;
        if (two > 0.) {
          float w = mix(.75, 1.15, uDetail) * uDpr, e[4];
          for (int t = 0; t < 4; t++) {
            vec2 q = uv + (t < 2 ? dx : dy) * (t % 2 == 0 ? w : -w);
            e[t] = i == 0 ? textureGrad(uEdgeA, q, dx, dy).r : textureGrad(uEdgeB, q, dx, dy).r;
          }
          // An uncertain frontier is stored fainter, and stays fainter here.
          float firm = max(edge, max(max(e[0], e[1]), max(e[2], e[3])));
          inner = smoothstep(.1, .35, firm) * mix(.6, 1., smoothstep(.45, .7, firm)) * step(0., px);
          lean = dot(vec2(e[1] - e[0], e[3] - e[2]), sun);
        }
      }
      vec3 plate = bare * mix(vec3(1.), uShade[i] * 1.7, clamp(-lit * 1.1 + hollow * .2, 0., 1.) * strength);
      plate = mix(plate, vec3(1., .96, .8), clamp(lit * 1.15, 0., 1.) * .5);
      // Glass is deepest where it meets the wire, and its rounded edge takes
      // the light, which falls from the upper left.
      vec3 melt = mix(mix(wash, rich, .28), rich * .72, clamp(pool * 1.1 * inland + exp(-px * .3) * .55, 0., .8));
      melt *= (.94 + .12 * cloud) * (1. + lit * .26);
      float dome = clamp(dot(rise, sun) * 1.1, -1., 1.) * inland - dot(bank, sun) * exp(-max(px - 1.5, 0.) * .4) * open;
      melt = mix(melt * (1. + min(dome, 0.) * .3), vec3(1.), clamp(dome, 0., 1.) * .3);
      if (ruled > 0.) melt = mix(melt, painted, .55);
      ground = mix(plate, melt, glass);
      ground = mix(ground, ground * 1.08 + .03, hover * (1. - chosen));
      // Rivers are cut into the gold, and fill with lapis closer up.
      ground = mix(ground, mix(ground * mix(vec3(.78, .66, .5), vec3(.68), glass), uSea[i], uDetail), stream);
      // The wire throws a thin shadow beside it.
      ground *= 1. - max(smoothstep(girth + 2.4, girth, abs(px)) * open, clamp(pool * 1.6, 0., 1.) * inland * glass) * .3;
    }
    wire = max(inner * mix(1., .6, mute), outer);
    bend = mix(lean, px / girth * dot(bank, sun), outer);
    finish = vec3(mix(mix(.4, .85, glass) * uGloss[i], uGloss[i], 1. - land), glass, max(land * (1. - glass) * (1. - top.b), wire));
  }
  vec3 col = mix(sea, ground, land);
  if (m == 3) col = mix(col, metal(bend + (cloud - .5) * .8), wire);
  // The coast itself, cut a little deeper on the shaded side.
  else col = mix(col, uLine[i], bump(px, .42) * .72);
  col = mix(col, mix(vec3(1.), uAccent[i], uSolo), ring * uFocus.x);

  // Surface character of the age.
  float tone = clamp(.42 - lit * .5 + hollow * .4, 0., 1.);
  if (m == 0 || m == 2) {
    float flake = smoothstep(.62, .8, cloth(sphere.yzx, 1.1).r);
    col = mix(col, mix(uLand[i], col, .55), flake * land * (m == 2 ? .3 : .12));
    float crack = cloth(sphere, 1.).g;
    col *= 1. - crack * (m == 2 ? .16 : .1);
  } else if (m == 4) {
    float crack = cloth(sphere, 1.9).g;
    col = mix(col, uShade[i], crack * mix(.4, .26, land));
    col *= 1. - clamp(hollow, 0., 1.) * .12;
  } else if (m == 5) {
    float brush = texture(uGrain, vec2(at.x * .5, at.y * 2.4)).r;
    col = mix(col, uAbyss[i], (1. - land) * smoothstep(.52, .8, brush) * .42);
    col = mix(col, uLand[i], (1. - land) * smoothstep(.46, .22, brush) * .15);
  } else if (m == 6 || m == 7) {
    float f = exp2(floor(log2(uScale / 3.2)));
    float w = fwidth(at.y * f);
    float wave = abs(fract(at.y * f + sin(at.x * 26.) * .06) - .5) * 2.;
    float t = land > .5 ? tone * .62 : (.22 + deep * .3) * (m == 6 ? 1. : .6);
    float cut = smoothstep(1. - t - w * 1.6, 1. - t + w * 1.6, wave) * smoothstep(.75, .3, w);
    col = mix(col, land > .5 ? uShade[i] : uAbyss[i], cut * (m == 6 ? .42 : .26));
    if (m == 7) col *= .95 + .1 * speck;
  } else if (m == 8) {
    float f = exp2(floor(log2(uScale / 3.6)));
    float row = floor(at.y * f), c = max(1., floor(cos(row / f) * f * 6.2831853));
    vec2 q = vec2(fract(at.x / 6.2831853 * c + mod(row, 2.) * .5), fract(at.y * f)) - .5;
    float t = land > .5 ? tone * .5 : .2 + deep * .3;
    col = mix(col, land > .5 ? uShade[i] : uAbyss[i], smoothstep(t + .14, t - .06, length(q)) * .34);
  }
  return col;
}

void main() {
  vec2 stage = vec2(gl_FragCoord.x, uStage.y * uDpr - gl_FragCoord.y) / uDpr;
  vec2 dx = dFdx(vUv), dy = dFdy(vUv);
  vec3 sphere = vec3(cos(vAt.y) * cos(vAt.x), cos(vAt.y) * sin(vAt.x), sin(vAt.y));
  spread = max(length(dFdx(sphere)), length(dFdy(sphere)));
  wide = fwidth(vAt);
  float ragged = cloth(sphere, .7).r;
  float k = 0.;
  if (uWaving == 1) k = smoothstep(0., .035, uWave.z * 1.32 - distance(stage, uWave.xy) / length(uStage) - texture(uGrain, stage / 900.).r * .16);
  else if (uWaving == 2) k = smoothstep(0., .14, uWave.z * 1.14 - ragged);
  float seam = 0.;
  if (uSplit >= 0.) k = step(uSplit, stage.x);

  vec3 n = normalize(vNormal), eye = normalize(vEye);
  vec3 finishA = vec3(0.), finishB = vec3(0.);
  vec3 a = k < 1. ? surface(0, vUv, vAt, dx, dy, sphere, n, finishA) : vec3(0.);
  vec3 b = k > 0. ? surface(1, vUv, vAt, dx, dy, sphere, n, finishB) : vec3(0.);
  vec3 col = mix(a, b, k);
  vec3 finish = mix(finishA, finishB, k);
  float shine = finish.x;
  // A bright wet edge while new pigment arrives.
  if (uWaving > 0 && uSplit < 0.) seam = k * (1. - k) * 4.;

  vec2 slope = (texture(uRelief, vUv).rg - .5) * 2.;
  float wet = max(smoothstep(.505, .495, texture(uWater, vUv).r), finish.y);
  vec3 rough = normalize(n - (normalize(vEast) * slope.x + normalize(vNorth) * slope.y) * mix(.22, .012, wet));
  vec3 sun = normalize(vec3(-.52, .62, .62));
  float day = dot(n, sun);
  float form = mix(mix(.4, 1.06, smoothstep(-.55, .75, day)), 1., uFlat);
  col *= form;
  vec3 r = reflect(-eye, rough);
  float spot = pow(max(dot(r, sun), 0.), 46.) * .55 + pow(max(dot(r, sun), 0.), 8.) * .1;
  // A tall studio window, reflected in glazes.
  vec2 pane = r.xy / max(r.z + 1., .2) - vec2(-1., .88);
  float window = smoothstep(.3, .25, abs(pane.x + pane.y * .16)) * smoothstep(.36, .3, abs(pane.y)) * smoothstep(.008, .022, abs(pane.x + pane.y * .16)) * smoothstep(.008, .022, abs(pane.y));
  // Metal has no colour of its own light. It shows the room, bright and dark.
  vec3 room = mix(vec3(.8, .68, .5), vec3(1.16, 1.12, 1.04), smoothstep(-.9, 1., sin(r.y * 4.2 - r.x * 2.6 + .5)));
  col *= mix(vec3(1.), room, finish.z * mix(1., .4, uFlat));
  col += shine * (spot + window * .24) * mix(1., .25, uFlat) * mix(uGlow[0], uGlow[1], k);
  float rim = pow(1. - max(dot(n, eye), 0.), 3.4) * (1. - uFlat);
  col = mix(col, mix(uGlow[0], uGlow[1], k), rim * .38 * smoothstep(-.5, .6, day));
  col += seam * .1;
  // Fade the last pixel of the limb.
  o = vec4(clamp(col, 0., 1.), 1.);
}`
