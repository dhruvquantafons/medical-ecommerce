"use client";

import { useEffect, useRef } from "react";
import { getTheme, onThemeChange } from "@/lib/theme";

/*
  A living "film" drawn in WebGL: separate cells that fuse into one as the chapter scrolls. That is what
  a syncytium is, one cell formed from many, each nucleus still visible. It is decoration, not footage or
  a scientific illustration, and is replaced by a real clip when a chapter is given one (see Film.tsx).
  No library. Runs only while on screen; one still frame under reduced motion; without WebGL the CSS
  gradient behind it stays.
*/
export interface CellScene {
  /** Centre of the cluster, from -1 to 1 across and up the frame. */
  x: number;
  y: number;
  scale: number;
  seed: number;
  /** Accent mixed into the stone, as RGB 0 to 1. */
  tint: [number, number, number];
}

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAG = `
precision highp float;
uniform vec2 uRes,uAt;uniform float uT,uP,uDark,uSeed,uScale;uniform vec3 uTint;
const int N=9;
float hash(float n){return fract(sin(n*91.345+uSeed)*47453.5453);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 cell(int i){
  float f=float(i),a=f*2.39996+uSeed;
  float spread=mix(.56,.3,uP);
  float d=sqrt((f+.35)/float(N))*spread;
  vec2 c=d*vec2(cos(a)*1.12,sin(a)*.95);
  c+=.028*vec2(sin(uT*.31+f*1.7),cos(uT*.26+f*2.3));
  return vec3(c,mix(.085,.165,hash(f)));
}
float body(vec2 q){
  float d=9.,k=mix(.1,.3,uP);
  for(int i=0;i<N;i++){vec3 c=cell(i);d=smin(d,length(q-c.xy)-c.z,k);}
  return d;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;
  vec2 at=uAt*vec2(.5*uRes.x/uRes.y,.5);
  vec2 q=(uv-at)/uScale;
  vec3 page=mix(vec3(0.973,0.976,0.969),vec3(0.047,0.047,0.039),uDark);
  vec3 stone=mix(vec3(.800,.806,.782),vec3(.265,.272,.248),uDark);
  vec3 tint=mix(uTint,mix(stone,uTint*vec3(.40,.41,.38),.5),uDark);
  vec3 col=page;
  // Out-of-focus cells far behind.
  for(int i=0;i<4;i++){
    float f=float(i)+20.;
    vec2 c=vec2(hash(f)*2.2-1.1,hash(f+7.)*1.3-.65)+.05*vec2(sin(uT*.12+f),cos(uT*.1+f*2.));
    float r=mix(.16,.4,hash(f+3.));
    float m=smoothstep(r,r*.35,length(uv-c));
    col=mix(col,mix(stone,tint,hash(f+5.)),m*mix(.3,.34,uDark));
  }
  float d=body(q),e=.004;
  float px=1.5/(uRes.y*uScale);
  float inside=smoothstep(px,-px,d);
  // Soft contact shadow / glow outside the membrane.
  col=mix(col,mix(stone*.86,stone*1.2,uDark),smoothstep(.2,0.,d)*(1.-inside)*mix(.34,.4,uDark));
  if(d<px){
    vec2 g=vec2(body(q+vec2(e,0.))-d,body(q+vec2(0.,e))-d)/e;
    float h=clamp(-d/.17,0.,1.);
    float slope=pow(1.-h,1.6);
    vec3 n=normalize(vec3(g*slope,sqrt(max(1.-slope*slope,.02))));
    float rim=pow(1.-n.z,1.5);
    float lit=dot(n,normalize(vec3(-.45,.65,.6)));
    float wash=smoothstep(-.35,.4,q.x*.8+q.y*.7+.12*sin(uT*.17));
    vec3 base=mix(mix(stone,page,mix(.42,.25,uDark)),mix(tint,page,mix(.35,.2,uDark)),wash);
    vec3 c=base*mix(mix(.93,1.04,lit),mix(.65,1.35,lit),uDark);
    c=mix(c,mix(vec3(.500,.510,.470),vec3(.720,.730,.690),uDark),rim*mix(.62,.7,uDark));
    // Nuclei: they stay separate while the cells around them join.
    float dn=9.;
    for(int i=0;i<N;i++){vec3 k=cell(i);float f=float(i);
      vec2 o=.2*k.z*vec2(sin(uT*.2+f*3.),cos(uT*.23+f));
      dn=min(dn,length(q-k.xy-o)-k.z*.4);}
    float nuc=smoothstep(.02,-.035,dn);
    c=mix(c,mix(mix(vec3(.600,.612,.565),tint,.35),mix(vec3(.560,.572,.530),uTint,.35),uDark),nuc*mix(.62,.55,uDark));
    float spec=pow(max(dot(n,normalize(vec3(-.4,.7,.75))),0.),42.);
    c+=spec*mix(.5,.35,uDark);
    col=mix(col,c,inside*mix(.94,.9,uDark));
  }
  // A little grain keeps the soft gradients from banding.
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.012;
  gl_FragColor=vec4(col,1.);
}`;

export function CellFilm({ scene }: { scene: CellScene }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const u: Record<string, WebGLUniformLocation | null> = {};
    let ready = false;
    const setup = () => {
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      ready = !!gl.getProgramParameter(prog, gl.LINK_STATUS);
      if (!ready) return;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["uRes", "uAt", "uT", "uP", "uDark", "uSeed", "uScale", "uTint"]) u[n] = gl.getUniformLocation(prog, n);
    };
    setup();
    if (!ready) return;

    const track = canvas.closest<HTMLElement>(".chapter");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = false;
    let lastDraw = 0;
    const started = performance.now();

    const draw = (now: number) => {
      if (!ready) return;
      lastDraw = now;
      const p = calm.matches ? 0.5 : Number(track?.style.getPropertyValue("--p") || 0);
      const phone = canvas.width < canvas.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform2f(u.uAt, phone ? scene.x * 0.25 : scene.x, phone ? scene.y - 0.18 : scene.y);
      gl.uniform1f(u.uScale, phone ? scene.scale * 0.62 : scene.scale);
      gl.uniform1f(u.uT, calm.matches ? 4 : (now - started) / 1000);
      gl.uniform1f(u.uP, p);
      gl.uniform1f(u.uDark, getTheme() === "dark" ? 1 : 0);
      gl.uniform1f(u.uSeed, scene.seed);
      gl.uniform3f(u.uTint, ...scene.tint);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.on = "";
    };
    const loop = (now: number) => {
      // 30 frames a second is plenty for motion this slow.
      if (now - lastDraw > 31) draw(now);
      raf = requestAnimationFrame(loop);
    };
    const play = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      const run = visible && !document.hidden;
      canvas.dataset.playing = String(run && !calm.matches);
      if (!run) return;
      if (calm.matches) draw(performance.now());
      else raf = requestAnimationFrame(loop);
    };
    const resize = () => {
      // Shapes are soft, so about 1.4 megapixels at most looks sharp and stays cheap.
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const k = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_400_000 / (w * h)));
      canvas.width = Math.round(w * k);
      canvas.height = Math.round(h * k);
      if (visible) draw(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(
      (es) => {
        visible = es[es.length - 1].isIntersecting;
        play();
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);
    // Drawn straight away so the theme circle opens onto the new colours.
    const offTheme = onThemeChange(() => draw(performance.now()));
    const lost = (e: Event) => {
      e.preventDefault();
      ready = false;
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", setup);
    document.addEventListener("visibilitychange", play);
    calm.addEventListener("change", play);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      offTheme();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", setup);
      document.removeEventListener("visibilitychange", play);
      calm.removeEventListener("change", play);
    };
  }, [scene]);

  return <canvas ref={ref} className="film" />;
}
