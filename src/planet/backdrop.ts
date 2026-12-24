import type { Age } from '../time/ages'
import type { Stage } from './camera'
import { program, texture, type Program } from './gl'
import { looks } from './engine'
import { groundFragment, quad } from './shaders'

// The ground of the page has its own small canvas, so type can stand between
// the page and the planet.
export class Backdrop {
  private gl: WebGL2RenderingContext | null
  private canvas: HTMLCanvasElement
  private ground?: Program
  private image?: WebGLTexture
  private source?: ImageBitmap
  private last = ''
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    // With an opaque buffer, Chromium crops the wrong edge when solid paper
    // covers part of the canvas. See --paper in app.css.
    this.gl = canvas.getContext('webgl2', { alpha: true, antialias: false })
    this.setup()
    canvas.addEventListener('webglcontextlost', this.lost)
    canvas.addEventListener('webglcontextrestored', this.setup)
  }
  private lost = (e: Event) => e.preventDefault()
  private setup = () => {
    this.last = ''
    if (this.gl) this.ground = program(this.gl, quad, groundFragment)
    if (this.source) this.grain(this.source)
  }
  // Kept, so the page can be painted again after the graphics card resets.
  grain(source: ImageBitmap) {
    if (!this.gl) return
    this.source = source
    this.image = texture(this.gl, { source, mip: true, repeat: 'xy' })
    this.last = ''
  }
  draw(
    stage: Stage,
    a: Age,
    b: Age,
    wave: { x: number; y: number; t: number; mode: number; split: number },
  ) {
    const { gl, ground, canvas } = this
    if (!gl || !ground || gl.isContextLost()) return
    const state = [
      stage.w,
      stage.h,
      a.id + a.ground,
      wave.t && b.id + b.ground,
      wave.t,
      wave.split,
      wave.split >= 0 && b.id + b.ground,
    ].join()
    if (state === this.last) return
    this.last = state
    const w = Math.ceil(stage.w / 1.5),
      h = Math.ceil(stage.h / 1.5)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    gl.viewport(0, 0, w, h)
    ground.use()
    looks(gl, ground, a, b)
    if (this.image) gl.bindTexture(gl.TEXTURE_2D, this.image)
    gl.uniform1i(ground.at.uGrain, 0)
    gl.uniform2f(ground.at.uStage, stage.w, stage.h)
    gl.uniform3f(ground.at.uWave, wave.x, wave.y, wave.t)
    gl.uniform1i(ground.at.uWaving, wave.t > 0 ? wave.mode : 0)
    gl.uniform1f(ground.at.uSplit, wave.split)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  destroy() {
    this.canvas.removeEventListener('webglcontextlost', this.lost)
    this.canvas.removeEventListener('webglcontextrestored', this.setup)
  }
}
