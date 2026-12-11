"use client";

import { useEffect, useRef } from "react";

const VS_SOURCE = `#version 300 es
in vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FS_SOURCE = `#version 300 es
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uTimeSpeed;
uniform float uColorBalance;
uniform float uWarpStrength;
uniform float uWarpFrequency;
uniform float uWarpSpeed;
uniform float uWarpAmplitude;
uniform float uBlendAngle;
uniform float uBlendSoftness;
uniform float uRotationAmount;
uniform float uNoiseScale;
uniform float uGrainAmount;
uniform float uGrainScale;
uniform float uGrainAnimated;
uniform float uContrast;
uniform float uGamma;
uniform float uSaturation;
uniform vec2 uCenterOffset;
uniform float uZoom;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform float uLightMode;
uniform float uPinTopLeft;
uniform float uPinBottom;
out vec4 fragColor;

#define S(a,b,t) smoothstep(a,b,t)
mat2 Rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec2 hash(vec2 p){p=vec2(dot(p,vec2(2127.1,81.17)),dot(p,vec2(1269.5,283.37)));return fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);float n=mix(mix(dot(-1.0+2.0*hash(i+vec2(0.0,0.0)),f-vec2(0.0,0.0)),dot(-1.0+2.0*hash(i+vec2(1.0,0.0)),f-vec2(1.0,0.0)),u.x),mix(dot(-1.0+2.0*hash(i+vec2(0.0,1.0)),f-vec2(0.0,1.0)),dot(-1.0+2.0*hash(i+vec2(1.0,1.0)),f-vec2(1.0,1.0)),u.x),u.y);return 0.5+0.5*n;}

void mainImage(out vec4 o, vec2 C){
  float t = iTime * uTimeSpeed;
  vec2 uv = C / iResolution.xy;
  float ratio = iResolution.x / iResolution.y;
  vec2 tuv = uv - 0.5 + uCenterOffset;
  tuv /= max(uZoom, 0.001);

  float degree = noise(vec2(t * 0.1, tuv.x * tuv.y) * uNoiseScale);
  tuv.y *= 1.0 / ratio;
  tuv *= Rot(radians((degree - 0.5) * uRotationAmount + 180.0));
  tuv.y *= ratio;

  float frequency = uWarpFrequency;
  float ws = max(uWarpStrength, 0.001);
  float amplitude = uWarpAmplitude / ws;
  float warpTime = t * uWarpSpeed;
  tuv.x += sin(tuv.y * frequency + warpTime) / amplitude;
  tuv.y += sin(tuv.x * (frequency * 1.5) + warpTime) / (amplitude * 0.5);

  vec3 colLav = uColor1;
  vec3 colOrg = uColor2;
  vec3 colDark = uColor3;
  float b = uColorBalance;
  float s = max(uBlendSoftness, 0.0);
  mat2 blendRot = Rot(radians(uBlendAngle));
  float blendX = (tuv * blendRot).x;
  float edge0 = -0.3 - b - s;
  float edge1 = 0.2 - b + s;
  float v0 = 0.5 - b + s;
  float v1 = -0.3 - b - s;
  vec3 layer1 = mix(colDark, colOrg, S(edge0, edge1, blendX));
  vec3 layer2 = mix(colOrg, colLav, S(edge0, edge1, blendX));
  vec3 col = mix(layer1, layer2, 1.0 - S(v1, v0, tuv.y));

  vec2 grainUv = uv * max(uGrainScale, 0.001);
  if (uGrainAnimated > 0.5) { grainUv += vec2(iTime * 0.05); }
  float grain = fract(sin(dot(grainUv, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * uGrainAmount;

  col = (col - 0.5) * uContrast + 0.5;
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(luma), col, uSaturation);
  col = pow(max(col, 0.0), vec3(1.0 / max(uGamma, 0.001)));
  col = clamp(col, 0.0, 1.0);

  if (uPinTopLeft > 0.001 || uPinBottom > 0.001) {
    vec2 suv = C / iResolution.xy;
    float tl = exp(-pow(suv.x * 2.1, 2.0) - pow((1.0 - suv.y) * 1.9, 2.0));
    float bot = smoothstep(0.4, 0.97, 1.0 - suv.y);
    col = mix(col, uColor1, clamp(tl * uPinTopLeft, 0.0, 1.0));
    col = mix(col, uColor2, clamp(bot * uPinBottom * (1.0 - tl * 0.9), 0.0, 1.0));
  }

  if (uLightMode > 0.5) {
    float energy = max(max(col.r, col.g), col.b);
    vec3 hue = col / max(energy, 0.001);
    float chroma = length(col - vec3(dot(col, vec3(0.333333))));
    float coverage = clamp(0.12 + chroma * 1.15 + energy * 0.18, 0.0, 0.88);
    col = mix(uColor1, clamp(hue * 0.58 + col * 0.18, 0.0, 1.0), coverage);
  }

  o = vec4(col, 1.0);
}

void main() {
  vec4 o = vec4(0.0);
  mainImage(o, gl_FragCoord.xy);
  fragColor = o;
}
`;

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export default function HeroGrainient() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    // The exact CSS mesh remains visible without running animation.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let gl;
    try {
      gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      gl = null;
    }

    if (!gl) {
      console.warn("WebGL2 not supported, relying on CSS mesh fallback");
      return;
    }

    // Compile Shader
    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, VS_SOURCE);
    const fs = compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn(gl.getProgramInfoLog(program));
      return;
    }

    gl.useProgram(program);

    // Fullscreen Triangle
    const vertPos = new Float32Array([-1, -1, 3, -1, -1, 3]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, vertPos, gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Uniform locations
    const uRes = gl.getUniformLocation(program, "iResolution");
    const uTime = gl.getUniformLocation(program, "iTime");
    const uTimeSpeed = gl.getUniformLocation(program, "uTimeSpeed");
    const uColorBalance = gl.getUniformLocation(program, "uColorBalance");
    const uWarpStrength = gl.getUniformLocation(program, "uWarpStrength");
    const uWarpFrequency = gl.getUniformLocation(program, "uWarpFrequency");
    const uWarpSpeed = gl.getUniformLocation(program, "uWarpSpeed");
    const uWarpAmplitude = gl.getUniformLocation(program, "uWarpAmplitude");
    const uBlendAngle = gl.getUniformLocation(program, "uBlendAngle");
    const uBlendSoftness = gl.getUniformLocation(program, "uBlendSoftness");
    const uRotationAmount = gl.getUniformLocation(program, "uRotationAmount");
    const uNoiseScale = gl.getUniformLocation(program, "uNoiseScale");
    const uGrainAmount = gl.getUniformLocation(program, "uGrainAmount");
    const uGrainScale = gl.getUniformLocation(program, "uGrainScale");
    const uGrainAnimated = gl.getUniformLocation(program, "uGrainAnimated");
    const uContrast = gl.getUniformLocation(program, "uContrast");
    const uGamma = gl.getUniformLocation(program, "uGamma");
    const uSaturation = gl.getUniformLocation(program, "uSaturation");
    const uCenterOffset = gl.getUniformLocation(program, "uCenterOffset");
    const uZoom = gl.getUniformLocation(program, "uZoom");
    const uColor1 = gl.getUniformLocation(program, "uColor1");
    const uColor2 = gl.getUniformLocation(program, "uColor2");
    const uColor3 = gl.getUniformLocation(program, "uColor3");
    const uLightMode = gl.getUniformLocation(program, "uLightMode");
    const uPinTopLeft = gl.getUniformLocation(program, "uPinTopLeft");
    const uPinBottom = gl.getUniformLocation(program, "uPinBottom");

    // Base Nirvana Parameters
    gl.uniform1f(uTimeSpeed, 0.22);
    gl.uniform1f(uColorBalance, 0.0);
    gl.uniform1f(uWarpStrength, 1.0);
    gl.uniform1f(uWarpFrequency, 5.0);
    gl.uniform1f(uWarpSpeed, 2.0);
    gl.uniform1f(uWarpAmplitude, 50.0);
    gl.uniform1f(uBlendAngle, 0.0);
    gl.uniform1f(uBlendSoftness, 0.05);
    gl.uniform1f(uRotationAmount, 500.0);
    gl.uniform1f(uNoiseScale, 2.0);
    gl.uniform1f(uGrainAmount, 0.12);
    gl.uniform1f(uGrainScale, 2.0);
    gl.uniform1f(uGrainAnimated, 0.0);
    gl.uniform1f(uContrast, 1.5);
    gl.uniform1f(uGamma, 1.0);
    gl.uniform1f(uSaturation, 1.05);
    gl.uniform2f(uCenterOffset, 0.0, 0.0);
    gl.uniform1f(uZoom, 0.9);
    gl.uniform1f(uLightMode, 0.0);
    gl.uniform1f(uPinTopLeft, 1.0);
    gl.uniform1f(uPinBottom, 0.88);

    // Keep the signature black-to-orange hero in both site themes.
    gl.uniform3fv(uColor1, hexToRgb("#0c0d12"));
    gl.uniform3fv(uColor2, hexToRgb("#FF5500"));
    gl.uniform3fv(uColor3, hexToRgb("#661e00"));

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    let animId = 0;
    let isVisible = true;
    let isDocVisible = !document.hidden;
    const startTime = performance.now();

    const render = (time) => {
      const elapsed = (time - startTime) * 0.001;
      gl.uniform1f(uTime, elapsed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      animId = requestAnimationFrame(render);
    };

    const start = () => {
      if (isVisible && isDocVisible && animId === 0) {
        animId = requestAnimationFrame(render);
      }
    };

    const stop = () => {
      if (animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) start(); else stop();
      },
      { threshold: 0 }
    );
    io.observe(container);

    const onVisChange = () => {
      isDocVisible = !document.hidden;
      if (isDocVisible) start(); else stop();
    };
    document.addEventListener("visibilitychange", onVisChange);

    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* 1. Underlying CSS Radial Mesh with Drift (exact Nirvana formula) */}
      <div className="absolute inset-0 hero-silk-mesh" />

      {/* 2. WebGL Canvas Shader Layer with dynamic theme support */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* 3. Nirvana Tactile Silk Grain Overlay */}
      <div className="absolute inset-0 hero-silk-grain pointer-events-none" />
    </div>
  );
}
