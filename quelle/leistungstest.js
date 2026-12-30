// Kurzer Leistungstest beim ersten Start (doku/leistung.md): Name der Grafikkarte und die Zeit für ein rechenlastiges Bild von
// 512 × 512 Punkten, mehrfach übereinander (wie Rauch und Leuchten). Dauert auf einer normalen Grafikkarte wenige Millisekunden.
export function leistungstest(gl) {
  const aus = { karte: '', probeMs: 0, shaderMs: 0, texturMax: 0, uhr: false };
  try {
    const d = gl.getExtension('WEBGL_debug_renderer_info');
    aus.karte = String(gl.getParameter(d ? d.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
    aus.texturMax = gl.getParameter(gl.MAX_TEXTURE_SIZE); aus.uhr = !!gl.getExtension('EXT_disjoint_timer_query_webgl2');
    const t0 = performance.now(), prog = gl.createProgram();
    const teil = (art, q) => { const s = gl.createShader(art); gl.shaderSource(s, q); gl.compileShader(s); gl.attachShader(prog, s); };
    teil(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}');
    teil(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;out vec4 f;void main(){vec2 p=gl_FragCoord.xy*.02;float a=0.;for(int i=0;i<24;i++){a+=sin(p.x+a)*cos(p.y-a);p=p*1.07+a*.01;}f=vec4(a*.01+.02);}');
    gl.linkProgram(prog); gl.useProgram(prog);
    const tex = gl.createTexture(), fb = gl.createFramebuffer(), px = new Uint8Array(4);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, 512, 512);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, 512, 512); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const male = (n) => { const t = performance.now(); for (let i = 0; i < n; i++) gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; };
    male(1); aus.shaderMs = Math.round(performance.now() - t0);
    let best = Infinity; for (let k = 0; k < 3 && performance.now() - t0 < 400; k++) best = Math.min(best, male(8));
    aus.probeMs = Number.isFinite(best) ? +best.toFixed(1) : 100;
    gl.deleteTexture(tex); gl.deleteFramebuffer(fb); gl.deleteProgram(prog);
    const w = gl.getExtension('WEBGL_lose_context'); if (w) w.loseContext();   // die Zeichenfläche des Spiels ist eine andere
  } catch (e) { /* ohne Messung entscheidet das Gerät */ }
  return aus;
}
