export type Program = {
  use: () => void
  at: Record<string, WebGLUniformLocation | null>
}
export function program(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
): Program {
  const p = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, source)
    gl.compileShader(s)
    gl.attachShader(p, s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost())
      throw Error(gl.getShaderInfoLog(s) ?? 'Shader failed')
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost())
    throw Error(gl.getProgramInfoLog(p) ?? 'Program failed')
  const at: Program['at'] = {}
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) ?? 0
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i)!.name
    at[name.replace('[0]', '')] = gl.getUniformLocation(p, name)
  }
  return { use: () => gl.useProgram(p), at }
}
export function texture(
  gl: WebGL2RenderingContext,
  o: {
    source?: TexImageSource
    w?: number
    h?: number
    format?: 'rgba' | 'red' | 'pair'
    near?: boolean
    mip?: boolean
    repeat?: 'x' | 'xy'
  },
) {
  const t = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, t)
  if (o.source)
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      o.source,
    )
  else {
    const f = {
      rgba: [gl.RGBA8, gl.RGBA],
      red: [gl.R8, gl.RED],
      pair: [gl.RG8, gl.RG],
    }[o.format ?? 'rgba']
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      f[0],
      o.w!,
      o.h!,
      0,
      f[1],
      gl.UNSIGNED_BYTE,
      null,
    )
  }
  const set = (k: number, v: number) => gl.texParameteri(gl.TEXTURE_2D, k, v)
  set(
    gl.TEXTURE_MIN_FILTER,
    o.near ? gl.NEAREST : o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  )
  set(gl.TEXTURE_MAG_FILTER, o.near ? gl.NEAREST : gl.LINEAR)
  set(gl.TEXTURE_WRAP_S, o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE)
  set(gl.TEXTURE_WRAP_T, o.repeat === 'xy' ? gl.REPEAT : gl.CLAMP_TO_EDGE)
  if (o.mip) gl.generateMipmap(gl.TEXTURE_2D)
  return t
}
