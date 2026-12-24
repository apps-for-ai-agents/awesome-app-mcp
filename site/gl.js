(() => {
  const D = document, W = window;
  const els = [...D.querySelectorAll('[data-scene]')];
  if (!els.length) return;
  const CAP = !!W.AAM_CAPTURE;
  const glc = D.createElement('canvas');
  glc.width = glc.height = 2;
  const gl = glc.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: CAP });
  if (!gl) return;
  const SMALL = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const DPR = CAP ? 1 : Math.min(W.devicePixelRatio || 1, SMALL ? 1.5 : 2);

  const PI = Math.PI, TAU = PI * 2, POSE = 4.5;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const persp = (fov, asp, n, f) => {
    const t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]);
  };
  const look = (e, c, u) => {
    const z = nrm(sub(e, c)), x = nrm(cross(u, z)), y = cross(z, x);
    return { m: new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]), x, y, z };
  };
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k];
      o[i * 4 + j] = s;
    }
    return o;
  };
  const trs = (tx, ty, tz, ry = 0, s = 1, rx = 0) => {
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    return new Float32Array([cy * s, 0, -sy * s, 0, sy * sx * s, cx * s, cy * sx * s, 0, sy * cx * s, -sx * s, cy * cx * s, 0, tx, ty, tz, 1]);
  };
  const ID = trs(0, 0, 0);

  const sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s);
    gl.compileShader(o);
    return o;
  };
  const PROGS = [];
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aP');
    gl.bindAttribLocation(p, 1, 'aN');
    gl.bindAttribLocation(p, 2, 'aOff');
    gl.bindAttribLocation(p, 3, 'aScl');
    gl.bindAttribLocation(p, 4, 'aCol');
    gl.bindAttribLocation(p, 5, 'aRot');
    gl.linkProgram(p);
    const o = { p, u: null };
    PROGS.push(o);
    return o;
  };
  const PCX = gl.getExtension('KHR_parallel_shader_compile');
  const linked = () => {
    for (const o of PROGS) {
      if (o.u) continue;
      if (PCX && !CAP && !gl.getProgramParameter(o.p, PCX.COMPLETION_STATUS_KHR)) return false;
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(o.p));
      const u = {};
      const n = gl.getProgramParameter(o.p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(o.p, i); u[a.name] = gl.getUniformLocation(o.p, a.name); }
      o.u = u;
    }
    return true;
  };

  const VS = `
layout(location=0) in vec3 aP;
layout(location=1) in vec3 aN;
layout(location=2) in vec3 aOff;
layout(location=3) in vec3 aScl;
layout(location=4) in vec4 aCol;
layout(location=5) in float aRot;
uniform mat4 uVP, uM;
out vec3 vW, vN;
out vec4 vC;
void main(){
  float c=cos(aRot), s=sin(aRot);
  vec3 p=aP*aScl;
  p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+aOff;
  vec3 n=aN/max(aScl,vec3(1e-4));
  n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  vec4 w=uM*vec4(p,1.);
  vW=w.xyz; vN=mat3(uM)*n; vC=aCol;
  gl_Position=uVP*w;
}`;
  const SOLID = prog(VS, `
in vec3 vW, vN;
in vec4 vC;
uniform vec3 uEye, uL;
uniform float uClip;
uniform vec2 uLim;
out vec4 o;
void main(){
  if(vW.y>uClip||vW.y<uLim.x||vW.y>uLim.y) discard;
  vec3 N=normalize(vN), V=normalize(uEye-vW);
  float d=max(dot(N,uL),0.);
  vec3 amb=mix(vec3(.045,.05,.07),vec3(.26,.31,.40),N.y*.5+.5);
  vec3 base=vC.rgb;
  vec3 col=base*(amb*.85+d*vec3(1.,.97,.93)*.9);
  vec3 H=normalize(uL+V);
  col+=pow(max(dot(N,H),0.),40.)*.18*d;
  float fr=pow(1.-max(dot(N,V),0.),3.);
  col+=vec3(.37,.86,1.)*fr*.28;
  col+=base*vC.a;
  float band=smoothstep(.07,0.,uClip-vW.y);
  col=mix(col,vec3(.55,.93,1.),band*.85);
  col=col/(1.+col*.18);
  o=vec4(col,1.);
}`);
  const EDGE = prog(VS, `
in vec3 vW, vN;
in vec4 vC;
uniform float uClip, uGhost;
uniform vec2 uLim;
uniform vec4 uEdge;
out vec4 o;
void main(){
  if(vW.y<uLim.x||vW.y>uLim.y) discard;
  float a=uEdge.a*(vW.y>uClip?uGhost:1.);
  o=vec4(uEdge.rgb*a,a);
}`);
  const FLOOR = prog(`
layout(location=0) in vec3 aP;
uniform mat4 uVP;
uniform float uR;
out vec3 vW;
void main(){ vW=vec3(aP.x*uR,0.,aP.z*uR); gl_Position=uVP*vec4(vW,1.); }`, `
in vec3 vW;
uniform float uR, uCell, uA;
uniform vec3 uSh;
out vec4 o;
float grid(vec2 p, float k){ vec2 g=p/k; vec2 w=fwidth(g); vec2 d=abs(fract(g-.5)-.5)/w; return 1.-min(min(d.x,d.y),1.); }
void main(){
  vec2 p=vW.xz;
  float f=1.-smoothstep(uR*.18,uR*.98,length(p));
  float g=grid(p,uCell)*.075+grid(p,uCell*4.)*.11;
  float ax=1.-min(abs(p.y)/fwidth(p.y)/1.2,1.);
  float az=1.-min(abs(p.x)/fwidth(p.x)/1.2,1.);
  vec3 c=vec3(.62,.74,.9)*g;
  float a=g;
  c=mix(c,vec3(.95,.38,.42)*.5,ax); a=mix(a,.5,ax);
  c=mix(c,vec3(.52,.86,.42)*.5,az); a=mix(a,.5,az);
  a*=f*uA; c*=f*uA;
  float s=exp(-dot(p-uSh.xy,p-uSh.xy)/(uSh.z*uSh.z))*.55*uA;
  o=vec4(c,a+s*(1.-a));
}`);

  class Geo {
    constructor() { this.p = []; this.n = []; this.i = []; this.e = []; }
    v(p, n) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); return this.p.length / 3 - 1; }
    tri(a, b, c) { this.i.push(a, b, c); }
    quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
    line(a, b) { this.e.push(a, b); }
    seg(p, q) { const a = this.v(p, [0, 1, 0]), b = this.v(q, [0, 1, 0]); this.e.push(a, b); }
    path(pts, closed) { for (let k = 0; k < pts.length - (closed ? 0 : 1); k++) this.seg(pts[k], pts[(k + 1) % pts.length]); }
  }

  const box = (g, x0, y0, z0, x1, y1, z1, edges = true) => {
    const F = [
      [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]],
      [[-1, 0, 0], [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]]],
      [[0, 1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]],
      [[0, -1, 0], [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]]],
      [[0, 0, 1], [[x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]]],
      [[0, 0, -1], [[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]]],
    ];
    for (const [n, q] of F) { const a = q.map(p => g.v(p, n)); g.quad(a[0], a[1], a[2], a[3]); }
    if (!edges) return;
    const c = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]].map(p => g.v(p, [0, 1, 0]));
    [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([a, b]) => g.line(c[a], c[b]));
  };
  const area = P => { let s = 0; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
  const earcut = P => {
    const ccw = area(P) > 0, idx = P.map((_, k) => k), out = [];
    const cr = (a, b, c) => (P[b][0] - P[a][0]) * (P[c][1] - P[b][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[b][0]);
    const inside = (p, a, b, c) => {
      const s1 = (P[b][0] - P[a][0]) * (p[1] - P[a][1]) - (P[b][1] - P[a][1]) * (p[0] - P[a][0]);
      const s2 = (P[c][0] - P[b][0]) * (p[1] - P[b][1]) - (P[c][1] - P[b][1]) * (p[0] - P[b][0]);
      const s3 = (P[a][0] - P[c][0]) * (p[1] - P[c][1]) - (P[a][1] - P[c][1]) * (p[0] - P[c][0]);
      return ccw ? s1 > 0 && s2 > 0 && s3 > 0 : s1 < 0 && s2 < 0 && s3 < 0;
    };
    let guard = 0;
    while (idx.length > 3 && guard++ < 4000) {
      let cut = false;
      for (let k = 0; k < idx.length; k++) {
        const a = idx[(k + idx.length - 1) % idx.length], b = idx[k], c = idx[(k + 1) % idx.length];
        const v = cr(a, b, c);
        if (ccw ? v <= 0 : v >= 0) continue;
        if (idx.some(j => j !== a && j !== b && j !== c && inside(P[j], a, b, c))) continue;
        out.push([a, b, c]); idx.splice(k, 1); cut = true; break;
      }
      if (!cut) break;
    }
    if (idx.length === 3) out.push(idx);
    return out;
  };
  const prism = (g, P, y0, y1, o = {}) => {
    const s = area(P) > 0 ? 1 : -1, n = P.length, X = o.x || 0, Z = o.z || 0;
    for (let k = 0; k < n; k++) {
      const a = P[k], b = P[(k + 1) % n];
      let N;
      if (o.smooth) N = nrm([a[0] - (o.cx || 0), 0, a[1] - (o.cz || 0)]);
      else N = nrm([(b[1] - a[1]) * s, 0, -(b[0] - a[0]) * s]);
      const Nb = o.smooth ? nrm([b[0] - (o.cx || 0), 0, b[1] - (o.cz || 0)]) : N;
      const q = [g.v([X + a[0], y0, Z + a[1]], N), g.v([X + b[0], y0, Z + b[1]], Nb), g.v([X + b[0], y1, Z + b[1]], Nb), g.v([X + a[0], y1, Z + a[1]], N)];
      g.quad(q[0], q[1], q[2], q[3]);
    }
    for (const [y, ny] of [[y1, 1], [y0, -1]]) {
      const base = P.map(p => g.v([X + p[0], y, Z + p[1]], [0, ny, 0]));
      for (const t of earcut(P)) g.tri(base[t[0]], base[t[1]], base[t[2]]);
    }
    if (o.edges === false) return;
    const ring = y => P.map(p => [X + p[0], y, Z + p[1]]);
    g.path(ring(y1), true);
    if (o.bottom !== false) g.path(ring(y0), true);
    if (o.verts) for (let k = 0; k < n; k += o.verts) g.seg([X + P[k][0], y0, Z + P[k][1]], [X + P[k][0], y1, Z + P[k][1]]);
  };
  const turn = (g, from, fp, fn = fp) => {
    for (let k = from; k < g.p.length / 3; k++) {
      const a = fp([g.p[k * 3], g.p[k * 3 + 1], g.p[k * 3 + 2]]), b = fn([g.n[k * 3], g.n[k * 3 + 1], g.n[k * 3 + 2]]);
      g.p.splice(k * 3, 3, ...a); g.n.splice(k * 3, 3, ...b);
    }
  };
  const circle = (r, n, cx = 0, cz = 0) => Array.from({ length: n }, (_, k) => [cx + r * Math.cos(k / n * TAU), cz + r * Math.sin(k / n * TAU)]);
  const rrect = (w, d, r, seg = 5) => {
    const P = [], hw = w / 2 - r, hd = d / 2 - r;
    [[hw, hd, 0], [-hw, hd, 1], [-hw, -hd, 2], [hw, -hd, 3]].forEach(([cx, cz, q]) => {
      for (let k = 0; k <= seg; k++) { const a = (q + k / seg) * PI / 2; P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
    });
    return P;
  };
  const cyl = (g, cx, cz, r, y0, y1, n = 20, edges = true) => prism(g, circle(r, n, cx, cz), y0, y1, { smooth: true, cx, cz, edges, verts: 0 });
  const sphere = (g, c, r, nu = 18, nv = 12, wire = 0) => {
    const id = [];
    for (let j = 0; j <= nv; j++) {
      const row = [];
      for (let i = 0; i <= nu; i++) {
        const th = i / nu * TAU, ph = j / nv * PI;
        const n = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)];
        row.push(g.v(add(c, scl(n, r)), n));
      }
      id.push(row);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      g.quad(id[j][i], id[j][i + 1], id[j + 1][i + 1], id[j + 1][i]);
      if (wire && j % wire === 0) g.line(id[j][i], id[j][i + 1]);
      if (wire && i % wire === 0) g.line(id[j][i], id[j + 1][i]);
    }
  };

  const meshes = new Map();
  const upload = g => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.p), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const nb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, nb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.n), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.STATIC_DRAW);
    const eb = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.e), gl.STATIC_DRAW);
    const inst = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, inst);
    const S = 11 * 4;
    [[2, 3, 0], [3, 3, 12], [4, 4, 24], [5, 1, 40]].forEach(([l, n, o]) => {
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, n, gl.FLOAT, false, S, o);
      gl.vertexAttribDivisor(l, 1);
    });
    gl.bindVertexArray(null);
    return { vao, ib, eb, inst, ni: g.i.length, ne: g.e.length, cap: 0 };
  };
  const I = (x, y, z, sx, sy, sz, c, e = 0, r = 0) => [x, y, z, sx, sy, sz, c[0], c[1], c[2], e, r];
  const part = (g, inst, o = {}) => ({ m: upload(g), data: new Float32Array(inst.flat()), n: inst.length, edge: o.edge, solid: o.solid !== false, lim: o.lim, M: o.M || ID, dirty: true });
  const ONE = c => [I(0, 0, 0, 1, 1, 1, c)];

  const C = {
    clay: [.6, .64, .71], clay2: [.42, .47, .56], dark: [.16, .19, .25], ink: [.09, .11, .15],
    cyan: [.3, .82, .96], amber: [1, .7, .26], violet: [.58, .45, .98], coral: [1, .44, .42], green: [.38, .78, .48],
    paper: [.84, .87, .91], teal: [.1, .32, .33], brown: [.45, .33, .24], leaf: [.33, .62, .34], blue: [.36, .55, 1],
  };
  const E1 = [.37, .9, 1, .5], E2 = [.37, .9, 1, .28], E3 = [.9, .95, 1, .22];

  const SC = {
    model() {
      const g = new Geo(), p = 2, q = 3, U = 240, V = 16, R = .5, tube = .17, lift = 1.05;
      const knot = u => { const qu = q / p * u, cs = Math.cos(qu); return [R * (2 + cs) * .5 * Math.cos(u), lift + R * (2 + cs) * Math.sin(u) * .5, R * Math.sin(qu) * .5]; };
      const ring = [];
      for (let i = 0; i <= U; i++) {
        const u = i / U * p * TAU, P1 = knot(u), P2 = knot(u + .01);
        const T = sub(P2, P1);
        let N = add(P2, P1);
        N[1] -= 2 * lift;
        const B = nrm(cross(T, N));
        N = nrm(cross(B, T));
        const row = [];
        for (let j = 0; j <= V; j++) {
          const v = j / V * TAU, cx = -tube * Math.cos(v), cy = tube * Math.sin(v);
          const off = add(scl(N, cx), scl(B, cy));
          row.push(g.v(add(P1, off), nrm(off)));
        }
        ring.push(row);
      }
      for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
        g.quad(ring[i][j], ring[i + 1][j], ring[i + 1][j + 1], ring[i][j + 1]);
        if (i % 3 === 0) g.line(ring[i][j], ring[i][j + 1]);
        if (j % 2 === 0) g.line(ring[i][j], ring[i + 1][j]);
      }
      const cam = new Geo(), e = [1.55, .55, .9], f = [.95, .25, .35];
      const fr = [[f[0], f[1] + .18, f[2] + .24], [f[0], f[1] + .18, f[2] - .24], [f[0], f[1] - .18, f[2] - .24], [f[0], f[1] - .18, f[2] + .24]];
      fr.forEach(c => cam.seg(e, c));
      cam.path(fr, true);
      cam.path([[f[0], f[1] + .24, f[2] - .1], [f[0], f[1] + .34, f[2]], [f[0], f[1] + .24, f[2] + .1]], true);
      const lamp = new Geo();
      sphere(lamp, [-1.35, 1.75, -.55], .07, 12, 8);
      const rays = new Geo();
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; rays.seg([-1.35 + Math.cos(a) * .13, 1.75 + Math.sin(a) * .13, -.55], [-1.35 + Math.cos(a) * .22, 1.75 + Math.sin(a) * .22, -.55]); }
      return {
        r: 1.55, ty: 1.02, el: .2, spin: .16, y0: .1, y1: 2.05, cell: .25,
        parts: [part(g, ONE(C.clay), { edge: E2 }), part(cam, ONE(C.clay), { edge: [1, .75, .35, .7], solid: false }),
          part(lamp, ONE(C.amber, ), {}), part(rays, ONE(C.amber), { edge: [1, .78, .4, .55], solid: false })],
        upd(t, S) { S.parts[2].data[9] = .8 + .3 * Math.sin(t * 2.4); S.parts[2].dirty = true; },
      };
    },
    design() {
      const parts = [], ys = [.18, .5, .82, 1.14], cols = [C.ink, C.dark, C.clay2, C.paper];
      const frames = ys.map((y, k) => {
        const g = new Geo();
        prism(g, rrect(2.5, 1.7, .12), 0, .05, { edges: true, bottom: false });
        return part(g, ONE(cols[k]), { edge: k === 3 ? [.37, .9, 1, .55] : E3 });
      });
      const ui = new Geo(), y = .05;
      box(ui, -1.1, y, -.72, 1.1, y + .06, -.54);
      box(ui, -1.1, y, -.42, .05, y + .03, .55, false);
      box(ui, .2, y, -.42, 1.1, y + .02, -.34, false);
      box(ui, .2, y, -.24, .95, y + .02, -.16, false);
      box(ui, .2, y, -.06, 1.05, y + .02, .02, false);
      box(ui, .2, y, .3, .8, y + .09, .52);
      const img = new Geo();
      box(img, -1.1, y + .03, -.42, .05, y + .04, .55, false);
      const pen = new Geo(), bz = (a, b, c, d, t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], 0, u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; };
      const A = [-1, .3], B = [-.6, -.65], Cc = [.1, .55], Dd = [.55, -.3];
      const pts = Array.from({ length: 41 }, (_, k) => { const p = bz(A, B, Cc, Dd, k / 40); return [p[0], .08, p[2]]; });
      pen.path(pts, false);
      pen.seg([A[0], .08, A[1]], [B[0], .08, B[1]]);
      pen.seg([Cc[0], .08, Cc[1]], [Dd[0], .08, Dd[1]]);
      const knobs = new Geo();
      [A, B, Cc, Dd].forEach((p, k) => box(knobs, p[0] - .035, .06, p[1] - .035, p[0] + .035, .11, p[1] + .035, false));
      frames.forEach(f => parts.push(f));
      const uiP = part(ui, ONE(C.clay2), { edge: [.2, .25, .32, .35] }), imgP = part(img, ONE(C.violet, .35)), btn = new Geo();
      box(btn, .2, y + .09, .3, .8, y + .1, .52, false);
      const btnP = part(btn, ONE(C.cyan, .55));
      const penP = part(pen, ONE(C.amber), { edge: [1, .75, .3, .95], solid: false }), knP = part(knobs, ONE(C.amber, .5));
      parts.push(uiP, imgP, btnP, penP, knP);
      return {
        r: 1.6, ty: .75, el: .5, spin: .14, y0: 0, y1: 1.32, cell: .25, parts,
        upd(t, S) {
          const gap = 1 + .22 * Math.sin(t * .9);
          ys.forEach((y0, k) => { S.parts[k].M = trs(0, y0 * gap - (gap - 1) * .1, 0, .04 * Math.sin(t * .7 + k)); });
          const top = S.parts[3].M;
          for (let k = 4; k < S.parts.length; k++) S.parts[k].M = top;
          S.parts[6].data[9] = .45 + .25 * Math.sin(t * 2.2);
          S.parts[6].dirty = true;
        },
      };
    },
    games() {
      const lv = new Geo(), plats = [[-1.05, .35, -.35, .7], [-.15, .7, -.55, .55], [.75, .45, -.1, .6], [.35, 1.0, .6, .5], [-.7, .75, .55, .5]];
      plats.forEach(([x, y, z, w]) => box(lv, x - w / 2, y - .14, z - .26, x + w / 2, y, z + .26));
      const grass = new Geo();
      plats.forEach(([x, y, z, w]) => box(grass, x - w / 2 - .015, y, z - .275, x + w / 2 + .015, y + .045, z + .275, false));
      const posts = new Geo();
      plats.forEach(([x, y, z]) => box(posts, x - .05, 0, z - .05, x + .05, y - .14, z + .05, false));
      const hero = new Geo();
      sphere(hero, [0, .17, 0], .17, 18, 12);
      const eye = new Geo();
      box(eye, .1, .2, -.09, .16, .27, -.03, false);
      box(eye, .1, .2, .03, .16, .27, .09, false);
      const coin = new Geo();
      prism(coin, circle(.08, 16), -.018, .018, { smooth: true, edges: false });
      turn(coin, 0, ([x, y, z]) => [x, z, -y]);
      const flag = new Geo();
      box(flag, -.012, 0, -.012, .012, .5, .012, false);
      const f0 = flag.p.length / 3;
      prism(flag, [[0, 0], [.26, .1], [0, .2]], -.01, .01, { edges: false });
      turn(flag, f0, ([x, y, z]) => [x, .5 - z, y], ([x, y, z]) => [x, -z, y]);
      const fl = part(flag, ONE(C.coral, .35), { M: trs(.45, 1.0, .6, 0) });
      const coinsI = plats.map(([x, y, z]) => I(x, y + .45, z, 1, 1, 1, C.amber, .55));
      const S = {
        r: 1.8, ty: .85, el: .36, spin: .14, y0: 0, y1: 1.6, cell: .25,
        parts: [part(posts, ONE(C.ink)), part(lv, ONE(C.clay2), { edge: E2 }), part(grass, ONE(C.green, .08), { edge: [.6, 1, .65, .25] }),
          part(hero, ONE(C.cyan, .18), { edge: null }), part(eye, ONE(C.ink)), part(coin, coinsI), fl],
        upd(t, S) {
          const hop = 1.15, k = Math.floor(t / hop), f = t / hop - k;
          const a = plats[k % plats.length], b = plats[(k + 1) % plats.length];
          const x = a[0] + (b[0] - a[0]) * f, z = a[2] + (b[2] - a[2]) * f;
          const y = a[1] + (b[1] - a[1]) * f + Math.sin(f * PI) * .55;
          const dir = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
          const sq = 1 - .18 * Math.max(0, 1 - f * 6) - .12 * Math.max(0, f * 6 - 5);
          const M = mul(trs(x, y, z, dir), new Float32Array([1 / Math.sqrt(sq), 0, 0, 0, 0, sq, 0, 0, 0, 0, 1 / Math.sqrt(sq), 0, 0, 0, 0, 1]));
          S.parts[3].M = M; S.parts[4].M = M;
          const cd = S.parts[5].data;
          for (let i = 0; i < plats.length; i++) {
            cd[i * 11 + 10] = t * 2.2 + i;
            cd[i * 11 + 1] = plats[i][1] + .42 + .04 * Math.sin(t * 2 + i);
          }
          S.parts[5].dirty = true;
        },
      };
      return S;
    },
    voxel() {
      const inst = [], N = 9, s = .25, h = (x, z) => {
        const d = Math.hypot(x - 4, z - 4.2);
        return Math.max(0, Math.round(3.6 - d * .62 + .9 * Math.sin(x * 1.3) * Math.cos(z * 1.1)));
      };
      for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
        const H = h(x, z);
        for (let y = 0; y < H; y++) {
          const top = y === H - 1, c = top ? (H <= 1 ? [.86, .78, .55] : C.green) : (y < H - 2 ? [.4, .42, .48] : C.brown);
          inst.push(I((x - 4) * s, y * s, (z - 4) * s, s, s, s, c, top ? .04 : 0));
        }
      }
      const tx = 0, tz = 0, th = h(4, 4);
      for (let y = 0; y < 3; y++) inst.push(I((tx) * s, (th + y) * s, tz * s, s, s, s, [.5, .36, .24]));
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let y = 0; y < 2; y++) if (y === 0 || (a === 0 || b === 0)) inst.push(I((tx + a) * s, (th + 3 + y) * s, (tz + b) * s, s, s, s, [.3, .58, .32], .03));
      inst.push(I(0, (th + 5) * s, 0, s, s, s, [.3, .58, .32], .03));
      const water = new Geo();
      prism(water, circle(1.3, 48), 0, .08, { smooth: true, edges: false });
      const cube = new Geo();
      box(cube, -.5, 0, -.5, .5, 1, .5);
      return { r: 1.75, ty: .95, el: .42, spin: .13, y0: 0, y1: (th + 6) * s, cell: .25, parts: [part(water, ONE([.1, .24, .36], .06), { solid: true }), part(cube, inst, { edge: [.05, .07, .09, .35] })] };
    },
    audio() {
      const NX = 22, NZ = 9, inst = [], w = .1, gap = .028;
      for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) inst.push(I((x - (NX - 1) / 2) * (w + gap), 0, (z - (NZ - 1) / 2) * .2, w, .1, .14, C.cyan));
      const base = new Geo();
      prism(base, rrect(3.15, 2.05, .1), -.06, 0, { edges: true, bottom: false });
      const cube = new Geo();
      box(cube, -.5, 0, -.5, .5, 1, .5);
      const spec = (i, t) => {
        const f = i / NX;
        let v = .25 + .55 * Math.exp(-f * 2.2) * (.6 + .4 * Math.sin(t * 5.1 + Math.sin(t * 1.3) * 2));
        v += .35 * Math.exp(-Math.pow((f - .35 - .1 * Math.sin(t * .7)) * 7, 2)) * (.5 + .5 * Math.sin(t * 3.3));
        v += .22 * Math.exp(-Math.pow((f - .7) * 9, 2)) * (.5 + .5 * Math.sin(t * 6.7 + 1));
        v *= .75 + .25 * Math.sin(t * 2.1 + f * 9);
        return Math.max(.04, v);
      };
      return {
        r: 1.7, ty: .45, el: .52, spin: .12, y0: -.06, y1: 1.3, cell: .25,
        parts: [part(base, ONE(C.ink), { edge: E3 }), part(cube, inst, { edge: [.04, .05, .07, .4] })],
        upd(t, S) {
          const d = S.parts[1].data;
          for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
            const v = spec(x, t - z * .16), k = (z * NX + x) * 11, fade = 1 - z / NZ * .65;
            d[k + 4] = v * 1.15 * fade + .02;
            const m = clamp(v * 1.2, 0, 1);
            d[k + 6] = (.3 + .7 * m * m) * fade; d[k + 7] = (.82 - .12 * m) * fade; d[k + 8] = (.96 - .7 * m * m) * fade;
            d[k + 9] = z === 0 ? .35 : .08;
          }
          S.parts[1].dirty = true;
        },
      };
    },
    video() {
      const base = new Geo();
      prism(base, rrect(3.1, 1.5, .08), 0, .08, { bottom: false });
      const clips = [], tracks = [[-.42, C.violet, [[-1.4, -.62], [-.55, .25], [.33, 1.42]]], [-.02, C.cyan, [[-1.1, -.2], [.0, .95]]], [.38, C.green, [[-1.4, -.3], [-.22, 1.42]]]];
      const cg = new Geo();
      box(cg, -.5, 0, -.5, .5, 1, .5);
      tracks.forEach(([z, c, segs]) => segs.forEach(([a, b]) => clips.push({ a, b, z, c })));
      const inst = clips.map(k => I((k.a + k.b) / 2, .08, k.z, k.b - k.a - .03, .07, .3, k.c, .1));
      const head = new Geo();
      box(head, -.012, 0, -.72, .012, .46, .72, false);
      prism(head, [[-.07, -.72], [.07, -.72], [0, -.62]].map(p => [p[0], p[1]]), .44, .5, { edges: false });
      const mon = new Geo();
      box(mon, -.95, 0, -.03, .95, 1.07, .03);
      const scr = new Geo();
      box(scr, -.88, .07, .03, .88, 1.0, .036, false);
      const stand = new Geo();
      box(stand, -.04, -.55, -.03, .04, 0, .03, false);
      const mM = trs(0, 1.0, -.95);
      return {
        r: 1.95, ty: 1.0, el: .36, spin: 0, osc: .42, y0: 0, y1: 2.1, cell: .25,
        parts: [part(base, ONE(C.ink), { edge: E3 }), part(cg, inst, { edge: [.04, .05, .07, .45] }), part(head, ONE(C.coral, .6)),
          part(stand, ONE(C.dark), { M: mM }), part(mon, ONE(C.dark), { M: mM, edge: E3 }), part(scr, ONE(C.violet, .6), { M: mM })],
        upd(t, S) {
          const x = -1.45 + ((t * .42) % 2.9);
          S.parts[2].M = trs(x, .08, 0);
          const d = S.parts[1].data;
          let on = null;
          clips.forEach((k, i) => {
            const hit = x >= k.a && x <= k.b;
            d[i * 11 + 1] = .08 + (hit ? .05 : 0);
            d[i * 11 + 9] = hit ? .75 : .1;
            if (hit && !on) on = k;
          });
          S.parts[1].dirty = true;
          const s = S.parts[5].data, c = on ? on.c : C.ink, pulse = on ? .55 + .2 * Math.sin(t * 3) : .2;
          s[6] = c[0]; s[7] = c[1]; s[8] = c[2]; s[9] = pulse;
          S.parts[5].dirty = true;
        },
      };
    },
    cad() {
      const gear = (n, rr, rt, rh) => {
        const g = new Geo(), O = [], step = TAU / n;
        for (let k = 0; k < n; k++) {
          const a = k * step;
          [[0, rr], [.22, rr], [.36, rt], [.64, rt], [.78, rr]].forEach(([f, r]) => O.push([Math.cos(a + f * step) * r, Math.sin(a + f * step) * r]));
        }
        const In = O.map(p => { const a = Math.atan2(p[1], p[0]); return [Math.cos(a) * rh, Math.sin(a) * rh]; });
        const y0 = 0, y1 = .26, m = O.length;
        for (let k = 0; k < m; k++) {
          const a = O[k], b = O[(k + 1) % m], N = nrm([b[1] - a[1], 0, -(b[0] - a[0])]);
          const s = area(O) > 0 ? 1 : -1, Nn = scl(N, s);
          const q = [g.v([a[0], y0, a[1]], Nn), g.v([b[0], y0, b[1]], Nn), g.v([b[0], y1, b[1]], Nn), g.v([a[0], y1, a[1]], Nn)];
          g.quad(q[0], q[1], q[2], q[3]);
          const c = In[k], d = In[(k + 1) % m];
          const h = [g.v([c[0], y0, c[1]], nrm([-c[0], 0, -c[1]])), g.v([d[0], y0, d[1]], nrm([-d[0], 0, -d[1]])), g.v([d[0], y1, d[1]], nrm([-d[0], 0, -d[1]])), g.v([c[0], y1, c[1]], nrm([-c[0], 0, -c[1]]))];
          g.quad(h[0], h[1], h[2], h[3]);
          for (const [y, ny] of [[y1, 1], [y0, -1]]) {
            const r = [g.v([a[0], y, a[1]], [0, ny, 0]), g.v([b[0], y, b[1]], [0, ny, 0]), g.v([d[0], y, d[1]], [0, ny, 0]), g.v([c[0], y, c[1]], [0, ny, 0])];
            g.quad(r[0], r[1], r[2], r[3]);
          }
        }
        g.path(O.map(p => [p[0], y1, p[1]]), true);
        g.path(O.map(p => [p[0], y0, p[1]]), true);
        g.path(circle(rh, 32).map(p => [p[0], y1, p[1]]), true);
        g.path(circle((rr + rh) / 2, 48).map(p => [p[0], y1 + .002, p[1]]), true);
        return g;
      };
      const g1 = gear(16, .78, .94, .2), g2 = gear(10, .46, .62, .13);
      const sh = new Geo();
      cyl(sh, 0, 0, .19, -.3, .55, 20);
      const sh2 = new Geo();
      cyl(sh2, 0, 0, .12, -.3, .5, 16);
      const dim = new Geo(), y = .9;
      dim.seg([-.94, y, -1.05], [.94, y, -1.05]);
      dim.seg([-.94, y - .08, -1.05], [-.94, y + .08, -1.05]);
      dim.seg([.94, y - .08, -1.05], [.94, y + .08, -1.05]);
      dim.seg([-.94, .3, -1.05], [-.94, y - .1, -1.05]);
      dim.seg([.94, .3, -1.05], [.94, y - .1, -1.05]);
      const th = Math.atan2(.592, 1.269), s1 = TAU / 16, P1 = [-.65, .3, -.2], P2 = [-.65 + 1.269, .3, -.2 + .592];
      return {
        r: 1.75, ty: .45, el: .62, spin: .1, y0: 0, y1: .95, cell: .25,
        parts: [part(g1, ONE(C.clay), { edge: E1 }), part(g2, ONE(C.clay2), { edge: E1 }), part(sh, ONE(C.dark), { edge: E3 }), part(sh2, ONE(C.dark), { edge: E3 }), part(dim, ONE(C.amber), { edge: [1, .75, .3, .8], solid: false })],
        upd(t, S) {
          const a = t * .35;
          S.parts[0].M = trs(P1[0], P1[1], P1[2], a + s1 / 2 - th);
          S.parts[2].M = trs(P1[0], P1[1], P1[2]);
          S.parts[1].M = trs(P2[0], P2[1], P2[2], -a * 1.6 - th - PI);
          S.parts[3].M = trs(P2[0], P2[1], P2[2]);
          S.parts[4].M = trs(P1[0], 0, P1[2]);
        },
      };
    },
    pcb() {
      const board = new Geo();
      prism(board, rrect(2.8, 1.9, .08), 0, .07, { bottom: false });
      const chips = [[-.55, -.15, .62, .62], [.65, -.45, .36, .36], [.72, .45, .5, .26], [-.8, .62, .3, .2]];
      const ch = new Geo(), pins = new Geo();
      chips.forEach(([x, z, w, d], k) => {
        box(ch, x - w / 2, .07, z - d / 2, x + w / 2, .15, z + d / 2);
        const n = Math.max(2, Math.round(w / .08));
        for (let i = 0; i < n; i++) {
          const px = x - w / 2 + (i + .5) * w / n;
          box(pins, px - .012, .07, z - d / 2 - .05, px + .012, .095, z - d / 2, false);
          box(pins, px - .012, .07, z + d / 2, px + .012, .095, z + d / 2 + .05, false);
        }
      });
      const caps = new Geo();
      [[.05, .62], [.18, .62], [-1.15, -.6], [1.15, -.05]].forEach(([x, z]) => cyl(caps, x, z, .055, .07, .2, 14));
      const paths = [
        [[-.24, -.15], [.1, -.15], [.1, -.45], [.47, -.45]],
        [[-.55, .16], [-.55, .4], [.35, .4], [.47, .45]],
        [[-.86, -.15], [-1.15, -.15], [-1.15, -.6]],
        [[.83, -.45], [1.15, -.45], [1.15, -.05]],
        [[-.65, .16], [-.8, .52]],
        [[.97, .45], [1.2, .45], [1.2, .8], [-.4, .8], [-.6, .72]],
        [[-.3, -.46], [-.3, -.75], [.6, -.75], [.65, -.63]],
      ];
      const tr = new Geo();
      paths.forEach(P => { for (let k = 0; k < P.length - 1; k++) { const [a, b] = [P[k], P[k + 1]]; box(tr, Math.min(a[0], b[0]) - .018, .07, Math.min(a[1], b[1]) - .018, Math.max(a[0], b[0]) + .018, .078, Math.max(a[1], b[1]) + .018, false); } });
      const lens = paths.map(P => { let L = 0; for (let k = 0; k < P.length - 1; k++) L += Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); return L; });
      const at = (P, d) => { for (let k = 0; k < P.length - 1; k++) { const L = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); if (d <= L) { const f = d / L; return [P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f]; } d -= L; } return P[P.length - 1]; };
      const pulse = new Geo();
      box(pulse, -.5, 0, -.5, .5, 1, .5, false);
      const pi = paths.map(() => I(0, .07, 0, .07, .03, .07, C.cyan, 1.4));
      const label = new Geo();
      box(label, -.75, .15, -.3, -.35, .152, -.26, false);
      return {
        r: 1.7, ty: .1, el: .82, spin: .09, y0: 0, y1: .22, cell: .25,
        parts: [part(board, ONE(C.teal), { edge: [.5, 1, .9, .3] }), part(tr, ONE([.85, .66, .3], .12)), part(ch, ONE(C.ink), { edge: [.6, .8, .9, .3] }), part(pins, ONE([.75, .78, .82])),
          part(caps, ONE(C.clay), { edge: null }), part(label, ONE(C.clay2)), part(pulse, pi)],
        upd(t, S) {
          const d = S.parts[6].data;
          paths.forEach((P, i) => {
            const L = lens[i], u = ((t * .55 + i * .37) % 1.6) / 1.6, p = at(P, u * L);
            d[i * 11] = p[0]; d[i * 11 + 2] = p[1];
            d[i * 11 + 9] = 1.6 * Math.sin(u * PI);
          });
          S.parts[6].dirty = true;
        },
      };
    },
    office() {
      const sheet = new Geo();
      prism(sheet, rrect(2.9, 2.0, .05), 0, .04, { bottom: false });
      const grid = new Geo(), y = .043;
      for (let k = 0; k <= 8; k++) { const x = -1.2 + k * .3; grid.seg([x, y, -.85], [x, y, .9]); }
      for (let k = 0; k <= 7; k++) { const z = -.85 + k * .25; grid.seg([-1.2, y, z], [1.2, y, z]); }
      const head = new Geo();
      box(head, -1.2, .04, -.85, 1.2, .05, -.6, false);
      box(head, -1.2, .04, -.85, -.9, .05, .9, false);
      const cube = new Geo();
      box(cube, -.5, 0, -.5, .5, 1, .5);
      const N = 7, inst = Array.from({ length: N }, (_, k) => I(-.75 + k * .3, .045, .2, .18, .5, .18, k % 3 === 0 ? C.amber : C.cyan, .12));
      const sets = [[.4, .7, .55, 1.0, .85, 1.25, 1.1], [.9, .5, .95, .65, 1.3, .8, 1.15], [.3, .55, .8, .7, 1.05, 1.2, 1.45]];
      const doc = new Geo();
      prism(doc, rrect(1.15, 1.5, .04), 0, .02, { bottom: false });
      const txt = new Geo();
      for (let k = 0; k < 8; k++) box(txt, -.42, .02, -.55 + k * .14, .42 - (k % 3) * .14, .026, -.51 + k * .14, false);
      return {
        r: 1.7, ty: .45, el: .55, spin: .11, y0: 0, y1: 1.55, cell: .25,
        parts: [part(sheet, ONE(C.paper), { edge: E3 }), part(grid, ONE(C.dark), { edge: [.15, .2, .28, .55], solid: false }), part(head, ONE([.7, .74, .8])),
          part(cube, inst, { edge: [.05, .06, .08, .45] }),
          part(doc, ONE([.92, .93, .95]), { M: trs(-.55, .8, -1.3, .25, 1, 1.25), edge: E3 }), part(txt, ONE([.55, .6, .68]), { M: trs(-.55, .8, -1.3, .25, 1, 1.25) })],
        upd(t, S) {
          const k = Math.floor(t / 3.2), f = ease(((t / 3.2) - k) * 2.2);
          const a = sets[k % 3], b = sets[(k + 1) % 3], d = S.parts[3].data;
          for (let i = 0; i < N; i++) d[i * 11 + 4] = a[i] + (b[i] - a[i]) * f;
          S.parts[3].dirty = true;
        },
      };
    },
    browser() {
      const win = new Geo();
      box(win, -1.4, 0, -.04, 1.4, 1.85, .04);
      const bar = new Geo();
      box(bar, -1.4, 1.62, .04, 1.4, 1.85, .06, false);
      const tabs = new Geo();
      [[-1.32, -.72], [-.68, -.1], [-.06, .5]].forEach(([a, b], k) => box(tabs, a, 1.66, .06, b, 1.81, k === 0 ? .1 : .075, k === 0));
      const addr = new Geo();
      box(addr, -1.0, 1.46, .04, 1.25, 1.58, .07, false);
      const dots = new Geo();
      [-1.3, -1.2, -1.1].forEach(x => box(dots, x - .03, 1.49, .04, x + .03, 1.55, .08, false));
      const content = new Geo(), media = new Geo();
      let yy = 0;
      for (let k = 0; k < 14; k++) {
        const kind = k % 4;
        if (kind === 0) { box(media, -1.25, yy - .5, .04, .2, yy, .07, false); box(content, .35, yy - .08, .04, 1.25, yy, .065, false); box(content, .35, yy - .2, .04, 1.0, yy - .14, .06, false); box(media, .35, yy - .5, .04, .8, yy - .36, .075, false); yy -= .62; }
        else if (kind === 1) { for (let j = 0; j < 3; j++) { box(media, -1.25 + j * .85, yy - .22, .04, -.5 + j * .85, yy, .065, false); box(content, -1.25 + j * .85, yy - .3, .04, -.7 + j * .85, yy - .26, .06, false); } yy -= .42; }
        else { box(content, -1.25, yy - .06, .04, 1.25 - (k % 3) * .4, yy, .055, false); box(content, -1.25, yy - .16, .04, .8 - (k % 2) * .5, yy - .1, .055, false); yy -= .28; }
      }
      const span = -yy;
      const cursor = new Geo();
      const arrow = [[0, 0], [0, -.26], [.065, -.2], [.11, -.3], [.15, -.28], [.105, -.185], [.19, -.185]].map(p => [p[0], -p[1]]);
      prism(cursor, arrow, 0, .02, {});
      return {
        r: 1.7, ty: .95, el: .14, spin: 0, osc: .4, y0: 0, y1: 1.9, cell: .25,
        parts: [part(win, ONE(C.ink), { edge: E3 }), part(bar, ONE(C.dark)), part(tabs, ONE(C.clay2), { edge: E2 }), part(addr, ONE([.24, .28, .36])), part(dots, ONE(C.coral, .3)),
          part(content, ONE(C.clay2), { lim: [.08, 1.42] }), part(content, ONE(C.clay2), { lim: [.08, 1.42] }),
          part(media, ONE(C.blue, .3), { lim: [.08, 1.42] }), part(media, ONE(C.blue, .3), { lim: [.08, 1.42] }), part(cursor, ONE([.95, .96, .98], .2), { edge: [.05, .05, .07, .8] })],
        upd(t, S) {
          const off = (t * .22) % span;
          S.parts[5].M = S.parts[7].M = trs(0, 1.38 + off, 0);
          S.parts[6].M = S.parts[8].M = trs(0, 1.38 + off - span, 0);
          const cx = .25 + .55 * Math.sin(t * .6), cy = .75 + .35 * Math.sin(t * .83 + 1);
          S.parts[9].M = trs(cx, cy, .12, 0, 1, PI / 2);
          S.parts[4].data[9] = .3; S.parts[4].dirty = true;
        },
      };
    },
    desktop() {
      const mk = (w, h, c) => {
        const g = new Geo();
        box(g, -w / 2, 0, -.03, w / 2, h, .03);
        box(g, -w / 2, h - .17, .03, w / 2, h, .045, false);
        const b = new Geo();
        box(b, -w / 2 + .1, .12, .03, w / 2 - .1, h - .26, .045, false);
        const d = new Geo();
        [0, 1, 2].forEach(k => box(d, -w / 2 + .08 + k * .08, h - .11, .04, -w / 2 + .13 + k * .08, h - .06, .06, false));
        return [part(g, ONE(C.dark), { edge: E3 }), part(b, ONE(c, .22)), part(d, ONE([.9, .45, .4], .3))];
      };
      const wins = [mk(1.7, 1.15, C.violet), mk(1.5, 1.0, C.cyan), mk(1.25, .9, C.amber)];
      const pos = [[-.55, .7, -.45], [.35, .35, 0], [-.15, .05, .45]];
      const cursor = new Geo();
      const arrow = [[0, 0], [0, -.26], [.065, -.2], [.11, -.3], [.15, -.28], [.105, -.185], [.19, -.185]].map(p => [p[0], -p[1]]);
      prism(cursor, arrow, 0, .02, {});
      const cp = part(cursor, ONE([.97, .98, 1], .25), { edge: [.05, .05, .07, .9] });
      const parts = wins.flat();
      parts.push(cp);
      const targets = [[-.3, 1.55, -.4, 0], [.6, 1.1, .05, 1], [.05, .65, .5, 2]];
      return {
        r: 1.55, ty: .95, el: .16, spin: 0, osc: .4, y0: 0, y1: 1.9, cell: .25, parts,
        upd(t, S) {
          const per = 2.4, k = Math.floor(t / per), f = (t / per) - k;
          const A = targets[k % 3], B = targets[(k + 1) % 3], m = ease(f * 1.5);
          const x = A[0] + (B[0] - A[0]) * m, y = A[1] + (B[1] - A[1]) * m + Math.sin(m * PI) * .15, z = A[2] + (B[2] - A[2]) * m + .08;
          S.parts[9].M = trs(x, y, z + .05, 0, 1, PI / 2);
          const click = f > .66 ? Math.max(0, 1 - (f - .66) * 5) : 0;
          wins.forEach((w, i) => {
            const on = i === B[3] ? click : 0, p = pos[i];
            const M = trs(p[0], p[1] + on * .04, p[2] + on * .06, 0, 1 + on * .015);
            for (let j = 0; j < 3; j++) S.parts[i * 3 + j].M = M;
            S.parts[i * 3 + 1].data[9] = .22 + on * .6;
            S.parts[i * 3 + 1].dirty = true;
          });
        },
      };
    },
  };

  const built = {}, queue = [];
  let pumping = 0;
  const KEY = k => SC[k] ? k : 'model';
  const scene = k => built[KEY(k)] || (built[KEY(k)] = SC[KEY(k)]());
  const pump = () => {
    if (pumping || !queue.length) return;
    pumping = setTimeout(() => {
      pumping = 0;
      const k = queue.shift();
      if (!built[k]) built[k] = SC[k]();
      kick();
      pump();
    }, 0);
  };
  const want = k => {
    k = KEY(k);
    if (built[k] || CAP) return scene(k);
    if (!queue.includes(k)) { queue.push(k); pump(); }
    return null;
  };
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  const qb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, qb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);

  const views = els.map(el => {
    const cv = D.createElement('canvas');
    cv.className = 'vp';
    el.appendChild(cv);
    const v = { el, cv, ctx: cv.getContext('2d'), key: el.dataset.scene, w: 0, h: 0, vis: CAP, b: 1, yaw: 0, vy: 0, drag: null, live: false, cur: null, t0: null };
    v.hero = v.key === 'hero';
    if (v.hero) v.cur = KEY((W.AAM_HERO && W.AAM_HERO.key) || 'model');
    return v;
  });
  const size = v => {
    const r = v.el.getBoundingClientRect();
    const d = v.hero ? DPR : Math.min(DPR, SMALL ? 1.25 : 2);
    v.w = Math.max(2, Math.round(r.width * d)); v.h = Math.max(2, Math.round(r.height * d)); v.d = d;
    const cs = getComputedStyle(v.el);
    v.sx = parseFloat(cs.getPropertyValue('--sx')) || 0; v.sy = parseFloat(cs.getPropertyValue('--sy')) || 0;
    if (v.cv.width !== v.w || v.cv.height !== v.h) { v.cv.width = v.w; v.cv.height = v.h; }
  };
  let mx = .5, my = .5;
  const draw = (v, now, dt) => {
    let key = v.key, S, target = 1;
    if (v.hero) {
      const H = W.AAM_HERO || { key: 'model', build: 1 };
      const nk = KEY(H.key);
      if (nk !== v.cur) { if (want(nk) && built[v.cur]) { v.b = Math.max(0, v.b - dt * 2.6); if (v.b <= 0) v.cur = nk; } else if (!built[v.cur]) v.cur = nk; target = v.b; }
      else target = H.build;
      key = v.cur;
    }
    S = want(key);
    if (!S) return;
    if (v.t0 === null) v.t0 = now - POSE;
    const t = now - v.t0;
    if (v.hero) { if (!CAP) v.b += (target - v.b) * Math.min(1, dt * 7); } else v.b = 1;
    if (S.upd) S.upd(t, S);
    const w = v.w, h = v.h;
    if (glc.width < w || glc.height < h) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
    gl.viewport(0, 0, w, h);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const asp = w / h, fov = .5;
    let dist = S.r / Math.sin(fov / 2) * (v.hero ? 1.14 : 1.06);
    if (asp < 1) dist /= Math.max(.62, asp);
    v.yaw += v.vy * dt;
    if (!v.drag) v.vy *= Math.pow(.05, dt);
    const base = S.osc ? 1.22 + S.osc * Math.sin(t * .35) : .6 + t * S.spin;
    const az = base + v.yaw + (v.hero ? (mx - .5) * .35 : 0);
    const el = S.el + (v.hero ? (my - .5) * .1 : 0);
    const tgt = [0, S.ty, 0];
    const eye = [tgt[0] + Math.cos(az) * Math.cos(el) * dist, tgt[1] + Math.sin(el) * dist, tgt[2] + Math.sin(az) * Math.cos(el) * dist];
    const L = look(eye, tgt, [0, 1, 0]);
    const PM = persp(fov, asp, .1, 80);
    PM[8] = -v.sx; PM[9] = -v.sy;
    const VP = mul(PM, L.m);
    const lightDir = nrm(add(add(scl(L.x, -.55), scl(L.y, .85)), scl(L.z, .45)));
    const bb = ease(v.b);
    const clipY = bb >= .999 ? 1e6 : S.y0 - .03 + (S.y1 - S.y0 + .06) * bb;
    const ghost = ease(v.b * 12) * .55;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(FLOOR.p);
    gl.uniformMatrix4fv(FLOOR.u.uVP, false, VP);
    const R = S.r * 2.4;
    gl.uniform1f(FLOOR.u.uR, R);
    gl.uniform1f(FLOOR.u.uCell, S.cell);
    gl.uniform1f(FLOOR.u.uA, v.hero ? 1 : .9);
    gl.uniform3f(FLOOR.u.uSh, 0, 0, S.r * .75 * Math.max(.15, bb));
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.depthMask(true);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);
    gl.useProgram(SOLID.p);
    gl.uniformMatrix4fv(SOLID.u.uVP, false, VP);
    gl.uniform3fv(SOLID.u.uEye, eye);
    gl.uniform3fv(SOLID.u.uL, lightDir);
    gl.uniform1f(SOLID.u.uClip, clipY);
    for (const p of S.parts) {
      if (p.dirty || p.m.cap < p.n) {
        gl.bindBuffer(gl.ARRAY_BUFFER, p.m.inst);
        if (p.m.cap < p.n) { gl.bufferData(gl.ARRAY_BUFFER, p.data, gl.DYNAMIC_DRAW); p.m.cap = p.n; }
        else gl.bufferSubData(gl.ARRAY_BUFFER, 0, p.data);
        p.dirty = false;
      }
      if (!p.solid || !p.m.ni) continue;
      gl.uniformMatrix4fv(SOLID.u.uM, false, p.M);
      gl.uniform2f(SOLID.u.uLim, p.lim ? p.lim[0] : -1e6, p.lim ? p.lim[1] : 1e6);
      gl.bindVertexArray(p.m.vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.m.ib);
      gl.drawElementsInstanced(gl.TRIANGLES, p.m.ni, gl.UNSIGNED_INT, 0, p.n);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.depthMask(false);
    gl.useProgram(EDGE.p);
    gl.uniformMatrix4fv(EDGE.u.uVP, false, VP);
    gl.uniform1f(EDGE.u.uClip, clipY);
    gl.uniform1f(EDGE.u.uGhost, ghost);
    for (const p of S.parts) {
      if (!p.edge || !p.m.ne) continue;
      gl.uniformMatrix4fv(EDGE.u.uM, false, p.M);
      gl.uniform2f(EDGE.u.uLim, p.lim ? p.lim[0] : -1e6, p.lim ? p.lim[1] : 1e6);
      gl.uniform4fv(EDGE.u.uEdge, p.edge);
      gl.bindVertexArray(p.m.vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.m.eb);
      gl.drawElementsInstanced(gl.LINES, p.m.ne, gl.UNSIGNED_INT, 0, p.n);
    }
    gl.depthMask(true);
    gl.bindVertexArray(null);
    const c = v.ctx;
    c.clearRect(0, 0, w, h);
    c.drawImage(glc, 0, glc.height - h, w, h, 0, 0, w, h);
    if (v.hero && !CAP && w / v.d > 700) gizmo(c, L, w, h, v.d);
    if (!v.live) { v.live = true; v.el.classList.add('live'); }
  };
  const gizmo = (c, L, w, h, d) => {
    const s = 26 * d, cx = w - 70 * d, cy = 150 * d;
    const ax = [[[1, 0, 0], '#f0606e', 'X'], [[0, 1, 0], '#8bd66a', 'Y'], [[0, 0, 1], '#5b9cff', 'Z']]
      .map(([a, col, n]) => ({ x: dot(a, L.x), y: dot(a, L.y), z: dot(a, L.z), col, n }))
      .sort((p, q) => p.z - q.z);
    c.save();
    c.globalAlpha = .9;
    c.lineWidth = 1.5 * d;
    c.font = `600 ${10 * d}px -apple-system, system-ui, sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (const a of ax) {
      const ex = cx + a.x * s, ey = cy - a.y * s;
      c.strokeStyle = a.col;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(ex, ey); c.stroke();
      c.fillStyle = a.col;
      c.beginPath(); c.arc(ex, ey, 7 * d, 0, TAU); c.fill();
      c.fillStyle = '#0a0d13';
      c.fillText(a.n, ex, ey + .5 * d);
    }
    c.restore();
  };

  if (CAP) {
    W.AAM_SHOT = () => { linked(); views.forEach(v => { size(v); v.b = 1; v.t0 = 0; if (v.hero) v.cur = KEY((W.AAM_HERO && W.AAM_HERO.key) || 'model'); draw(v, POSE, 0); }); return true; };
    W.AAM_READY = true;
    return;
  }

  const io = new IntersectionObserver(es => {
    for (const e of es) { const v = views.find(x => x.el === e.target); if (v) { v.vis = e.isIntersecting; if (v.vis) size(v); } }
    kick();
  }, { rootMargin: '80px 0px' });
  views.forEach(v => io.observe(v.el));
  const ro = new ResizeObserver(es => { for (const e of es) { const v = views.find(x => x.el === e.target); if (v && v.vis) size(v); } });
  views.forEach(v => ro.observe(v.el));

  let raf = 0, last = 0, frames = 0, fpsT = 0, cost = 0;
  const loop = now => {
    raf = 0;
    const c0 = performance.now();
    const dt = Math.min(.05, last ? (now - last) / 1000 : .016);
    last = now;
    const t = now / 1000;
    let any = false;
    const ok = linked();
    for (const v of views) if (v.vis) { any = true; if (ok) draw(v, t, dt); }
    frames++;
    cost += performance.now() - c0;
    if (now - fpsT > 1000) { W.AAM_FPS = Math.round(frames * 1000 / (now - fpsT)); W.AAM_MS = +(cost / frames).toFixed(2); frames = 0; cost = 0; fpsT = now; }
    if (any && !D.hidden) raf = requestAnimationFrame(loop);
    else last = 0;
  };
  const kick = () => { if (!raf && !D.hidden && views.some(v => v.vis)) raf = requestAnimationFrame(loop); };
  D.addEventListener('visibilitychange', kick);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, { passive: true });

  views.forEach(v => {
    const el = v.el;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      v.drag = { x: e.clientX, t: performance.now() };
      el.setPointerCapture(e.pointerId);
      el.classList.add('grabbing');
    });
    el.addEventListener('pointermove', e => {
      if (!v.drag) return;
      const now = performance.now(), dx = e.clientX - v.drag.x, dts = Math.max(.008, (now - v.drag.t) / 1000);
      v.yaw += dx * .008;
      v.vy = dx * .008 / dts * .5;
      v.drag = { x: e.clientX, t: now };
    });
    const end = () => { v.drag = null; el.classList.remove('grabbing'); };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  });
  kick();
})();
