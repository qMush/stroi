// Процедурный 3D-дом, который «строится» по progress 0..1.
// Грузится лениво (dynamic import) только на десктопе с WebGL.
import * as THREE from 'three';

const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const easeBack = (t) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const INK = 0x0f1f3d;

export function mountHouse(container, state) {
  const width = () => container.clientWidth;
  const height = () => container.clientHeight;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(width(), height());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'width:100%;height:100%;display:block';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, width() / height(), 0.1, 200);

  // Свет
  scene.add(new THREE.HemisphereLight(0xf4f6fb, 0xb9b5ab, 1.6));
  const sun = new THREE.DirectionalLight(0xfff1e0, 2.6);
  sun.position.set(12, 18, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 });
  sun.shadow.bias = -0.0008;
  sun.shadow.radius = 4;
  scene.add(sun);

  const world = new THREE.Group();
  scene.add(world);

  // Земля: только тени + сетка-чертёж
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.14 }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.receiveShadow = true;
  world.add(shadowPlane);
  const grid = new THREE.GridHelper(40, 40, INK, INK);
  grid.material.transparent = true;
  grid.material.opacity = 0.09;
  world.add(grid);

  // Разбивка участка — пунктир
  const plotPts = [[-9, -7], [9.5, -7], [9.5, 7.5], [-9, 7.5], [-9, -7]].map(([x, z]) => new THREE.Vector3(x, 0.01, z));
  const plot = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(plotPts),
    new THREE.LineDashedMaterial({ color: 0xf26b1d, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: 0 })
  );
  plot.computeLineDistances();
  world.add(plot);

  const elements = [];
  const glassMats = [];

  // Элемент: меш + контур-рёбра (эффект «чертёж → материал»)
  function piece(geometry, color, opts = {}) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? 0.85, metalness: opts.metalness ?? 0, transparent: true, opacity: 0 });
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 20), new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0 }));
    g.add(mesh, edges);
    return { g, mat, edges: edges.material, mesh };
  }

  function boxPiece(w, h, d, color, opts) {
    const geo = new THREE.BoxGeometry(w, h, d);
    geo.translate(0, h / 2, 0); // начало — снизу, чтобы «расти»
    return piece(geo, color, opts);
  }

  function add(p, { pos = [0, 0, 0], start, end, kind = 'rise', lineTo = 1 }) {
    p.g.position.set(...pos);
    p.base = p.g.position.clone();
    world.add(p.g);
    elements.push({ ...p, start, end, kind, lineTo });
    return p;
  }

  // 1. Фундамент
  add(boxPiece(13.4, 0.55, 10.4, 0xa9a7a1), { pos: [0.6, 0, 0], start: 0.03, end: 0.18 });

  // 2. Стены — кладка рядами
  const mainCourses = 10, mainH = 6.2, mainW = 8, mainD = 8.4, mainX = -2.1;
  for (let i = 0; i < mainCourses; i++) {
    const h = mainH / mainCourses;
    const t0 = 0.2 + (i / mainCourses) * 0.28;
    add(boxPiece(mainW, h, mainD, 0xefede8), { pos: [mainX, 0.55 + i * h, 0], start: t0, end: t0 + 0.06 });
  }
  const annexCourses = 5, annexH = 3.3, annexW = 5.8, annexD = 7, annexX = 4.8;
  for (let i = 0; i < annexCourses; i++) {
    const h = annexH / annexCourses;
    const t0 = 0.3 + (i / annexCourses) * 0.2;
    add(boxPiece(annexW, h, annexD, 0x3b4048), { pos: [annexX, 0.55 + i * h, -0.7], start: t0, end: t0 + 0.06 });
  }

  // 3. Кровля: двускатная над основным объёмом + плоская над пристройкой
  const tri = new THREE.Shape();
  tri.moveTo(-mainW / 2 - 0.6, 0);
  tri.lineTo(0, 3.3);
  tri.lineTo(mainW / 2 + 0.6, 0);
  tri.lineTo(-mainW / 2 - 0.6, 0);
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: mainD + 1, bevelEnabled: false });
  roofGeo.translate(0, 0, -(mainD + 1) / 2);
  add(piece(roofGeo, 0x252a31, { roughness: 0.6 }), { pos: [mainX, 0.55 + mainH, 0], start: 0.54, end: 0.68, kind: 'drop' });
  add(boxPiece(annexW + 0.5, 0.32, annexD + 0.5, 0x252a31), { pos: [annexX, 0.55 + annexH, -0.7], start: 0.6, end: 0.7, kind: 'drop' });

  // 4. Окна и двери (фронтальный фасад z+ и боковой x+)
  const glassBase = { color: 0x3c5573, roughness: 0.08, metalness: 0.4 };
  function windowPiece(w, h, face = 'front') {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, h + 0.2, 0.12), new THREE.MeshStandardMaterial({ color: 0x20242a, roughness: 0.5, transparent: true, opacity: 0 }));
    const gm = new THREE.MeshStandardMaterial({ ...glassBase, emissive: 0xffb45a, emissiveIntensity: 0, transparent: true, opacity: 0 });
    glassMats.push(gm);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.14), gm);
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.16), frame.material);
    g.add(frame, glass, mullion);
    if (face === 'side') g.rotation.y = Math.PI / 2;
    const edgesMat = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0 });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(frame.geometry), edgesMat));
    // Совместимость с общим апдейтом: mat = стекло, плюс рама
    return { g, mat: gm, extra: [frame.material], edges: edgesMat };
  }
  const zF = mainD / 2 + 0.02;
  const W = [
    [windowPiece(3.4, 2.3), [mainX + 1.6, 0.55 + 1.5, zF]],
    [windowPiece(1.1, 2.4), [mainX - 2.4, 0.55 + 1.25, zF]],
    [windowPiece(1.6, 1.7), [mainX - 1.9, 0.55 + 4.4, zF]],
    [windowPiece(1.6, 1.7), [mainX + 1.9, 0.55 + 4.4, zF]],
    [windowPiece(4.2, 2.0), [annexX, 0.55 + 1.55, annexD / 2 - 0.7 + 0.02]],
    [windowPiece(2.6, 1.8, 'side'), [annexX + annexW / 2 + 0.02, 0.55 + 1.6, -1.2]],
    [windowPiece(1.0, 1.4), [mainX, 0.55 + mainH + 1.1, zF + 0.5]], // окно во фронтоне
  ];
  W.forEach(([p, pos], i) => add(p, { pos, start: 0.72 + i * 0.022, end: 0.8 + i * 0.022, kind: 'pop' }));

  // 5. Благоустройство: терраса и деревья
  add(boxPiece(6.2, 0.22, 3.2, 0xb48659, { roughness: 0.9 }), { pos: [annexX + 0.2, 0, 4.6], start: 0.86, end: 0.93, kind: 'pop' });
  const treeSpots = [[-9.5, -2.5, 1.2], [-8, 4.5, 0.9], [10.8, -4.5, 1.1], [11.4, 2, 0.8]];
  treeSpots.forEach(([x, z, s], i) => {
    const g = new THREE.Group();
    const leaf = new THREE.MeshStandardMaterial({ color: 0x5b7450, roughness: 1, transparent: true, opacity: 0, flatShading: true });
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 * s, 0), leaf);
    crown.position.y = 2.6 * s;
    crown.castShadow = true;
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a4634, transparent: true, opacity: 0 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.6 * s), trunkMat);
    trunk.position.y = 0.8 * s;
    g.add(crown, trunk);
    add({ g, mat: leaf, extra: [trunkMat], edges: null }, { pos: [x, 0, z], start: 0.88 + i * 0.025, end: 0.95 + i * 0.015, kind: 'pop' });
  });

  // Анимация по прогрессу
  function apply(p) {
    plot.material.opacity = seg(p, 0, 0.06) * (1 - seg(p, 0.85, 1) * 0.6);
    for (const e of elements) {
      const t = seg(p, e.start, e.end);
      const lineOp = Math.min(1, t * 3) * (e.edges ? 0.55 : 0);
      const fillOp = seg(t, 0.25, 1);
      if (e.edges) e.edges.opacity = lineOp * (1 - seg(p, 0.92, 1) * 0.5);
      e.mat.opacity = fillOp;
      e.mat.transparent = fillOp < 0.999;
      e.mat.depthWrite = fillOp > 0.5;
      e.extra?.forEach((m) => {
        m.opacity = fillOp;
        m.transparent = fillOp < 0.999;
      });
      e.g.visible = t > 0.001;
      if (e.kind === 'rise') e.g.scale.y = Math.max(0.001, easeOut(t));
      else if (e.kind === 'drop') e.g.position.y = e.base.y + (1 - easeOut(t)) * 3.5;
      else if (e.kind === 'pop') e.g.scale.setScalar(Math.max(0.001, easeBack(t)));
    }
    const glow = seg(p, 0.93, 1);
    glassMats.forEach((m) => (m.emissiveIntensity = glow * 0.55));
  }

  // Камера: от «плана сверху» к видовой точке
  const target = new THREE.Vector3();
  function placeCamera(p, mx, my) {
    const aspect = width() / height();
    const wide = aspect > 1.25;
    const e = easeOut(p);
    const radius = (wide ? 44 : 52) - e * 6;
    const angle = -0.95 + e * 0.6 + mx * 0.12;
    const elev = 27 - e * 15 + my * 1.5;
    camera.position.set(Math.sin(angle) * radius, elev, Math.cos(angle) * radius);
    target.set(wide ? -7.5 : 0.6, 2.4 + e * 1.2, 0);
    camera.lookAt(target);
  }

  // Цикл: рисуем только когда видно и есть изменения
  let cur = 0, mx = 0, my = 0, raf = 0, visible = true, last = -1;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible) return;
    cur += (state.progress - cur) * 0.09;
    mx += (state.mx - mx) * 0.06;
    my += (state.my - my) * 0.06;
    const sig = cur * 1000 + mx * 37 + my * 53;
    if (Math.abs(sig - last) < 0.002) return;
    last = sig;
    apply(cur);
    placeCamera(cur, mx, my);
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  io.observe(container);
  const onResize = () => {
    renderer.setSize(width(), height());
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    last = -1;
  };
  window.addEventListener('resize', onResize);
  loop();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('resize', onResize);
    scene.traverse((o) => {
      o.geometry?.dispose();
      if (o.material) [].concat(o.material).forEach((m) => m.dispose());
    });
    renderer.dispose();
    renderer.domElement.remove();
  };
}
