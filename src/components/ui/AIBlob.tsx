import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';

export type AIBlobState = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface AIBlobProps {
  size?: number;
  colors?: string[];
  state?: AIBlobState;
  volume?: number;
  getVolume?: () => number;
  autoVolume?: boolean;
  reactivity?: number;
  animationSpeed?: number;
  colorSpeed?: number;
  glowIntensity?: number;
  noiseScale?: number;
  innerScale?: number;
  coreIntensity?: number;
  rimWidth?: number;
  rimIntensity?: number;
  glints?: number;
  halo?: number;
  wobble?: number;
  hoverTilt?: number;
  interactive?: boolean;
  blend?: 'auto' | 'glow' | 'ink';
  intro?: boolean;
  paused?: boolean;
  resolution?: number;
  className?: string;
  style?: CSSProperties;
}

export interface AIBlobHandle {
  tap: (angle?: number, strength?: number) => void;
}

const DEFAULT_COLORS = ['#ff006e', '#8338ec', '#3a86ff', '#06ffa5'];

const VERTEX_SHADER = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform float uTime;
uniform vec3 uC0, uC1, uC2, uC3;
uniform float uGlow, uRimW, uRimI, uInner, uCoreI, uGlints, uHalo;
uniform float uNoise, uWobble, uSpeed, uColorSpeed, uReact;
uniform float uVol, uListen, uThink, uSpeak;
uniform vec2 uTilt;
uniform float uSq, uSqAng, uScale, uInk;

float hash(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
vec3 pal(float t){
  float x = fract(t) * 4.0;
  float f = smoothstep(0.0, 1.0, fract(x));
  if (x < 1.0) return mix(uC0, uC1, f);
  if (x < 2.0) return mix(uC1, uC2, f);
  if (x < 3.0) return mix(uC2, uC3, f);
  return mix(uC3, uC0, f);
}

void main(){
  vec2 p = (gl_FragCoord.xy / uRes - 0.5) * 2.0;
  float edgeFade = 1.0 - smoothstep(0.7, 1.0, length(p));
  vec2 d = vec2(cos(uSqAng), sin(uSqAng));
  float a = dot(p, d);
  vec2 b = p - a * d;
  p = d * a * (1.0 + uSq * 0.4) + b * (1.0 - uSq * 0.2);

  float ang = atan(p.y, p.x);
  float R = 0.667 * uScale * (1.0 + uVol * 0.07 * uReact + uThink * 0.015 * sin(uTime * 6.0));
  R *= 1.0 + uWobble * (0.03 * sin(ang * 3.0 + uTime * 1.3)
                      + 0.02 * sin(ang * 5.0 - uTime * 1.7)
                      + 0.012 * sin(ang * 2.0 + uTime * 0.9));
  R = max(R, 0.001);

  float r = length(p) / R;
  vec2 q = p / R;
  float px = 2.0 / uRes.x / R;
  float cover = 1.0 - smoothstep(1.0 - px, 1.0 + px, r);
  float e = 1.0 - r;
  vec2 dir = vec2(cos(ang), sin(ang));
  float n = vnoise(dir * uNoise + vec2(uTime * 0.35 * uSpeed, -uTime * 0.2 * uSpeed));
  float n2 = vnoise(dir * uNoise * 2.3 - uTime * 0.5 * uSpeed);
  float hue = ang / 6.28318 + uTime * uColorSpeed * (0.04 + uThink * 0.35 + uListen * 0.05) + (n - 0.5) * 0.35;
  vec3 rc = pal(hue);

  float rw = 0.07 * uRimW * (1.0 + uListen * 0.35 + uVol * 0.3 * uReact);
  float rim = exp(-max(e, 0.0) / rw) * cover * (0.7 + 0.6 * n2);
  float fog = vnoise(q * 1.8 + vec2(uTime * 0.12 * uSpeed, 0.0) + n * 0.5);
  float fog2 = vnoise(q * 3.1 - uTime * 0.18 * uSpeed);
  vec3 fogc = pal(hue * 0.7 + fog * 0.6);
  float fogAmt = cover * 0.12 * (fog + fog2);

  float cs = 0.42 * uInner * (1.0 + uVol * 0.5 * uReact + uThink * 0.12 * (0.5 + 0.5 * sin(uTime * 5.0)));
  float cd = length(q - uTilt * 0.10) / max(cs, 0.001);
  float core = exp(-cd * cd * 1.6) * uCoreI * cover;
  vec3 coreCol = mix(pal(hue + 0.5), vec3(1.0), 0.55);
  vec2 g1 = (q - vec2(-0.38, 0.48) - uTilt * 0.12) * vec2(1.0, 2.4);
  float glint = exp(-dot(g1, g1) * 9.0);
  float arcMask = smoothstep(0.55, 1.0, dot(normalize(q + vec2(1e-4)), normalize(vec2(-0.6, 0.8))));
  float arc = arcMask * exp(-max(e, 0.0) / 0.025) * cover;
  float fres = pow(clamp(r, 0.0, 1.0), 4.0) * 0.18 * cover;
  float outside = max(r - 1.0, 0.0);
  float halo = exp(-outside * 3.2 / max(uHalo, 0.05)) * (1.0 - cover) * 0.55
             * (0.6 + uListen * 0.5 + uVol * 0.6 * uReact + uSpeak * 0.2) * edgeFade;

  vec3 col = rc * rim * uRimI * 1.4 + fogc * fogAmt + coreCol * core * 1.2
           + vec3(glint * 0.55 * uGlints * cover) + vec3(arc * 0.8 * uGlints)
           + rc * fres + rc * halo;
  col *= uGlow * 1.25;
  col = 1.0 - exp(-col);
  vec4 glowOut = vec4(col, max(col.r, max(col.g, col.b)));

  float wRim = clamp(rim * uRimI, 0.0, 1.0) * 0.95;
  float wFog = fogAmt * 1.2;
  float wCore = core * 0.5;
  float wHalo = halo * 0.5;
  float wsum = wRim + wFog + wCore + wHalo + fres;
  vec3 inkc = (rc * wRim + fogc * wFog + pal(hue + 0.5) * wCore + rc * wHalo + rc * fres) / max(wsum, 1e-3);
  float gl = clamp(glint * 0.6 + arc * 0.8, 0.0, 1.0) * uGlints * cover;
  inkc = mix(inkc, vec3(1.0), gl);
  float ia = clamp(wsum * uGlow / 0.8, 0.0, 1.0);
  vec4 inkOut = vec4(inkc * ia, ia);
  gl_FragColor = mix(glowOut, inkOut, uInk);
}
`;

const UNIFORMS = [
  'uRes', 'uTime', 'uC0', 'uC1', 'uC2', 'uC3', 'uGlow', 'uRimW', 'uRimI',
  'uInner', 'uCoreI', 'uGlints', 'uHalo', 'uNoise', 'uWobble', 'uSpeed',
  'uColorSpeed', 'uReact', 'uVol', 'uListen', 'uThink', 'uSpeak', 'uTilt',
  'uSq', 'uSqAng', 'uScale', 'uInk',
] as const;

const parseHex = (hex: string): [number, number, number] => {
  let value = hex.trim().replace('#', '');
  if (value.length === 3) value = value.split('').map((char) => char + char).join('');
  const number = Number.parseInt(value, 16);
  if (Number.isNaN(number) || value.length !== 6) return [1, 1, 1];
  return [
    ((number >> 16) & 255) / 255,
    ((number >> 8) & 255) / 255,
    (number & 255) / 255,
  ];
};

const detectLightBackground = (element: HTMLElement) => {
  let node: HTMLElement | null = element.parentElement;
  while (node) {
    const channels = getComputedStyle(node).backgroundColor.match(/[\d.]+/g);
    if (channels && (channels.length < 4 || Number(channels[3]) > 0.5)) {
      const [red, green, blue] = channels.map(Number);
      return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255 > 0.6;
    }
    node = node.parentElement;
  }
  return false;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const AIBlob = forwardRef<AIBlobHandle, AIBlobProps>(
  function AIBlob(props, ref) {
    const {
      size = 400,
      className,
      style,
      interactive = true,
    } = props;
    const rootRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const propsRef = useRef(props);
    const dirty = useRef(true);
    const simulation = useRef({ squish: 0, velocity: 0, angle: 0, flare: 0 });
    const [supported, setSupported] = useState(true);
    propsRef.current = props;

    useEffect(() => {
      dirty.current = true;
    });

    const tap = (angleDegrees?: number, strength = 1) => {
      const current = simulation.current;
      current.angle = ((angleDegrees ?? Math.random() * 360) * Math.PI) / 180;
      current.velocity += strength * 4;
      current.flare = Math.min(1, current.flare + strength * 0.8);
    };

    useImperativeHandle(ref, () => ({ tap }), []);

    useEffect(() => {
      const canvas = canvasRef.current;
      const root = rootRef.current;
      if (!canvas || !root) return;

      const gl = canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
      });
      if (!gl) {
        setSupported(false);
        return;
      }

      let program: WebGLProgram | null = null;
      let buffer: WebGLBuffer | null = null;
      const shaders: WebGLShader[] = [];
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error('Unable to allocate a WebGL shader.');
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          const message =
            gl.getShaderInfoLog(shader) || `Unable to compile ${type === gl.FRAGMENT_SHADER ? 'fragment' : 'vertex'} shader.`;
          gl.deleteShader(shader);
          throw new Error(message);
        }
        shaders.push(shader);
        return shader;
      };

      try {
        program = gl.createProgram();
        if (!program) throw new Error('Unable to allocate a WebGL program.');
        gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          throw new Error(gl.getProgramInfoLog(program) || 'Unable to link the WebGL program.');
        }
        gl.useProgram(program);

        buffer = gl.createBuffer();
        if (!buffer) throw new Error('Unable to allocate a WebGL buffer.');
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 3, -1, -1, 3]),
          gl.STATIC_DRAW,
        );
        const position = gl.getAttribLocation(program, 'a');
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      } catch (error) {
        console.error('Unable to initialize the assistant orb.', error);
        setSupported(false);
        if (buffer) gl.deleteBuffer(buffer);
        if (program) gl.deleteProgram(program);
        shaders.forEach((shader) => gl.deleteShader(shader));
        return;
      }

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      UNIFORMS.forEach((name) => {
        uniforms[name] = gl.getUniformLocation(program, name);
      });
      gl.clearColor(0, 0, 0, 0);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
      let time = 0;
      let last = performance.now();
      let volume = 0;
      let listeningWeight = 0;
      let thinkingWeight = 0;
      let speakingWeight = 0;
      let intro = propsRef.current.intro === false ? 1 : 0;
      let introVelocity = 0;
      const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 };
      let ink = 0;
      let inkChecked = -Infinity;
      let inkTarget = 0;
      let colorKey = '';
      let colors: [number, number, number][] = [];
      let frameId = 0;

      const onMove = (event: PointerEvent) => {
        const bounds = root.getBoundingClientRect();
        tilt.targetX = clamp(
          (event.clientX - (bounds.left + bounds.width / 2)) /
            Math.max(window.innerWidth / 2, 1),
          -1,
          1,
        );
        tilt.targetY = clamp(
          -(event.clientY - (bounds.top + bounds.height / 2)) /
            Math.max(window.innerHeight / 2, 1),
          -1,
          1,
        );
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      const frame = (now: number) => {
        frameId = requestAnimationFrame(frame);
        const currentProps = propsRef.current;
        const frozen = currentProps.paused || reducedMotion.matches;
        if (frozen && !dirty.current) {
          last = now;
          return;
        }
        dirty.current = false;
        const delta = frozen ? 0 : Math.min((now - last) / 1000, 0.05);
        last = now;
        time += delta;

        const canvasSize = (currentProps.size ?? 400) * 1.5;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const pixels = Math.max(
          16,
          Math.round(canvasSize * pixelRatio * (currentProps.resolution ?? 1)),
        );
        if (canvas.width !== pixels || canvas.height !== pixels) {
          canvas.width = pixels;
          canvas.height = pixels;
        }
        gl.viewport(0, 0, pixels, pixels);

        if (currentProps.intro === false || frozen) {
          intro = 1;
          introVelocity = 0;
        } else {
          introVelocity += ((1 - intro) * 120 - introVelocity * 11) * delta;
          intro += introVelocity * delta;
        }

        const motion = simulation.current;
        motion.velocity += (-motion.squish * 200 - motion.velocity * 9) * delta;
        motion.squish = clamp(motion.squish + motion.velocity * delta, -0.6, 1);
        motion.flare = Math.max(motion.flare - delta * 1.5, 0);

        const state = currentProps.state ?? 'idle';
        const stateBlend = 1 - Math.exp(-delta * 6);
        listeningWeight += ((state === 'listening' ? 1 : 0) - listeningWeight) * stateBlend;
        thinkingWeight += ((state === 'thinking' ? 1 : 0) - thinkingWeight) * stateBlend;
        speakingWeight += ((state === 'speaking' ? 1 : 0) - speakingWeight) * stateBlend;

        let targetVolume = 0;
        if (currentProps.getVolume) targetVolume = currentProps.getVolume();
        else if (currentProps.volume !== undefined) targetVolume = currentProps.volume;
        else if (
          currentProps.autoVolume !== false &&
          (state === 'speaking' || state === 'listening')
        ) {
          const gate = 0.5 + 0.5 * Math.sin(time * 1.9);
          const pulse =
            0.5 +
            0.3 * Math.sin(time * 6.3) +
            0.2 * Math.sin(time * 11.1 + 1) +
            0.1 * Math.sin(time * 2.1);
          targetVolume =
            clamp(pulse * (0.35 + 0.65 * gate), 0, 1) *
            (state === 'speaking' ? 1 : 0.4);
        }
        volume +=
          (clamp(targetVolume, 0, 1) - volume) *
          (1 - Math.exp(-delta * 18));
        const outputVolume = clamp(volume + motion.flare * 0.5, 0, 1);

        const tiltBlend = 1 - Math.exp(-delta * 6);
        const hoverTilt = currentProps.hoverTilt ?? 1;
        tilt.x += (tilt.targetX * hoverTilt - tilt.x) * tiltBlend;
        tilt.y += (tilt.targetY * hoverTilt - tilt.y) * tiltBlend;

        const blend = currentProps.blend ?? 'auto';
        if (blend === 'auto') {
          if (now - inkChecked > 1000) {
            inkChecked = now;
            inkTarget = detectLightBackground(root) ? 1 : 0;
          }
        } else {
          inkTarget = blend === 'ink' ? 1 : 0;
        }
        ink = frozen
          ? inkTarget
          : ink + (inkTarget - ink) * (1 - Math.exp(-delta * 10));

        const palette =
          currentProps.colors && currentProps.colors.length >= 2
            ? currentProps.colors.slice(0, 4)
            : DEFAULT_COLORS;
        const nextColorKey = palette.join('|');
        if (nextColorKey !== colorKey) {
          colorKey = nextColorKey;
          colors = palette.map(parseHex);
        }
        const colorAt = (index: number) => colors[index % colors.length];

        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uniforms.uRes, pixels, pixels);
        gl.uniform1f(uniforms.uTime, time);
        gl.uniform3f(uniforms.uC0, ...colorAt(0));
        gl.uniform3f(uniforms.uC1, ...colorAt(1));
        gl.uniform3f(uniforms.uC2, ...colorAt(2));
        gl.uniform3f(uniforms.uC3, ...colorAt(3));
        gl.uniform1f(uniforms.uGlow, currentProps.glowIntensity ?? 0.8);
        gl.uniform1f(uniforms.uRimW, currentProps.rimWidth ?? 1);
        gl.uniform1f(uniforms.uRimI, currentProps.rimIntensity ?? 1);
        gl.uniform1f(uniforms.uInner, currentProps.innerScale ?? 1);
        gl.uniform1f(uniforms.uCoreI, currentProps.coreIntensity ?? 1);
        gl.uniform1f(uniforms.uGlints, currentProps.glints ?? 1);
        gl.uniform1f(uniforms.uHalo, currentProps.halo ?? 1);
        gl.uniform1f(uniforms.uNoise, currentProps.noiseScale ?? 3);
        gl.uniform1f(uniforms.uWobble, currentProps.wobble ?? 0);
        gl.uniform1f(uniforms.uSpeed, currentProps.animationSpeed ?? 1);
        gl.uniform1f(uniforms.uColorSpeed, currentProps.colorSpeed ?? 1);
        gl.uniform1f(uniforms.uReact, currentProps.reactivity ?? 1);
        gl.uniform1f(uniforms.uVol, outputVolume);
        gl.uniform1f(uniforms.uListen, listeningWeight);
        gl.uniform1f(uniforms.uThink, thinkingWeight);
        gl.uniform1f(uniforms.uSpeak, speakingWeight);
        gl.uniform2f(uniforms.uTilt, tilt.x, tilt.y);
        gl.uniform1f(uniforms.uSq, motion.squish);
        gl.uniform1f(uniforms.uSqAng, motion.angle);
        gl.uniform1f(uniforms.uScale, Math.max(intro, 0));
        gl.uniform1f(uniforms.uInk, ink);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      frameId = requestAnimationFrame(frame);

      return () => {
        cancelAnimationFrame(frameId);
        window.removeEventListener('pointermove', onMove);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        shaders.forEach((shader) => gl.deleteShader(shader));
      };
    }, []);

    const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!interactive) return;
      const bounds = rootRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const dx = event.clientX - (bounds.left + bounds.width / 2);
      const dy = -(event.clientY - (bounds.top + bounds.height / 2));
      tap((Math.atan2(dy, dx) * 180) / Math.PI, 1);
    };

    return (
      <div
        ref={rootRef}
        className={className}
        onPointerDown={onPointerDown}
        style={{
          position: 'relative',
          width: size,
          height: size,
          cursor: interactive ? 'pointer' : undefined,
          touchAction: 'manipulation',
          ...style,
        }}
      >
        {supported ? (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: size * 1.5,
              height: size * 1.5,
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
          />
        ) : (
          <span className="assistant-orb-fallback" aria-hidden="true">
            ✦
          </span>
        )}
      </div>
    );
  },
);

export default AIBlob;
