"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

// A sheet of lanes that narrows into a worker and fans out again. Pulses are jobs:
// blue on the way in, green once done, amber when they fail and loop back to retry.
// Raw WebGL rather than a 3D library: it is one draw call and about 2 KB of shader.

const LANES = 170
const RETRY_LANES = 46
const SEGMENTS = 110

const VERTEX = `
precision highp float;
attribute vec4 aData; // position along the lane, lane 0..1, side -1/1, 1 = retry loop
uniform float uTime, uAspect, uPixel, uFail, uShift, uLift, uZoom;
uniform vec2 uPointer;
varying float vAlong, vSide, vLane, vRetry, vHash, vFade, vDepth;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }

const float GATE = 0.56;

vec3 sheet(float t, float lane) {
  float fromGate = t - GATE;
  float open = smoothstep(0.02, 0.62, abs(fromGate));
  float width = mix(0.085, fromGate < 0.0 ? 1.75 : 2.1, open);
  float twist = fromGate * 3.5 + sin(uTime * 0.13) * 0.22 + 0.55;
  float across = (lane - 0.5) * width;
  float x = mix(-2.6, 2.6, t);
  float drift = sin(t * 5.0 + uTime * 0.28 + lane * 1.7) * 0.075 * open;
  float centre = -0.42 * fromGate + sin(t * 3.1 + 0.6) * 0.17;
  return vec3(x, centre + across * cos(twist) + drift, across * sin(twist));
}

vec3 loopBack(float t, float lane) {
  // From just past the worker, up and over, and back into the queue
  float a = t * 3.14159265;
  float size = 0.52 + lane * 0.62;
  vec3 gate = sheet(GATE, 0.5);
  float x = gate.x + 0.08 - size * 0.86 * (1.0 - cos(a)) * 0.92;
  float y = gate.y + sin(a) * size * (0.86 + 0.05 * sin(uTime * 0.5 + lane * 6.0));
  y -= (1.0 - cos(a)) * 0.05;
  return vec3(x, y, sin(a) * (lane - 0.5) * 0.95);
}

vec3 place(float t, float lane, float retry) {
  return retry > 0.5 ? loopBack(t, lane) : sheet(t, lane);
}

vec4 project(vec3 p) {
  // A wide, short strip stretches the lanes so they still reach both edges
  p.x = p.x * max(1.0, uAspect / (uZoom * 2.2)) + uShift;
  p.y += uLift;
  float yaw = uPointer.x * 0.10, pitch = uPointer.y * 0.08;
  p.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * p.xz;
  p.yz = mat2(cos(pitch), -sin(pitch), sin(pitch), cos(pitch)) * p.yz;
  float w = 2.5 - p.z;
  return vec4(p.x * uZoom * 2.5 / uAspect, p.y * uZoom * 2.5, 0.0, w);
}

void main() {
  float t = aData.x, lane = aData.y, retry = aData.w;
  vec4 here = project(place(t, lane, retry));
  vec4 next = project(place(t + 0.004, lane, retry));
  vec2 direction = next.xy / next.w - here.xy / here.w;
  direction.x *= uAspect;
  vec2 normal = normalize(vec2(-direction.y, direction.x) + 1e-6);
  normal.x /= uAspect;

  float near = 2.5 / here.w;
  float seed = hash(lane * 311.0 + retry * 17.0);
  // Lanes nearer the camera are wider and softer, like a shallow depth of field
  float thickness = (1.5 + 2.6 * pow(near, 3.0) * (0.4 + seed)) * uPixel;
  here.xy += normal * aData.z * thickness * here.w;
  gl_Position = here;

  vAlong = t; vSide = aData.z; vLane = lane; vRetry = retry; vHash = seed;
  vDepth = near;
  vFade = retry > 0.5
    ? smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.86, t)
    : smoothstep(0.0, 0.12, t) * smoothstep(1.0, 0.86, t);
}`

const FRAGMENT = `
precision highp float;
varying float vAlong, vSide, vLane, vRetry, vHash, vFade, vDepth;
uniform float uTime, uFail, uLight, uStrength;
uniform vec3 uWaiting, uRunning, uDone, uRetry;

const float GATE = 0.56;

void main() {
  float edge = 1.0 - vSide * vSide;
  float speed = 0.07 + vHash * 0.10;
  float repeat = vRetry > 0.5 ? 1.0 : 2.0;
  float p = fract(vAlong * repeat - uTime * speed * repeat + vHash * 7.0);
  float tail = pow(p, 7.0);
  float head = smoothstep(0.955, 0.985, p) * (1.0 - smoothstep(0.985, 1.0, p));

  bool fails = fract(vHash * 13.7) < uFail * 0.75;
  float past = smoothstep(GATE - 0.015, GATE + 0.05, vAlong);
  float nearing = smoothstep(0.08, GATE, vAlong);
  vec3 incoming = mix(uWaiting, uRunning, nearing);
  vec3 colour = mix(incoming, uDone, past);
  float presence = 1.0;
  if (vRetry > 0.5) {
    colour = mix(uRetry, uRunning, smoothstep(0.8, 1.0, vAlong));
    presence = smoothstep(vHash * 0.9, vHash * 0.9 + 0.12, 0.12 + uFail);
  } else if (fails) {
    // A failed job never makes it out of the far side
    colour = mix(incoming, uRetry, past);
    presence = mix(1.0, 0.0, smoothstep(GATE, GATE + 0.12, vAlong));
  }

  float worker = exp(-pow((vAlong - GATE) * 15.0, 2.0)) * (1.0 - vRetry);
  float line = 0.13 + 0.10 * vHash;
  float glow = line + tail * 0.85 + head * 1.5 + worker * 0.3;
  // Lanes overlap where they squeeze through the worker, so each one dims there
  if (vRetry < 0.5) glow *= mix(mix(0.2, 0.5, uLight), 1.0, smoothstep(0.03, 0.34, abs(vAlong - GATE)));
  float alpha = edge * vFade * presence * glow * uStrength * mix(0.55, 1.1, clamp(vDepth - 0.5, 0.0, 1.0));
  vec3 lit = colour + (vec3(1.0) - colour) * (head * 0.7 + worker * 0.12) * (1.0 - uLight);
  alpha = clamp(alpha, 0.0, 1.0);
  // On dark, light adds up; on light, colours sit on the page like ink. Opacity must never be
  // lower than the colour: browsers may treat colour with no opacity as invisible.
  vec3 ink = lit * alpha;
  gl_FragColor = vec4(ink, mix(max(ink.r, max(ink.g, ink.b)), alpha, uLight));
}`

type Rgb = [number, number, number]
const rgb = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb

const COLOURS = {
  dark: ["#6f7cff", "#3f7bff", "#3df0a2", "#ffab2e"].map(rgb),
  light: ["#8f9bff", "#2457f5", "#00a868", "#f08a00"].map(rgb),
}

function buildGeometry() {
  const data: number[] = []
  const strip = (lane: number, retry: number) => {
    for (let s = 0; s < SEGMENTS; s++) {
      const a = s / SEGMENTS
      const b = (s + 1) / SEGMENTS
      for (const [t, side] of [
        [a, -1],
        [a, 1],
        [b, -1],
        [b, -1],
        [a, 1],
        [b, 1],
      ]) {
        data.push(t, lane, side, retry)
      }
    }
  }
  for (let i = 0; i < LANES; i++) strip(i / (LANES - 1), 0)
  for (let i = 0; i < RETRY_LANES; i++) strip(i / (RETRY_LANES - 1), 1)
  return new Float32Array(data)
}

function compile(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("JobStream could not start:", gl.getProgramInfoLog(program))
    return null
  }
  return program
}

export interface JobStreamProps {
  /** 0 to 1: how much of the work is failing and looping back */
  failing?: number
  /** Moves the worker left or right, and up or down */
  shift?: number
  lift?: number
  zoom?: number
  strength?: number
  speed?: number
  className?: string
}

/**
 * Decorative. Pauses off screen and holds still when reduced motion is on.
 * Without WebGL (switched off, blocked, or lost) it shows a still picture instead.
 */
export function JobStream({ className, ...props }: JobStreamProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const settings = React.useRef(props)
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === "light"
  const [failed, setFailed] = React.useState(false)
  // Counts up when the browser gives WebGL back, to start again on a new canvas
  const [attempt, setAttempt] = React.useState(0)

  React.useEffect(() => {
    settings.current = props
  })

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true })
    const program = gl && compile(gl)
    if (!gl || !program) {
      setFailed(true)
      return
    }

    const geometry = buildGeometry()
    const buffer = gl.createBuffer()
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, geometry, gl.STATIC_DRAW)
    const attribute = gl.getAttribLocation(program, "aData")
    gl.enableVertexAttribArray(attribute)
    gl.vertexAttribPointer(attribute, 4, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, isLight ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE)

    const cache = new Map<string, WebGLUniformLocation | null>()
    const at = (name: string) => {
      if (!cache.has(name))
        cache.set(name, gl.getUniformLocation(program, name))
      return cache.get(name)!
    }
    const colours = isLight ? COLOURS.light : COLOURS.dark
    ;["uWaiting", "uRunning", "uDone", "uRetry"].forEach((name, i) =>
      gl.uniform3fv(at(name), colours[i])
    )
    gl.uniform1f(at("uLight"), isLight ? 1 : 0)

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const pointer = { x: 0, y: 0, toX: 0, toY: 0 }
    let failing = settings.current.failing ?? 0.2
    let time = 24
    let last = 0
    let frame = 0
    let visible = false

    function draw() {
      const { shift = 0, lift = 0, zoom = 1, strength = 1 } = settings.current
      gl!.uniform1f(at("uTime"), time)
      gl!.uniform1f(at("uFail"), failing)
      gl!.uniform1f(at("uLift"), lift)
      // Narrow screens pull the camera back so both sides of the worker stay in view
      const aspect = canvas!.width / Math.max(canvas!.height, 1)
      gl!.uniform1f(at("uShift"), aspect < 1 ? shift - 0.45 : shift)
      gl!.uniform1f(at("uZoom"), zoom * Math.min(1, 0.45 + aspect * 0.45))
      gl!.uniform1f(at("uStrength"), strength)
      gl!.uniform2f(at("uPointer"), pointer.x, pointer.y)
      gl!.clearColor(0, 0, 0, 0)
      gl!.clear(gl!.COLOR_BUFFER_BIT)
      gl!.drawArrays(gl!.TRIANGLES, 0, geometry.length / 4)
    }

    function tick(now: number) {
      const delta = Math.min((now - (last || now)) / 1000, 0.05)
      last = now
      time += delta * (settings.current.speed ?? 1)
      const ease = 1 - Math.exp(-delta * 3)
      failing += ((settings.current.failing ?? 0.2) - failing) * ease
      pointer.x += (pointer.toX - pointer.x) * ease
      pointer.y += (pointer.toY - pointer.y) * ease
      draw()
      frame = requestAnimationFrame(tick)
    }

    function resize() {
      const { width, height } = canvas!.getBoundingClientRect()
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio, 2)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      gl!.viewport(0, 0, canvas!.width, canvas!.height)
      gl!.uniform1f(at("uAspect"), width / height)
      gl!.uniform1f(at("uPixel"), 1 / height)
      draw()
    }

    function onPointer(event: PointerEvent) {
      pointer.toX = (event.clientX / window.innerWidth) * 2 - 1
      pointer.toY = (event.clientY / window.innerHeight) * 2 - 1
    }

    function onLost(event: Event) {
      // Without this the browser never offers the context back
      event.preventDefault()
      cancelAnimationFrame(frame)
      setFailed(true)
    }

    function onRestored() {
      setFailed(false)
      setAttempt((n) => n + 1)
    }

    canvas.addEventListener("webglcontextlost", onLost)
    canvas.addEventListener("webglcontextrestored", onRestored)
    const resizer = new ResizeObserver(resize)
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      last = 0
      if (visible && !still) frame = requestAnimationFrame(tick)
    })
    watcher.observe(canvas)
    window.addEventListener("pointermove", onPointer, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      resizer.disconnect()
      watcher.disconnect()
      window.removeEventListener("pointermove", onPointer)
      canvas.removeEventListener("webglcontextlost", onLost)
      canvas.removeEventListener("webglcontextrestored", onRestored)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [isLight, attempt])

  return (
    <>
      <canvas
        // A context keeps its blend mode and colours, so a theme change starts a new canvas
        key={`${isLight}-${attempt}`}
        ref={canvasRef}
        aria-hidden
        className={cn(
          "pointer-events-none block size-full",
          className,
          // Still laid out, so the browser can restore it
          failed && "invisible absolute inset-0"
        )}
      />
      {failed && (
        // eslint-disable-next-line @next/next/no-img-element -- decorative, already sized and compressed
        <img
          src={isLight ? "/stream-light.webp" : "/stream-dark.webp"}
          alt=""
          className={cn(
            "pointer-events-none block size-full object-cover object-[65%_50%]",
            className
          )}
        />
      )}
    </>
  )
}
