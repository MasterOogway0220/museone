import { program, quad, texture, whileVisible } from './gl'

/** Everything here is drawn as characters of code: a brightness field sampled once per letter cell. */
const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D atlas, letters; uniform vec2 res, cell; uniform float time; uniform vec2 pointer;
`
const TAIL = `
void main(){
  vec2 px = vec2(uv.x, 1. - uv.y) * res;
  vec2 id = floor(px / cell), mid = (id + .5) * cell;
  float v = field(mid);
  if (v < .04) { o = vec4(0.); return; }
  ivec2 ls = textureSize(letters, 0);
  float n = id.x + id.y * 211. + floor(time * 2.) * step(.985, fract(sin(dot(id, vec2(12.9, 78.2)) + floor(time * 2.)) * 43758.5));
  float g = floor(texelFetch(letters, ivec2(int(mod(n, float(ls.x))), 0), 0).r * 255. + .5);
  vec2 f = fract(px / cell);
  float a = texture(atlas, vec2((g + f.x) / 95., f.y)).a;
  vec3 c = mix(vec3(.16, .09, .62), vec3(.3, .2, 1.), smoothstep(.04, .5, v));
  c = mix(c, vec3(.80, .76, 1.), smoothstep(.5, 1., v));
  o = vec4(c * a, a);
}`

const HANDS = `
uniform vec4 bones[40]; uniform vec2 radii[40]; uniform int count;
float field(vec2 p){
  float best = 1e5, r0 = 1.;
  for (int i = 0; i < count; i++) {
    vec2 a = bones[i].xy, ba = bones[i].zw - a, pa = p - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-3), 0., 1.);
    float r = mix(radii[i].x, radii[i].y, h), d = length(pa - ba * h) - r;
    if (d < best) { best = d; r0 = r; }
  }
  if (best > 0.) return 0.;
  float depth = clamp(-best / r0, 0., 1.);
  float glow = exp(-dot(p - pointer, p - pointer) / 16000.);
  return .1 + depth * .62 + glow * .5;
}`

const PICTURE = `
uniform sampler2D picture; uniform float pictureAspect;
float field(vec2 p){
  vec2 q = p / res; float a = res.x / res.y;
  vec2 t = a > pictureAspect ? vec2(q.x, (q.y - .5) * pictureAspect / a + .5) : vec2((q.x - .5) * a / pictureAspect + .34, q.y);
  vec3 c = texture(picture, t).rgb; float l = dot(c, vec3(.3, .59, .11));
  float glow = exp(-dot(p - pointer, p - pointer) / 26000.);
  float v = smoothstep(.6, .1, l);
  return v * (.72 + .28 * sin(p.y * .02 - time)) + glow * v * .5;
}`

// The hands are typed in the site's own shader source.
const SOURCE = (HANDS + TAIL).replace(/\s+/g, '')

function atlas(cw: number, ch: number, dpr: number) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(cw * dpr) * 95
  c.height = Math.ceil(ch * dpr)
  const ctx = c.getContext('2d')!
  ctx.font = `700 ${ch * dpr * 0.98}px "JetBrains Mono", monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 0; i < 95; i++) ctx.fillText(String.fromCharCode(32 + i), (i + 0.5) * Math.ceil(cw * dpr), c.height * 0.54)
  return c
}

type Bone = [number, number, number, number, number, number]

/** One hand reaching right, in units where 1 is the hand's own scale and the index fingertip sits at 0,0. */
function hand(t: number, seed: number): Bone[] {
  const b = (k: number, a = 0.012) => Math.sin(t * 0.9 + seed + k) * a
  const out: Bone[] = [
    [-3.2, -0.34, -1.5, -0.2, 0.3, 0.17], // forearm
    [-1.5, -0.2, -1.05, -0.13, 0.17, 0.2],
    [-1.1, -0.18, -0.74, -0.12, 0.18, 0.13], // palm, top
    [-1.1, 0, -0.78, 0.06, 0.17, 0.13], // palm, bottom
  ]
  const finger = (points: [number, number][], r: number) => {
    for (let i = 0; i < points.length - 1; i++) out.push([...points[i], ...points[i + 1], r * (1 - i * 0.14), r * (0.86 - i * 0.14)] as Bone)
  }
  finger([[-0.76, -0.17], [-0.42, -0.2 + b(1)], [-0.18, -0.1 + b(1, 0.02)], [0, b(1, 0.03)]], 0.078)
  finger([[-0.76, -0.07], [-0.4, -0.02 + b(2)], [-0.24, 0.14 + b(2, 0.02)], [-0.2, 0.28 + b(2, 0.03)]], 0.08)
  finger([[-0.79, 0.03], [-0.5, 0.13 + b(3)], [-0.39, 0.29 + b(3, 0.02)], [-0.4, 0.42 + b(3, 0.03)]], 0.075)
  finger([[-0.85, 0.12], [-0.64, 0.25 + b(4)], [-0.57, 0.38 + b(4, 0.02)], [-0.59, 0.48 + b(4, 0.03)]], 0.064)
  finger([[-1.12, 0.02], [-0.98, 0.26 + b(5)], [-0.8, 0.4 + b(5, 0.02)], [-0.66, 0.46 + b(5, 0.02)]], 0.082) // thumb
  return out
}

export function mountGlyphs(canvas: HTMLCanvasElement, opts: { cell: [number, number]; picture?: string }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })
  if (!gl) return () => {}
  quad(gl)
  const p = program(gl, HEAD + (opts.picture ? PICTURE : HANDS) + TAIL)
  const [cw, ch] = opts.cell
  const letters = texture(gl, gl.NEAREST)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  const codes = new Uint8Array([...SOURCE].map((c) => Math.min(94, Math.max(0, c.charCodeAt(0) - 32))))
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, codes.length, 1, 0, gl.RED, gl.UNSIGNED_BYTE, codes)
  const glyphs = texture(gl, gl.LINEAR)
  let alive = true
  let picture: WebGLTexture | null = null
  let pictureAspect = 1

  const paintAtlas = () => {
    if (!alive) return
    gl.bindTexture(gl.TEXTURE_2D, glyphs)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas(cw, ch, Math.min(devicePixelRatio, 2)))
  }
  paintAtlas()
  document.fonts.load('700 12px "JetBrains Mono"').then(paintAtlas, () => {})
  if (opts.picture) {
    const img = new Image()
    img.onload = () => {
      if (!alive) return
      picture = texture(gl, gl.LINEAR)
      pictureAspect = img.width / img.height
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    }
    img.src = opts.picture
  }

  let w = 0
  let h = 0
  const resize = () => {
    const dpr = Math.min(devicePixelRatio, 2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const mouse = { x: -999, y: -999 }
  const move = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    mouse.x = e.clientX - b.left
    mouse.y = e.clientY - b.top
  }
  addEventListener('pointermove', move, { passive: true })

  let reach = 0
  const stop = whileVisible(canvas, (time, dt) => {
    if (opts.picture && !picture) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.useProgram(p.prog)
    ;[glyphs, letters, picture].forEach((t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, t)
    })
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(p.u('atlas'), 0)
    gl.uniform1i(p.u('letters'), 1)
    gl.uniform2f(p.u('res'), w, h)
    gl.uniform2f(p.u('cell'), cw, ch)
    gl.uniform1f(p.u('time'), time)
    gl.uniform2f(p.u('pointer'), mouse.x, mouse.y)
    if (opts.picture) {
      gl.uniform1i(p.u('picture'), 2)
      gl.uniform1f(p.u('pictureAspect'), pictureAspect)
    } else {
      // The fingers close the gap as the pointer comes near the middle.
      const near = Math.max(0, 1 - Math.hypot(mouse.x - w / 2, mouse.y - h / 2) / (w * 0.4))
      reach += (near - reach) * Math.min(1, dt * 4)
      const s = Math.min(h * 0.62, w * 0.4)
      const gap = s * (0.13 - reach * 0.115) + Math.sin(time * 0.7) * s * 0.012
      const bones = new Float32Array(160)
      const radii = new Float32Array(80)
      let n = 0
      for (const side of [-1, 1]) {
        const lift = side < 0 ? -0.03 : 0.03
        for (const [ax, ay, bx, by, ra, rb] of hand(time, side)) {
          bones.set([w / 2 + side * (gap - ax * s), h * 0.5 + (ay + lift) * s, w / 2 + side * (gap - bx * s), h * 0.5 + (by + lift) * s], n * 4)
          radii.set([ra * s, rb * s], n * 2)
          n++
        }
      }
      gl.uniform4fv(p.u('bones'), bones)
      gl.uniform2fv(p.u('radii'), radii)
      gl.uniform1i(p.u('count'), n)
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  })
  return () => {
    alive = false
    stop()
    ro.disconnect()
    removeEventListener('pointermove', move)
  }
}
