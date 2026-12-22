import { program, quad, texture, whileVisible } from './gl'

const SIM = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D prev; uniform vec2 a, b, push; uniform float aspect, fade;
void main(){
  vec2 v = texture(prev, uv - texture(prev, uv).xy * .35).xy * fade;
  vec2 k = vec2(aspect, 1.), pa = (uv - a) * k, ba = (b - a) * k;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0., 1.);
  float d = length(pa - ba * h);
  v += push * exp(-d * d * 90.);
  o = vec4(clamp(v, -.16, .16), 0., 1.);
}`

const DRAW = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D word, flow; uniform vec2 centre; uniform float scale, aspect, time; uniform vec3 color, hot;
float at(vec2 p){ p = centre + (p - centre) / scale; return texture(word, p).a; }
vec2 swirl(vec2 p){ p.x *= aspect; return vec2(sin(p.y * 38. + time * 1.4) + sin(p.y * 71. - p.x * 23.), sin(p.x * 34. - time) + sin(p.x * 63. + p.y * 29.)); }
void main(){
  vec2 v = texture(flow, uv).xy; float m = length(v);
  vec2 ripple = swirl(uv) * m * .16;
  float front = at(uv - v - ripple), back = at(uv - v * 1.7 - ripple * 1.8);
  vec3 ink = mix(color, hot, smoothstep(.012, .09, m));
  float a = max(front, back);
  o = vec4(mix(hot, ink, front) * a, a);
}`

export type InkWord = { scale: number; color: [number, number, number]; destroy: () => void; redraw: () => void }

/** Paints the letters of `letters` on a canvas that smears like wet ink under the pointer. Null if WebGL2 is missing. */
export function mountInkWord(canvas: HTMLCanvasElement, letters: HTMLElement[]): InkWord | null {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null
  gl.getExtension('OES_texture_float_linear')
  quad(gl)
  const sim = program(gl, SIM)
  const draw = program(gl, DRAW)
  const word = texture(gl, gl.LINEAR)
  const SW = 256
  const SH = 128
  const bufs = [0, 1].map(() => {
    const tex = texture(gl, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SW, SH, 0, gl.RGBA, gl.HALF_FLOAT, null)
    const fb = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fb }
  })
  const centre = { x: 0.5, y: 0.5 }

  function redraw() {
    // The canvas itself may be mid-animation, so measure against its resting place.
    const box = canvas.parentElement!.getBoundingClientRect()
    if (!box.width) return
    const dpr = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(box.width * dpr)
    canvas.height = Math.round(box.height * dpr)
    const c = document.createElement('canvas')
    c.width = canvas.width
    c.height = canvas.height
    const ctx = c.getContext('2d')!
    ctx.scale(dpr, dpr)
    const cs = getComputedStyle(letters[0])
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity
    for (const el of letters) {
      const q = el.getBoundingClientRect()
      const m = ctx.measureText(el.textContent!)
      const asc = m.fontBoundingBoxAscent
      const base = q.top - box.top + (q.height - asc - m.fontBoundingBoxDescent) / 2 + asc
      ctx.fillText(el.textContent!, q.left - box.left, base)
      l = Math.min(l, q.left); r = Math.max(r, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom)
    }
    centre.x = ((l + r) / 2 - box.left) / box.width
    centre.y = 1 - ((t + b) / 2 - box.top) / box.height
    gl!.bindTexture(gl!.TEXTURE_2D, word)
    gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, c)
  }
  redraw()

  const now = { x: -1, y: -1 }
  const was = { x: -1, y: -1 }
  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect()
    now.x = (e.clientX - box.left) / box.width
    now.y = 1 - (e.clientY - box.top) / box.height
    if (was.x < 0) Object.assign(was, now)
  }
  addEventListener('pointermove', move, { passive: true })
  const ro = new ResizeObserver(redraw)
  ro.observe(canvas)

  const api: InkWord = { scale: 1, color: [0.227, 0.122, 1], redraw, destroy: () => {} }
  const stop = whileVisible(canvas, (time, dt) => {
    const aspect = canvas.width / canvas.height
    const [src, dst] = bufs
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb)
    gl.viewport(0, 0, SW, SH)
    gl.useProgram(sim.prog)
    gl.bindTexture(gl.TEXTURE_2D, src.tex)
    gl.uniform2f(sim.u('a'), was.x, was.y)
    gl.uniform2f(sim.u('b'), now.x, now.y)
    gl.uniform2f(sim.u('push'), (now.x - was.x) * 0.55, (now.y - was.y) * 0.55)
    gl.uniform1f(sim.u('aspect'), aspect)
    gl.uniform1f(sim.u('fade'), Math.exp(-dt * 2.1))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    Object.assign(was, now)
    bufs.reverse()

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(draw.prog)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, dst.tex)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, word)
    gl.uniform1i(draw.u('word'), 0)
    gl.uniform1i(draw.u('flow'), 1)
    gl.uniform2f(draw.u('centre'), centre.x, centre.y)
    gl.uniform1f(draw.u('scale'), Math.max(api.scale, 0.001))
    gl.uniform1f(draw.u('aspect'), aspect)
    gl.uniform1f(draw.u('time'), time)
    gl.uniform3fv(draw.u('color'), api.color)
    gl.uniform3f(draw.u('hot'), 1, 0.357, 0.18)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  api.destroy = () => {
    stop()
    ro.disconnect()
    removeEventListener('pointermove', move)
  }
  return api
}
