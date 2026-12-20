import bodyA from '@/assets/zeki/body.avif';
import bodyW from '@/assets/zeki/body.webp';
import eyes from '@/assets/zeki/eyes.webp';
import still from '@/assets/zeki/still.webp';
import { FRAGMENT, VERTEX } from './shaders';

export type Pose = {
  k: number; x: number; y: number; yaw: number; pitch: number; roll: number; cut: number; gx: number; gy: number; brow: number; smile: number;
  breath: number; fade: number; stretch: number; lift: number; l: number; r: number;
};
export type Draw = (s: Pose, W: number, H: number) => void;

/* The picture he was cut from is 1536 px wide; these are places in it. */
export const STILL = still.src;
const BOX = [540, 480, 460, 240], IRIS = [652.7, 619.5, 40.6, 875, 618.5, 40.4], WHITE = [642, 620, 58.5, 46, 884, 620, 58, 46];
const picture = async (...srcs: string[]) => {          // the small format first, the older one if the browser cannot read it
  for (const [i, src] of srcs.entries()) {
    const im = new Image(); im.src = src;
    try { await im.decode(); return im; } catch (e) { if (i === srcs.length - 1) throw e; }
  }
  throw new Error('no picture');
};
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export async function createCharacter(cv: HTMLCanvasElement): Promise<Draw> {
  const pictures = Promise.all([picture(bodyA.src, bodyW.src), picture(eyes.src)]);
  pictures.catch(() => 0);
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no WebGL2');
  const P = gl.createProgram(), parts = [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].map(([t, src]) => {
    const x = gl.createShader(t as number)!; gl.shaderSource(x, src as string); gl.compileShader(x); gl.attachShader(P, x); return x;
  });
  gl.linkProgram(P);                                    // the graphics card works on this while the pictures arrive
  const [skin, atlas] = await pictures;
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(parts.map(x => gl.getShaderInfoLog(x)).join() + gl.getProgramInfoLog(P));
  gl.useProgram(P);
  const N = 72, M = 72, v: number[] = [], ix: number[] = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) v.push(i / N * 1536, j / M * 1440);
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; ix.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  const A = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
  const pic = (im: HTMLImageElement, unit: number, pre: boolean) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pre);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };
  pic(skin, 0, true); pic(atlas, 1, false);
  const u = Object.fromEntries(['view', 'place', 'rot', 'mood', 'head', 'skin', 'eyes', 'box', 'iris', 'white', 'gaze', 'lids', 'smile', 'cut', 'lod', 'fade'].map(n => [n, gl.getUniformLocation(P, n)]));
  gl.uniform1i(u.skin, 0); gl.uniform1i(u.eyes, 1); gl.uniform4fv(u.box, BOX); gl.uniform3fv(u.iris, IRIS); gl.uniform4fv(u.white, WHITE);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
  return (s, W, H) => {
    gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
    if (s.y >= H) return;                               // he is below the screen: nothing to paint
    gl.uniform2f(u.view, W, H); gl.uniform3f(u.place, s.x, s.y, s.k); gl.uniform3f(u.rot, s.yaw, s.pitch, s.roll);
    gl.uniform4f(u.mood, s.brow, s.smile, s.breath, s.stretch); gl.uniform1f(u.head, s.lift);
    gl.uniform2f(u.gaze, s.gx, s.gy); gl.uniform2f(u.lids, s.l, s.r); gl.uniform1f(u.smile, s.smile);
    gl.uniform1f(u.cut, s.cut); gl.uniform1f(u.fade, s.fade); gl.uniform1f(u.lod, clamp(Math.log2(W / (s.k * cv.width)) - .3, 0, 4));
    gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0);
  };
}
