"use client"

import { useEffect, useRef } from "react"
import { useTheme } from "next-themes"

// Domain-warped fbm noise rendered as a slow aurora. Drawn at reduced
// resolution (it is soft anyway) and paused when the tab is hidden.
const FRAGMENT = `
precision mediump float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_dark;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.02; a *= 0.5; }
  return v;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float t = u_time * 0.035;
  p += (u_mouse - 0.5) * 0.06;

  vec2 q = vec2(fbm(p * 1.3 + t), fbm(p * 1.3 - t + 3.1));
  vec2 r = vec2(fbm(p * 1.7 + q * 1.6 + vec2(1.7, 9.2) + t * 1.3), fbm(p * 1.7 + q * 1.6 + vec2(8.3, 2.8) - t));
  float f = fbm(p * 1.1 + r * 1.8);

  vec3 violet = vec3(0.49, 0.30, 0.98);
  vec3 cyan = vec3(0.13, 0.78, 0.93);
  vec3 pink = vec3(0.93, 0.29, 0.60);
  vec3 col = mix(violet, cyan, smoothstep(0.3, 0.8, q.x));
  col = mix(col, pink, smoothstep(0.55, 0.95, r.y) * 0.55);

  // Concentrate the glow near the top of the page, behind the hero.
  float focus = 1.0 - smoothstep(0.0, 1.25, length((p - vec2(0.0, 0.42)) * vec2(0.75, 1.0)));
  float glow = smoothstep(0.32, 0.95, f) * focus;

  vec3 dark = vec3(0.035, 0.035, 0.07) + col * glow * 0.6;
  vec3 light = mix(vec3(0.985, 0.985, 1.0), col, glow * 0.3);
  vec3 outc = mix(light, dark, u_dark);
  outc += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * (2.0 / 255.0);
  gl_FragColor = vec4(outc, 1.0);
}
`

const VERTEX = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`

const SCALE = 0.5

export function ShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { resolvedTheme } = useTheme()
  const darkTarget = useRef(1)

  useEffect(() => {
    darkTarget.current = resolvedTheme === "light" ? 0 : 1
  }, [resolvedTheme])

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = canvas?.getContext("webgl", { antialias: false, premultipliedAlpha: false })
    if (!canvas || !gl) return

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, src)
      gl.compileShader(shader)
      return shader
    }
    const program = gl.createProgram()!
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(program, "a_pos")
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, "u_res")
    const uTime = gl.getUniformLocation(program, "u_time")
    const uMouse = gl.getUniformLocation(program, "u_mouse")
    const uDark = gl.getUniformLocation(program, "u_dark")

    const resize = () => {
      canvas.width = Math.max(1, Math.floor(window.innerWidth * SCALE))
      canvas.height = Math.max(1, Math.floor(window.innerHeight * SCALE))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener("resize", resize)

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    const onMove = (e: PointerEvent) => {
      mouse.tx = e.clientX / window.innerWidth
      mouse.ty = 1 - e.clientY / window.innerHeight
    }
    window.addEventListener("pointermove", onMove)

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let dark = darkTarget.current
    let frame = 0
    const start = performance.now()

    const draw = (now: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.03
      mouse.y += (mouse.ty - mouse.y) * 0.03
      dark += (darkTarget.current - dark) * 0.08
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, reduceMotion ? 12 : (now - start) / 1000 + 12)
      gl.uniform2f(uMouse, mouse.x, mouse.y)
      gl.uniform1f(uDark, dark)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!reduceMotion || Math.abs(darkTarget.current - dark) > 0.001) frame = requestAnimationFrame(draw)
    }

    const onVisibility = () => {
      cancelAnimationFrame(frame)
      if (!document.hidden) frame = requestAnimationFrame(draw)
    }
    document.addEventListener("visibilitychange", onVisibility)
    frame = requestAnimationFrame(draw)

    // Theme flips restart the loop briefly when motion is reduced.
    const restart = setInterval(() => {
      if (reduceMotion && Math.abs(darkTarget.current - dark) > 0.001) {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(draw)
      }
    }, 250)

    return () => {
      cancelAnimationFrame(frame)
      clearInterval(restart)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="size-full bg-background" />
      <div className="bg-grid absolute inset-0 opacity-60" />
    </div>
  )
}
