import { WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, Mesh, MeshLambertMaterial, TextureLoader, SRGBColorSpace, AmbientLight, DirectionalLight, DoubleSide } from 'three';
(() => {
  const img = document.querySelector('.in1-me');
  if (!img) return;
  const slide = img.closest('.slide');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const W = 810, PAD = 50, C = W + PAD * 2, N = 150, DEPTH = 0.2;
  let renderer;
  try {
    const probe = document.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
    renderer = new WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true });
  } catch (_) { return; }
  const cv = renderer.domElement; cv.className = 'f in1-3d'; cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `left:${parseFloat(img.style.left) - PAD}px;top:${parseFloat(img.style.top) - PAD}px;width:${C}px;height:${C}px;pointer-events:none;opacity:0;transition:opacity .5s`;
  img.parentNode.insertBefore(cv, img.nextSibling);
  const stageScale = () => (cv.getBoundingClientRect().width || C) / C;
  const size = () => { renderer.setPixelRatio(Math.min(window.devicePixelRatio * stageScale(), 2.5)); renderer.setSize(C, C, false); };
  size(); addEventListener('resize', size);
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const cam = new PerspectiveCamera(22, 1, 0.1, 10); cam.position.z = 0.5 * (C / W) / Math.tan(11 * Math.PI / 180);
  scene.add(new AmbientLight(0xffffff, 1.55));
  const key = new DirectionalLight(0xffffff, 1.1); key.position.set(-1.2, 1.4, 2.2); scene.add(key);
  const rim = new DirectionalLight(0xb48cff, 0.9); rim.position.set(2, 0.2, -1); scene.add(rim);

  const src = new Image(); src.crossOrigin = 'anonymous'; src.src = img.currentSrc || img.src;
  src.onload = () => {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d', { willReadFrequently: true });
    // pillow volume from the silhouette, plus the blue face pushed forward
    const blur = (draw, px) => { const t = document.createElement('canvas'); t.width = t.height = S; const g = t.getContext('2d', { willReadFrequently: true }); g.filter = `blur(${px}px)`; draw(g); return g.getImageData(0, 0, S, S).data; };
    x.drawImage(src, 0, 0, S, S); const raw = x.getImageData(0, 0, S, S).data;
    const sil = blur((g) => g.drawImage(src, 0, 0, S, S), 14);
    const sil2 = blur((g) => g.drawImage(src, 0, 0, S, S), 5);
    const face = document.createElement('canvas'); face.width = face.height = S; const fg = face.getContext('2d');
    const fd = fg.createImageData(S, S);
    for (let i = 0; i < S * S; i++) { const r = raw[i*4], g = raw[i*4+1], b = raw[i*4+2], a = raw[i*4+3];
      const blue = a > 200 && b > 200 && r > 90 && r < 170 && g > 90 && g < 170; fd.data[i*4+3] = blue ? 255 : 0; fd.data[i*4] = fd.data[i*4+1] = fd.data[i*4+2] = 255; }
    fg.putImageData(fd, 0, 0);
    const fbl = blur((g) => g.drawImage(face, 0, 0), 12);
    const depth = new Float32Array(S * S);
    for (let i = 0; i < S * S; i++) { const a = sil[i*4+3] / 255, a2 = sil2[i*4+3] / 255, f = fbl[i*4+3] / 255;
      depth[i] = Math.min(1, Math.pow(a, 1.6) * 0.55 + a2 * 0.1 + f * 0.55) * (raw[i*4+3] > 8 ? 1 : a2); }

    const geo = new PlaneGeometry(1.0, 1.0, N, N), pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) + .5, v = .5 - pos.getY(i);
      const px = Math.min(S - 1, Math.max(0, Math.round(u * (S - 1)))), py = Math.min(S - 1, Math.max(0, Math.round(v * (S - 1))));
      pos.setZ(i, depth[py * S + px] * DEPTH);
    }
    geo.computeVertexNormals();
    const tex = new TextureLoader().load(src.src, () => { cv.style.opacity = 1; img.style.opacity = 0; });
    tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
    const mat = new MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, side: DoubleSide });
    const mesh = new Mesh(geo, mat); mesh.position.z = -DEPTH * .35; mesh.scale.setScalar(1.02); scene.add(mesh);

    let tx = 0, ty = 0, cx = 0, cy = 0, hasPtr = false, t0 = performance.now();
    addEventListener('pointermove', (e) => { hasPtr = true; tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    window.__hero3d = { mesh, setPointer: (a, b) => { hasPtr = true; tx = a; ty = b; } };
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (!slide.classList.contains('is-active') || document.hidden) return;
      const t = (now - t0) / 1000;
      const ax = hasPtr || RM ? tx : Math.sin(t * .6) * .45, ay = hasPtr || RM ? ty : Math.sin(t * .45 + 1) * .25;
      cx += (ax - cx) * .07; cy += (ay - cy) * .07;
      mesh.rotation.y = cx * .42; mesh.rotation.x = cy * .2;
      key.position.x = -1.2 + cx * 1.2;
      renderer.render(scene, cam);
    };
    requestAnimationFrame(loop);
  };
})();
