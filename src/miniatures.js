import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import gsap from 'gsap';

/**
 * Helper opsional untuk mengganti miniatur prosedural dengan file .glb di kemudian hari.
 * Contoh pemakaian:
 *   replaceWithGLB(miniatures.parts.camera, '/models/vintage-camera.glb', { scale: 0.4 });
 */
export function replaceWithGLB(targetGroup, glbUrl, options = {}) {
  const loader = new GLTFLoader();
  loader.load(glbUrl, (gltf) => {
    const model = gltf.scene;
    if (options.scale !== undefined) {
      model.scale.setScalar(options.scale);
    }
    if (options.position) {
      model.position.set(...options.position);
    }
    if (options.rotation) {
      model.rotation.set(...options.rotation);
    }
    model.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    while (targetGroup.children.length > 0) {
      targetGroup.remove(targetGroup.children[0]);
    }
    targetGroup.add(model);
  });
}

function enableShadows(object) {
  object.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
  return object;
}

/**
 * 1. Lemari laci kayu kecil (tengah rak)
 */
export function createWoodenDresser() {
  const group = new THREE.Group();
  group.name = 'Miniature_WoodenDresser';

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x9b6d46,
    roughness: 0.58,
    metalness: 0.05,
  });
  const drawerFrontMat = new THREE.MeshStandardMaterial({
    color: 0xac7d54,
    roughness: 0.55,
    metalness: 0.05,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd8b26e,
    roughness: 0.3,
    metalness: 0.82,
  });

  const w = 0.88;
  const bodyH = 0.52;
  const d = 0.46;
  const legH = 0.1;

  // 4 Tapered wooden legs
  const legGeo = new THREE.CylinderGeometry(0.028, 0.018, legH, 10);
  const legOffsets = [
    [-w / 2 + 0.06, legH / 2, -d / 2 + 0.06],
    [w / 2 - 0.06, legH / 2, -d / 2 + 0.06],
    [-w / 2 + 0.06, legH / 2, d / 2 - 0.06],
    [w / 2 - 0.06, legH / 2, d / 2 - 0.06],
  ];
  legOffsets.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, woodMat);
    leg.position.set(x, y, z);
    group.add(leg);
  });

  // Main cabinet body
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, bodyH, d), woodMat);
  body.position.y = legH + bodyH / 2;
  group.add(body);

  // Overhanging beveled tabletop
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.04, d + 0.05), woodMat);
  topSlab.position.y = legH + bodyH + 0.02;
  group.add(topSlab);

  // 3 Drawer fronts with brass knobs
  const drawerH = (bodyH - 0.08) / 3;
  for (let i = 0; i < 3; i++) {
    const dy = legH + 0.04 + drawerH * (i + 0.5);
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(w - 0.08, drawerH - 0.024, 0.026),
      drawerFrontMat
    );
    front.position.set(0, dy, d / 2 + 0.012);
    group.add(front);

    [-0.18, 0.18].forEach((kx) => {
      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), brassMat);
      knob.position.set(kx, dy, d / 2 + 0.036);
      group.add(knob);
    });
  }

  return enableShadows(group);
}

/**
 * 2. Sofa kulit cokelat (armchair) — dipakai sepasang mengapit lemari
 */
export function createLeatherArmchair() {
  const group = new THREE.Group();
  group.name = 'Miniature_LeatherArmchair';

  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x7c4829,
    roughness: 0.44,
    metalness: 0.08,
  });
  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0x8d5432,
    roughness: 0.48,
    metalness: 0.06,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x3b2618,
    roughness: 0.65,
  });

  // 4 Wooden feet
  const legGeo = new THREE.CylinderGeometry(0.024, 0.016, 0.1, 10);
  [
    [-0.26, 0.05, -0.22],
    [0.26, 0.05, -0.22],
    [-0.26, 0.05, 0.22],
    [0.26, 0.05, 0.22],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(x, y, z);
    group.add(leg);
  });

  // Lower base frame
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.13, 0.56), leatherMat);
  base.position.set(0, 0.165, 0);
  group.add(base);

  // Plush seat cushion
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.48), cushionMat);
  seat.position.set(0, 0.27, 0.04);
  group.add(seat);

  // Rounded front seat bolster
  const frontRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.46, 16), cushionMat);
  frontRoll.rotation.z = Math.PI / 2;
  frontRoll.position.set(0, 0.27, 0.27);
  group.add(frontRoll);

  // Reclined backrest
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.14), leatherMat);
  backrest.position.set(0, 0.46, -0.2);
  backrest.rotation.x = -0.14;
  group.add(backrest);

  // Soft back top cushion roll
  const backTop = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.56, 16), cushionMat);
  backTop.rotation.z = Math.PI / 2;
  backTop.position.set(0, 0.68, -0.23);
  group.add(backTop);

  // Left & Right rolled armrests
  [-0.28, 0.28].forEach((ax) => {
    const armSide = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.54), leatherMat);
    armSide.position.set(ax, 0.34, 0.0);
    group.add(armSide);

    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.54, 14), cushionMat);
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(ax, 0.48, 0.0);
    group.add(armTop);
  });

  // Small cream throw pillow tucked on seat
  const pillowMat = new THREE.MeshStandardMaterial({
    color: 0xe9decb,
    roughness: 0.9,
  });
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.08), pillowMat);
  pillow.position.set(-0.08, 0.41, -0.07);
  pillow.rotation.set(-0.22, 0.25, 0.12);
  group.add(pillow);

  return enableShadows(group);
}

/**
 * 3A. Karakter 3D Kapibara Cokelat Gembul dengan Bebek/Paus Kuning di Kepala
 */
export function createCapybaraCharacter() {
  const group = new THREE.Group();
  group.name = 'Miniature_CapybaraCharacter';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xb57c47,
    roughness: 0.72,
    metalness: 0.02,
  });
  const earInnerMat = new THREE.MeshStandardMaterial({
    color: 0x734926,
    roughness: 0.82,
  });
  const featureMat = new THREE.MeshStandardMaterial({
    color: 0x1e1612,
    roughness: 0.22,
    metalness: 0.08,
  });
  const bellyDotMat = new THREE.MeshStandardMaterial({
    color: 0x6f4522,
    roughness: 0.78,
  });
  const yellowMat = new THREE.MeshStandardMaterial({
    color: 0xf7dc4f,
    roughness: 0.56,
    metalness: 0.04,
  });

  // Dua kaki mungil di bawah
  [-0.056, 0.056].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), bodyMat);
    foot.scale.set(0.9, 0.85, 1.05);
    foot.position.set(fx, 0.018, 0.012);
    group.add(foot);
  });

  // Badan bulat gembul kompak
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.095, 22, 18), bodyMat);
  torso.scale.set(1.06, 0.94, 0.88);
  torso.position.set(0, 0.094, 0);
  group.add(torso);

  // Dua tangan mungil sedikit menjulur ke samping
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.056, 12), bodyMat);
    arm.position.set(side * 0.104, 0.112, 0.01);
    arm.rotation.z = side * -1.05;
    group.add(arm);
  });

  // Titik pusar kecil lucu di perut bawah
  const bellyDot = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 8), bellyDotMat);
  bellyDot.position.set(0, 0.044, 0.079);
  group.add(bellyDot);

  // Kepala lebar chubby khas kapibara
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.112, 26, 20), bodyMat);
  head.scale.set(1.36, 0.96, 1.02);
  head.position.set(0, 0.215, 0.005);
  group.add(head);

  // Pipi bawah sedikit lebih penuh
  [-0.078, 0.078].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.074, 18, 16), bodyMat);
    cheek.scale.set(1.06, 0.9, 0.95);
    cheek.position.set(cx, 0.198, 0.018);
    group.add(cheek);
  });

  // Dua telinga mungil di atas kepala
  [-0.078, 0.078].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), bodyMat);
    ear.scale.set(0.95, 1.08, 0.65);
    ear.position.set(ex, 0.31, -0.004);
    ear.rotation.z = ex < 0 ? 0.32 : -0.32;
    group.add(ear);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), earInnerMat);
    earInner.scale.set(0.85, 0.95, 0.5);
    earInner.position.set(ex, 0.308, 0.008);
    group.add(earInner);
  });

  // Mata titik hitam berjauhan di pipi kiri & kanan
  [-0.112, 0.112].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 10), featureMat);
    eye.position.set(ex, 0.222, 0.085);
    group.add(eye);
  });

  // Garis senyum lebar tipis melengkung mengikuti kontur wajah
  const smileCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.084, 0.175, 0.093),
    new THREE.Vector3(0.0, 0.153, 0.116),
    new THREE.Vector3(0.084, 0.175, 0.093)
  );
  const smile = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 22, 0.0042, 8, false), featureMat);
  group.add(smile);

  // Hidung kecil bentuk T di tengah atas garis senyum
  const noseTop = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), featureMat);
  noseTop.scale.set(1.45, 0.72, 0.75);
  noseTop.position.set(0, 0.173, 0.111);
  group.add(noseTop);

  const noseStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.013, 8), featureMat);
  noseStem.position.set(0, 0.167, 0.111);
  group.add(noseStem);

  // Karakter kuning kecil (bebek/paus mungil) bertengger di atas kepala
  const topper = new THREE.Group();
  topper.position.set(0.0, 0.322, 0.006);

  const topperBody = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 14), yellowMat);
  topperBody.scale.set(1.22, 0.92, 0.85);
  topperBody.position.set(-0.015, 0.026, 0);
  topper.add(topperBody);

  // Bagian kepala/dahi kuning agak tinggi di kiri
  const topperFront = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), yellowMat);
  topperFront.scale.set(0.95, 1.08, 0.82);
  topperFront.position.set(-0.036, 0.036, 0);
  topper.add(topperFront);

  // Bagian ekor melengkung ke kanan
  const topperTailStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.011, 0.022, 0.048, 10),
    yellowMat
  );
  topperTailStem.position.set(0.032, 0.026, 0);
  topperTailStem.rotation.z = -1.15;
  topper.add(topperTailStem);

  // Sirip ekor bercabang lucu
  const flukeUp = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), yellowMat);
  flukeUp.scale.set(1.3, 0.55, 0.65);
  flukeUp.position.set(0.052, 0.044, 0);
  flukeUp.rotation.z = 0.65;
  topper.add(flukeUp);

  const flukeSide = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), yellowMat);
  flukeSide.scale.set(1.2, 0.5, 0.65);
  flukeSide.position.set(0.056, 0.028, 0);
  flukeSide.rotation.z = -0.35;
  topper.add(flukeSide);

  group.add(topper);

  return enableShadows(group);
}

/**
 * 3B. Karakter 3D Kelinci Pink Gembul Bertelinga Besar dengan Pita Pink Cerah
 */
export function createPinkBunnyCharacter() {
  const group = new THREE.Group();
  group.name = 'Miniature_PinkBunnyCharacter';

  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xfbd0df,
    roughness: 0.74,
    metalness: 0.02,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
  });
  const bowMat = new THREE.MeshStandardMaterial({
    color: 0xef4f85,
    roughness: 0.48,
    metalness: 0.05,
  });
  const featureMat = new THREE.MeshStandardMaterial({
    color: 0x1e1612,
    roughness: 0.22,
    metalness: 0.08,
  });

  // Dua kaki mungil
  [-0.052, 0.052].forEach((fx) => {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), pinkMat);
    foot.scale.set(0.88, 0.85, 1.05);
    foot.position.set(fx, 0.017, 0.012);
    group.add(foot);
  });

  // Badan bulat chubby pink pastel
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 18), pinkMat);
  torso.scale.set(1.05, 0.92, 0.86);
  torso.position.set(0, 0.088, 0);
  group.add(torso);

  // Bulatan putih lembut di perut
  const bellyPatch = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), whiteMat);
  bellyPatch.scale.set(0.95, 1.06, 0.35);
  bellyPatch.position.set(0, 0.082, 0.068);
  group.add(bellyPatch);

  // Ekor bulat putih lucu di belakang
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), whiteMat);
  tail.position.set(0, 0.068, -0.076);
  group.add(tail);

  // Dua tangan mungil di samping badan
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.052, 12), pinkMat);
    arm.position.set(side * 0.097, 0.106, 0.01);
    arm.rotation.z = side * -1.05;
    group.add(arm);
  });

  // Kepala chubby marshmallow
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.104, 26, 20), pinkMat);
  head.scale.set(1.32, 0.94, 0.98);
  head.position.set(0, 0.205, 0.005);
  group.add(head);

  // Pipi bawah lembut
  [-0.07, 0.07].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.068, 18, 16), pinkMat);
    cheek.scale.set(1.05, 0.88, 0.94);
    cheek.position.set(cx, 0.188, 0.015);
    group.add(cheek);
  });

  // Dua telinga kelinci besar, tebal, tegak sedikit miring keluar + bagian dalam putih
  [-1, 1].forEach((side) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.068, 0.358, -0.004);
    earPivot.rotation.z = side * -0.17;

    const earOuter = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 18), pinkMat);
    earOuter.scale.set(0.96, 1.72, 0.56);
    earPivot.add(earOuter);

    const earInner = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), whiteMat);
    earInner.scale.set(0.84, 1.52, 0.32);
    earInner.position.set(0, -0.005, 0.025);
    earPivot.add(earInner);

    group.add(earPivot);
  });

  // Pita pink cerah di pangkal telinga kiri
  const bow = new THREE.Group();
  bow.position.set(-0.104, 0.306, 0.044);
  bow.rotation.set(0.1, -0.22, 0.54);

  [-1, 1].forEach((side) => {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 12), bowMat);
    loop.scale.set(1.22, 0.78, 0.5);
    loop.position.set(side * 0.028, 0, 0);
    loop.rotation.z = side * -0.18;
    bow.add(loop);
  });

  const bowKnot = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), bowMat);
  bowKnot.scale.set(0.95, 0.95, 0.78);
  bowKnot.position.set(0, 0, 0.007);
  bow.add(bowKnot);

  group.add(bow);

  // Mata titik hitam berjauhan di kiri & kanan pipi
  [-0.098, 0.098].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 10), featureMat);
    eye.position.set(ex, 0.205, 0.082);
    group.add(eye);
  });

  // Mulut mungil bentuk 'w' di tengah wajah
  const leftMouthCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.036, 0.206, 0.101),
    new THREE.Vector3(-0.018, 0.186, 0.109),
    new THREE.Vector3(0.0, 0.205, 0.108)
  );
  const rightMouthCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.0, 0.205, 0.108),
    new THREE.Vector3(0.018, 0.186, 0.109),
    new THREE.Vector3(0.036, 0.206, 0.101)
  );
  const mouthLeft = new THREE.Mesh(
    new THREE.TubeGeometry(leftMouthCurve, 14, 0.0042, 8, false),
    featureMat
  );
  const mouthRight = new THREE.Mesh(
    new THREE.TubeGeometry(rightMouthCurve, 14, 0.0042, 8, false),
    featureMat
  );
  group.add(mouthLeft, mouthRight);

  // Garis vertikal kecil di pertemuan atas mulut 'w'
  const mouthCenterTick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0034, 0.0034, 0.014, 8),
    featureMat
  );
  mouthCenterTick.position.set(0, 0.212, 0.107);
  group.add(mouthCenterTick);

  return enableShadows(group);
}

/**
 * 4. Tumpukan buku mini (sisi kiri rak)
 */
export function createBookStack() {
  const group = new THREE.Group();
  group.name = 'Miniature_BookStack';

  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecdc,
    roughness: 0.92,
  });

  const books = [
    { w: 0.48, h: 0.082, d: 0.34, color: 0x566b5b, rotY: 0.08 },
    { w: 0.44, h: 0.075, d: 0.31, color: 0x8b4642, rotY: -0.14 },
    { w: 0.41, h: 0.07, d: 0.29, color: 0xc89f63, rotY: 0.05 },
  ];

  let currentY = 0;

  books.forEach((b) => {
    const bookGroup = new THREE.Group();
    const coverMat = new THREE.MeshStandardMaterial({
      color: b.color,
      roughness: 0.74,
      metalness: 0.04,
    });

    // Top & bottom hardcover boards
    const coverThick = 0.012;
    const bottomBoard = new THREE.Mesh(new THREE.BoxGeometry(b.w, coverThick, b.d), coverMat);
    bottomBoard.position.y = coverThick / 2;
    bookGroup.add(bottomBoard);

    const topBoard = new THREE.Mesh(new THREE.BoxGeometry(b.w, coverThick, b.d), coverMat);
    topBoard.position.y = b.h - coverThick / 2;
    bookGroup.add(topBoard);

    // Spine facing front-left
    const spine = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, 0.022), coverMat);
    spine.position.set(0, b.h / 2, b.d / 2 - 0.011);
    bookGroup.add(spine);

    // Inner pages block
    const pages = new THREE.Mesh(
      new THREE.BoxGeometry(b.w - 0.025, b.h - coverThick * 2, b.d - 0.025),
      pageMat
    );
    pages.position.set(0, b.h / 2, -0.004);
    bookGroup.add(pages);

    bookGroup.position.y = currentY;
    bookGroup.rotation.y = b.rotY;
    group.add(bookGroup);

    currentY += b.h;
  });

  group.userData.stackTopY = currentY;
  return enableShadows(group);
}

/**
 * 5. Kamera vintage kecil di atas tumpukan buku
 */
export function createVintageCamera() {
  const group = new THREE.Group();
  group.name = 'Miniature_VintageCamera';

  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd9d4cc,
    roughness: 0.28,
    metalness: 0.82,
  });
  const leatheretteMat = new THREE.MeshStandardMaterial({
    color: 0x262220,
    roughness: 0.78,
    metalness: 0.08,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1b1a1a,
    roughness: 0.35,
    metalness: 0.75,
  });
  const glassLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x192536,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    reflectivity: 0.9,
  });

  // Bottom silver plate
  const botPlate = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.022, 0.13), silverMat);
  botPlate.position.y = 0.011;
  group.add(botPlate);

  // Leatherette main body
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.276, 0.12, 0.126), leatheretteMat);
  body.position.y = 0.082;
  group.add(body);

  // Top silver deck
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.042, 0.13), silverMat);
  topDeck.position.y = 0.163;
  group.add(topDeck);

  // Viewfinder hump
  const finderHump = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.036, 0.11), silverMat);
  finderHump.position.set(0.0, 0.198, 0.0);
  group.add(finderHump);

  // Small viewfinder glass window on front
  const vfWindow = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.024, 0.012), glassLensMat);
  vfWindow.position.set(0.075, 0.164, 0.064);
  group.add(vfWindow);

  // Shutter button & rewind dial
  const shutterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.022, 12), silverMat);
  shutterBtn.position.set(-0.088, 0.195, 0.01);
  group.add(shutterBtn);

  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.018, 14), darkMetalMat);
  dial.position.set(0.09, 0.193, -0.005);
  group.add(dial);

  // Protruding lens barrel
  const lensOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.06, 0.065, 22), darkMetalMat);
  lensOuter.rotation.x = Math.PI / 2;
  lensOuter.position.set(0, 0.088, 0.088);
  group.add(lensOuter);

  const lensRing = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.022, 22), silverMat);
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.set(0, 0.088, 0.118);
  group.add(lensRing);

  const lensGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.01, 20), glassLensMat);
  lensGlass.rotation.x = Math.PI / 2;
  lensGlass.position.set(0, 0.088, 0.127);
  group.add(lensGlass);

  return enableShadows(group);
}

/**
 * 6. Pot tanaman kering tinggi (dipakai di pojok kiri dan kanan rak)
 */
export function createDriedPlantPot(variant = 'left') {
  const group = new THREE.Group();
  group.name = `Miniature_DriedPlant_${variant}`;

  const potMat = new THREE.MeshStandardMaterial({
    color: variant === 'left' ? 0xd9cbb8 : 0xc9a58b,
    roughness: 0.78,
    metalness: 0.02,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x7c6850,
    roughness: 0.9,
  });
  const plumeMat = new THREE.MeshStandardMaterial({
    color: 0xe8d9c0,
    roughness: 0.95,
  });
  const eucalyptusMat = new THREE.MeshStandardMaterial({
    color: 0x9aa38c,
    roughness: 0.88,
  });

  // Handcrafted ceramic vase using LatheGeometry
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.17, 0.14),
    new THREE.Vector2(0.16, 0.3),
    new THREE.Vector2(0.085, 0.42),
    new THREE.Vector2(0.095, 0.48),
    new THREE.Vector2(0.075, 0.48),
    new THREE.Vector2(0.07, 0.41),
  ];
  const vase = new THREE.Mesh(new THREE.LatheGeometry(points, 22), potMat);
  group.add(vase);

  // Graceful tall dried stems & pampas plumes
  const dir = variant === 'left' ? 1 : -1;
  const stemsConfig = [
    { leanX: 0.12 * dir, leanZ: 0.05, h: 1.02, type: 'pampas' },
    { leanX: -0.08 * dir, leanZ: -0.04, h: 1.15, type: 'pampas' },
    { leanX: 0.22 * dir, leanZ: -0.06, h: 0.88, type: 'leaf' },
    { leanX: -0.14 * dir, leanZ: 0.09, h: 0.94, type: 'leaf' },
    { leanX: 0.04 * dir, leanZ: 0.02, h: 1.24, type: 'pampas' },
  ];

  stemsConfig.forEach((cfg) => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.36, 0),
      new THREE.Vector3(cfg.leanX * 0.45, 0.36 + cfg.h * 0.55, cfg.leanZ * 0.45),
      new THREE.Vector3(cfg.leanX, 0.36 + cfg.h, cfg.leanZ)
    );
    const stemGeo = new THREE.TubeGeometry(curve, 12, 0.008, 6, false);
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    group.add(stemMesh);

    if (cfg.type === 'pampas') {
      // Soft feathered pampas cluster along top 35% of stem
      for (let t = 0.66; t <= 1.0; t += 0.065) {
        const pt = curve.getPoint(t);
        const radius = 0.052 * (1 - (t - 0.66) * 1.45);
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(Math.max(0.02, radius), 8, 8),
          plumeMat
        );
        puff.scale.set(0.85, 1.55, 0.85);
        puff.position.copy(pt);
        group.add(puff);
      }
    } else {
      // Dried eucalyptus discs along upper stem
      for (let t = 0.45; t <= 0.98; t += 0.13) {
        const pt = curve.getPoint(t);
        [-1, 1].forEach((side) => {
          const leaf = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 10), eucalyptusMat);
          leaf.position.set(pt.x + side * 0.028, pt.y, pt.z + (side > 0 ? 0.01 : -0.01));
          leaf.rotation.set(0.6, side * 0.4, side * 0.5);
          group.add(leaf);
        });
      }
    }
  });

  return enableShadows(group);
}

/**
 * 7. Figur / siluet miniatur pasangan berdiri berdampingan (sisi kanan depan rak)
 */
export function createCoupleFigurines() {
  const group = new THREE.Group();
  group.name = 'Miniature_CoupleFigurines';

  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xd8c3a5,
    roughness: 0.62,
    metalness: 0.05,
  });
  const figureAMat = new THREE.MeshStandardMaterial({
    color: 0x3b3532,
    roughness: 0.55,
    metalness: 0.08,
  });
  const figureBMat = new THREE.MeshStandardMaterial({
    color: 0x5c473b,
    roughness: 0.52,
    metalness: 0.08,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe9d2bd,
    roughness: 0.65,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xd7b377,
    roughness: 0.42,
    metalness: 0.45,
  });

  // Slim oval display base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.028, 24), plinthMat);
  plinth.scale.set(1.25, 1, 0.78);
  plinth.position.y = 0.014;
  group.add(plinth);

  // Person 1 (left, slightly taller)
  const p1 = new THREE.Group();
  p1.position.set(-0.085, 0.028, 0);
  p1.rotation.y = 0.14;

  // Legs
  [-0.028, 0.028].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.017, 0.25, 10), figureAMat);
    leg.position.set(lx, 0.125, 0);
    p1.add(leg);
  });

  // Tailored coat/torso
  const torso1 = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.068, 0.28, 16), figureAMat);
  torso1.scale.set(1.15, 1, 0.78);
  torso1.position.y = 0.36;
  p1.add(torso1);

  // Head
  const head1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 16), skinMat);
  head1.position.y = 0.565;
  p1.add(head1);

  // Stylized hair cap
  const hair1 = new THREE.Mesh(
    new THREE.SphereGeometry(0.058, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    figureAMat
  );
  hair1.position.set(0, 0.575, -0.006);
  p1.add(hair1);

  // Inner arm reaching gently toward partner
  const arm1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.15, 6, 10), figureAMat);
  arm1.position.set(0.072, 0.36, 0.015);
  arm1.rotation.z = 0.22;
  p1.add(arm1);

  group.add(p1);

  // Person 2 (right, slightly shorter, warm flowing dress silhouette)
  const p2 = new THREE.Group();
  p2.position.set(0.082, 0.028, 0.01);
  p2.rotation.y = -0.18;

  // Flowing dress cone
  const dress = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.095, 0.44, 18), figureBMat);
  dress.scale.set(1.05, 1, 0.84);
  dress.position.y = 0.22;
  p2.add(dress);

  // Delicate golden belt accent
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.008, 8, 18), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.32;
  p2.add(belt);

  // Head tilted warmly toward partner
  const head2 = new THREE.Mesh(new THREE.SphereGeometry(0.051, 18, 16), skinMat);
  head2.position.set(-0.006, 0.505, 0);
  p2.add(head2);

  // Hair + soft low bun
  const hair2 = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64),
    figureAMat
  );
  hair2.position.set(-0.004, 0.514, -0.008);
  p2.add(hair2);

  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), figureAMat);
  bun.position.set(0.015, 0.495, -0.052);
  p2.add(bun);

  // Inner arm meeting partner's hand
  const arm2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.14, 6, 10), figureBMat);
  arm2.position.set(-0.068, 0.34, 0.015);
  arm2.rotation.z = -0.25;
  p2.add(arm2);

  group.add(p2);

  return enableShadows(group);
}

/**
 * Susun seluruh miniatur dekoratif secara rapi di lantai rak bagian bawah.
 */
export function createMiniatures(boxMetrics) {
  const { shelfY } = boxMetrics;
  const miniaturesGroup = new THREE.Group();
  miniaturesGroup.name = 'ShelfMiniatures';

  // --- TENGAH ---
  const dresser = createWoodenDresser();
  dresser.position.set(0.0, shelfY, -0.22);
  miniaturesGroup.add(dresser);

  const capybara = createCapybaraCharacter();
  // Dresser total height = legH(0.1) + bodyH(0.52) + topSlab(0.04) = 0.66
  capybara.position.set(-0.2, shelfY + 0.66, -0.2);
  capybara.rotation.y = 0.12;
  miniaturesGroup.add(capybara);

  const pinkBunny = createPinkBunnyCharacter();
  pinkBunny.position.set(0.2, shelfY + 0.66, -0.2);
  pinkBunny.rotation.y = -0.12;
  miniaturesGroup.add(pinkBunny);

  // Invisible hit-box meshes agar kapibara & kelinci pink mudah di-hover dan diklik
  const capyHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.42, 0.28),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  capyHit.position.set(0, 0.2, 0);
  capyHit.userData = { isCharacter: true, characterIndex: 0, characterId: 'capybara' };
  capybara.add(capyHit);

  const bunnyHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.5, 0.28),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bunnyHit.position.set(0, 0.24, 0);
  bunnyHit.userData = { isCharacter: true, characterIndex: 1, characterId: 'pink-bunny' };
  pinkBunny.add(bunnyHit);

  const interactiveCharacters = [
    {
      index: 0,
      id: 'capybara',
      group: capybara,
      centerOffsetY: 0.2,
      hitMesh: capyHit,
    },
    {
      index: 1,
      id: 'pink-bunny',
      group: pinkBunny,
      centerOffsetY: 0.23,
      hitMesh: bunnyHit,
    },
  ];
  const interactiveCharacterMeshes = [capyHit, bunnyHit];

  let hoveredCharacterIndex = -1;

  function setHoveredCharacter(nextIndex) {
    if (nextIndex === hoveredCharacterIndex) return;

    if (hoveredCharacterIndex >= 0 && interactiveCharacters[hoveredCharacterIndex]) {
      const prev = interactiveCharacters[hoveredCharacterIndex];
      gsap.to(prev.group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: true,
      });
    }

    hoveredCharacterIndex = nextIndex;

    if (hoveredCharacterIndex >= 0 && interactiveCharacters[hoveredCharacterIndex]) {
      const curr = interactiveCharacters[hoveredCharacterIndex];
      gsap.to(curr.group.scale, {
        x: 1.09,
        y: 1.09,
        z: 1.09,
        duration: 0.35,
        ease: 'back.out(2)',
        overwrite: true,
      });
    }
  }

  const leftChair = createLeatherArmchair();
  leftChair.position.set(-0.96, shelfY, -0.06);
  leftChair.rotation.y = 0.26;
  miniaturesGroup.add(leftChair);

  const rightChair = createLeatherArmchair();
  rightChair.position.set(0.96, shelfY, -0.06);
  rightChair.rotation.y = -0.26;
  miniaturesGroup.add(rightChair);

  // --- KIRI ---
  const bookStack = createBookStack();
  bookStack.position.set(-1.86, shelfY, 0.12);
  bookStack.rotation.y = 0.14;
  miniaturesGroup.add(bookStack);

  const camera = createVintageCamera();
  camera.position.set(-1.86, shelfY + bookStack.userData.stackTopY, 0.12);
  camera.rotation.y = 0.32;
  miniaturesGroup.add(camera);

  const leftPlant = createDriedPlantPot('left');
  leftPlant.position.set(-2.58, shelfY, -0.2);
  miniaturesGroup.add(leftPlant);

  // --- KANAN ---
  const rightPlant = createDriedPlantPot('right');
  rightPlant.position.set(2.58, shelfY, -0.2);
  miniaturesGroup.add(rightPlant);

  const couple = createCoupleFigurines();
  couple.position.set(1.82, shelfY, 0.18);
  couple.rotation.y = -0.18;
  miniaturesGroup.add(couple);

  return {
    group: miniaturesGroup,
    interactiveCharacters,
    interactiveCharacterMeshes,
    setHoveredCharacter,
    parts: {
      dresser,
      capybara,
      pinkBunny,
      leftChair,
      rightChair,
      bookStack,
      camera,
      leftPlant,
      rightPlant,
      couple,
    },
  };
}
