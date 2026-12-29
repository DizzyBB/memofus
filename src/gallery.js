import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Tata letak 7 bingkai foto di dinding wallpaper:
 * - Index 0: 1 bingkai vertikal besar tepat di tengah
 * - Index 1-3: 3 bingkai di kiri (1 sedang paling kiri, 2 kecil bertumpuk di sebelahnya)
 * - Index 4-6: 3 bingkai di kanan (1 horizontal di atas, 2 kecil sejajar di bawahnya)
 */
const FRAME_LAYOUT = [
  { x: 0.0, y: 0.56, w: 1.38, h: 1.82, style: 'gold' },
  { x: -2.2, y: 0.54, w: 0.96, h: 1.24, style: 'black' },
  { x: -1.2, y: 1.01, w: 0.78, h: 0.76, style: 'gold' },
  { x: -1.2, y: 0.07, w: 0.78, h: 0.8, style: 'black' },
  { x: 1.75, y: 1.03, w: 1.8, h: 0.86, style: 'black' },
  { x: 1.26, y: 0.06, w: 0.82, h: 0.8, style: 'gold' },
  { x: 2.24, y: 0.06, w: 0.82, h: 0.8, style: 'black' },
];

/**
 * Buat ilustrasi kanvas estetik untuk placeholder foto agar langsung tampil indah tanpa broken image.
 */
function createAestheticPlaceholderTexture(photo, aspect) {
  const width = aspect >= 1 ? 768 : 576;
  const height = Math.round(width / aspect);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const theme = photo.placeholderTheme || 'sunset-coast';

  const drawCoupleSilhouette = (cx, baseY, scale = 1, color = '#2a1f1d') => {
    ctx.save();
    ctx.translate(cx, baseY);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;

    // Person 1 (slightly taller, left)
    ctx.beginPath();
    ctx.arc(-18, -88, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.quadraticCurveTo(-34, -68, -18, -72);
    ctx.quadraticCurveTo(-2, -68, 0, 0);
    ctx.closePath();
    ctx.fill();

    // Person 2 (right, leaning slightly closer)
    ctx.beginPath();
    ctx.arc(16, -78, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(2, -62, 16, -64);
    ctx.quadraticCurveTo(32, -60, 36, 0);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  };

  if (theme === 'sunset-coast') {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.68);
    sky.addColorStop(0, '#5a6a8c');
    sky.addColorStop(0.45, '#d98a6c');
    sky.addColorStop(0.85, '#f4c183');
    sky.addColorStop(1, '#fbe2b4');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Warm sun glow
    const sun = ctx.createRadialGradient(
      width * 0.52,
      height * 0.56,
      10,
      width * 0.52,
      height * 0.56,
      width * 0.34
    );
    sun.addColorStop(0, 'rgba(255, 248, 224, 0.96)');
    sun.addColorStop(0.35, 'rgba(255, 210, 145, 0.55)');
    sun.addColorStop(1, 'rgba(255, 180, 120, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);

    // Calm ocean
    const sea = ctx.createLinearGradient(0, height * 0.62, 0, height);
    sea.addColorStop(0, '#c27b67');
    sea.addColorStop(0.45, '#68596d');
    sea.addColorStop(1, '#3b3240');
    ctx.fillStyle = sea;
    ctx.fillRect(0, height * 0.62, width, height * 0.38);

    // Sun shimmer on water
    ctx.fillStyle = 'rgba(255, 228, 175, 0.45)';
    for (let i = 0; i < 16; i++) {
      const y = height * 0.64 + i * (height * 0.018);
      const w = Math.max(24, width * 0.24 - i * 8);
      ctx.fillRect(width * 0.52 - w / 2 + Math.sin(i * 2) * 8, y, w, 3.5);
    }

    // Shoreline & couple silhouette
    ctx.fillStyle = '#2d2224';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.86);
    ctx.quadraticCurveTo(width * 0.5, height * 0.8, width, height * 0.88);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    drawCoupleSilhouette(width * 0.5, height * 0.88, width / 420, '#23191b');
  } else if (theme === 'cozy-cafe') {
    const bg = ctx.createLinearGradient(0, 0, width, height);
    bg.addColorStop(0, '#3e2d24');
    bg.addColorStop(0.55, '#6e4f3a');
    bg.addColorStop(1, '#b6895b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Warm window glow
    const win = ctx.createRadialGradient(
      width * 0.3,
      height * 0.3,
      20,
      width * 0.3,
      height * 0.3,
      width * 0.6
    );
    win.addColorStop(0, 'rgba(255, 232, 186, 0.55)');
    win.addColorStop(1, 'rgba(255, 200, 140, 0)');
    ctx.fillStyle = win;
    ctx.fillRect(0, 0, width, height);

    // Wooden table
    ctx.fillStyle = '#533524';
    ctx.fillRect(0, height * 0.68, width, height * 0.32);

    // Two latte cups
    const drawCup = (cx, cy, r) => {
      ctx.fillStyle = '#efe5d6';
      ctx.beginPath();
      ctx.roundRect(cx - r, cy - r * 0.9, r * 2, r * 1.45, [4, 4, r * 0.55, r * 0.55]);
      ctx.fill();
      ctx.strokeStyle = '#efe5d6';
      ctx.lineWidth = r * 0.18;
      ctx.beginPath();
      ctx.arc(cx + r * 0.95, cy - r * 0.2, r * 0.36, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      // Steam wisps
      ctx.strokeStyle = 'rgba(255, 246, 230, 0.45)';
      ctx.lineWidth = 3;
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(cx + s * r * 0.35, cy - r * 1.05);
        ctx.quadraticCurveTo(
          cx + s * r * 0.35 - 10,
          cy - r * 1.7,
          cx + s * r * 0.35 + 8,
          cy - r * 2.2
        );
        ctx.stroke();
      }
    };
    drawCup(width * 0.36, height * 0.69, width * 0.11);
    drawCup(width * 0.64, height * 0.72, width * 0.105);
  } else if (theme === 'autumn-walk') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#f3d7a8');
    bg.addColorStop(0.55, '#d98c54');
    bg.addColorStop(1, '#7c4328');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Path perspective
    ctx.fillStyle = '#c49d74';
    ctx.beginPath();
    ctx.moveTo(width * 0.43, height * 0.52);
    ctx.lineTo(width * 0.57, height * 0.52);
    ctx.lineTo(width * 0.85, height);
    ctx.lineTo(width * 0.15, height);
    ctx.closePath();
    ctx.fill();

    // Autumn trees canopy blobs
    const colors = ['#c85a32', '#e0913c', '#a93f28', '#eab458'];
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = 0.78;
      const side = i % 2 === 0 ? 0.18 : 0.82;
      const x = width * (side + (Math.random() - 0.5) * 0.35);
      const y = height * (0.12 + Math.random() * 0.45);
      ctx.beginPath();
      ctx.arc(x, y, width * (0.09 + Math.random() * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    drawCoupleSilhouette(width * 0.5, height * 0.86, width / 560, '#3a1f16');
  } else if (theme === 'rainy-lights') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#182130');
    bg.addColorStop(0.58, '#283247');
    bg.addColorStop(1, '#151923');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Bokeh city lights
    const bokehColors = [
      'rgba(255, 206, 134, 0.55)',
      'rgba(244, 146, 118, 0.48)',
      'rgba(154, 204, 232, 0.42)',
      'rgba(255, 240, 198, 0.55)',
    ];
    for (let i = 0; i < 28; i++) {
      const bx = Math.random() * width;
      const by = height * (0.12 + Math.random() * 0.56);
      const r = 14 + Math.random() * 34;
      ctx.fillStyle = bokehColors[i % bokehColors.length];
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wet street reflections
    ctx.fillStyle = 'rgba(255, 210, 145, 0.22)';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(
        width * (0.12 + i * 0.07),
        height * 0.68,
        14 + (i % 3) * 8,
        height * 0.28
      );
    }

    // Shared umbrella silhouette
    ctx.fillStyle = '#12151f';
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.66, width * 0.18, Math.PI, 0);
    ctx.fill();
    drawCoupleSilhouette(width * 0.5, height * 0.92, width / 540, '#12151f');
  } else if (theme === 'hill-picnic') {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.62);
    sky.addColorStop(0, '#78a5c8');
    sky.addColorStop(0.7, '#bad7e4');
    sky.addColorStop(1, '#f3ebd8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Soft puffy clouds
    ctx.fillStyle = 'rgba(255, 252, 245, 0.85)';
    const drawCloud = (cx, cy, s) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 26 * s, 0, Math.PI * 2);
      ctx.arc(cx + 26 * s, cy - 8 * s, 30 * s, 0, Math.PI * 2);
      ctx.arc(cx + 56 * s, cy, 24 * s, 0, Math.PI * 2);
      ctx.fill();
    };
    drawCloud(width * 0.22, height * 0.24, 1.0);
    drawCloud(width * 0.68, height * 0.28, 1.15);

    // Rolling hills
    ctx.fillStyle = '#8aa878';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.6);
    ctx.quadraticCurveTo(width * 0.35, height * 0.45, width * 0.72, height * 0.62);
    ctx.lineTo(width, height * 0.56);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#68885c';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.72);
    ctx.quadraticCurveTo(width * 0.55, height * 0.58, width, height * 0.74);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Picnic blanket
    ctx.fillStyle = '#d97e6a';
    ctx.beginPath();
    ctx.moveTo(width * 0.34, height * 0.78);
    ctx.lineTo(width * 0.66, height * 0.78);
    ctx.lineTo(width * 0.74, height * 0.92);
    ctx.lineTo(width * 0.26, height * 0.92);
    ctx.closePath();
    ctx.fill();
  } else if (theme === 'starry-night') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#0f1629');
    bg.addColorStop(0.65, '#222d4c');
    bg.addColorStop(1, '#3b4363');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Milky Way gentle band
    ctx.save();
    ctx.translate(width * 0.5, height * 0.4);
    ctx.rotate(-0.35);
    const mw = ctx.createRadialGradient(0, 0, 10, 0, 0, width * 0.48);
    mw.addColorStop(0, 'rgba(195, 212, 255, 0.22)');
    mw.addColorStop(1, 'rgba(150, 170, 230, 0)');
    ctx.fillStyle = mw;
    ctx.scale(1.6, 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, width * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling stars
    for (let i = 0; i < 85; i++) {
      const sx = Math.random() * width;
      const sy = Math.random() * height * 0.72;
      const sr = 0.8 + Math.random() * 2.2;
      ctx.fillStyle = `rgba(255, 248, 224, ${0.4 + Math.random() * 0.6})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent moon
    ctx.fillStyle = '#fce9bc';
    ctx.beginPath();
    ctx.arc(width * 0.74, height * 0.22, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#141c33';
    ctx.beginPath();
    ctx.arc(width * 0.765, height * 0.2, 23, 0, Math.PI * 2);
    ctx.fill();

    // Hill & couple looking up
    ctx.fillStyle = '#111521';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.82);
    ctx.quadraticCurveTo(width * 0.5, height * 0.72, width, height * 0.85);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
    drawCoupleSilhouette(width * 0.46, height * 0.82, width / 580, '#0a0d16');
  } else {
    // 'warm-home'
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#f3dfd0');
    bg.addColorStop(0.55, '#d8b498');
    bg.addColorStop(1, '#8c664e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Sunlight beam through window
    ctx.fillStyle = 'rgba(255, 248, 232, 0.32)';
    ctx.beginPath();
    ctx.moveTo(width * 0.12, 0);
    ctx.lineTo(width * 0.48, 0);
    ctx.lineTo(width * 0.88, height);
    ctx.lineTo(width * 0.42, height);
    ctx.closePath();
    ctx.fill();

    // Warm arched doorway / window frame
    ctx.strokeStyle = 'rgba(110, 76, 52, 0.35)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.48, width * 0.26, Math.PI, 0);
    ctx.lineTo(width * 0.76, height * 0.82);
    ctx.lineTo(width * 0.24, height * 0.82);
    ctx.closePath();
    ctx.stroke();

    // Heart-like warm glow center
    const glow = ctx.createRadialGradient(
      width * 0.5,
      height * 0.54,
      10,
      width * 0.5,
      height * 0.54,
      width * 0.28
    );
    glow.addColorStop(0, 'rgba(255, 240, 208, 0.8)');
    glow.addColorStop(1, 'rgba(255, 210, 165, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    drawCoupleSilhouette(width * 0.5, height * 0.84, width / 520, '#4d3629');
  }

  // Subtle vintage warm vignette & fine film grain
  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    width * 0.25,
    width / 2,
    height / 2,
    Math.max(width, height) * 0.72
  );
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(28, 18, 10, 0.3)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = 'rgba(255, 245, 230, 0.045)';
  for (let i = 0; i < 1400; i++) {
    ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Bangun 7 bingkai foto 3D interaktif menempel di dinding wallpaper.
 */
export function createGallery(config, boxMetrics) {
  const { innerBackZ } = boxMetrics;
  const galleryGroup = new THREE.Group();
  galleryGroup.name = 'PhotoGallery';

  const textureLoader = new THREE.TextureLoader();
  const frameEntries = [];
  const interactiveMeshes = [];

  const matboardMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2e8,
    roughness: 0.9,
    metalness: 0.0,
  });

  const frameBackMat = new THREE.MeshStandardMaterial({
    color: 0x26211d,
    roughness: 0.85,
  });

  const photos = config.photos.slice(0, FRAME_LAYOUT.length);

  photos.forEach((photo, index) => {
    const slot = FRAME_LAYOUT[index];
    const frameGroup = new THREE.Group();
    frameGroup.name = `PhotoFrame_${photo.id}`;

    const baseZ = innerBackZ + 0.015;
    frameGroup.position.set(slot.x, slot.y, baseZ);

    const frameDepth = 0.068;
    const borderWidth = 0.046;
    const matPadding = Math.min(slot.w, slot.h) * 0.11;
    const innerW = slot.w - borderWidth * 2;
    const innerH = slot.h - borderWidth * 2;
    const photoW = innerW - matPadding * 2;
    const photoH = innerH - matPadding * 2;

    const isGold = slot.style === 'gold';
    const frameMat = new THREE.MeshStandardMaterial({
      color: isGold ? 0xc8a464 : 0x221e1b,
      roughness: isGold ? 0.34 : 0.45,
      metalness: isGold ? 0.72 : 0.25,
      emissive: new THREE.Color(isGold ? 0x5c4218 : 0x3b2c1a),
      emissiveIntensity: 0.0,
    });

    // Subtle inner gold hairline trim for black frames
    const filletMat = new THREE.MeshStandardMaterial({
      color: 0xd0ae70,
      roughness: 0.35,
      metalness: 0.7,
    });

    // Frame backing
    const backing = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w - 0.01, slot.h - 0.01, 0.02),
      frameBackMat
    );
    backing.position.z = 0.01;
    backing.castShadow = true;
    backing.receiveShadow = true;
    frameGroup.add(backing);

    // 4 outer frame molding bars
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w, borderWidth, frameDepth),
      frameMat
    );
    topBar.position.set(0, slot.h / 2 - borderWidth / 2, frameDepth / 2);
    topBar.castShadow = true;
    topBar.receiveShadow = true;

    const bottomBar = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w, borderWidth, frameDepth),
      frameMat
    );
    bottomBar.position.set(0, -slot.h / 2 + borderWidth / 2, frameDepth / 2);
    bottomBar.castShadow = true;
    bottomBar.receiveShadow = true;

    const leftBar = new THREE.Mesh(
      new THREE.BoxGeometry(borderWidth, innerH, frameDepth),
      frameMat
    );
    leftBar.position.set(-slot.w / 2 + borderWidth / 2, 0, frameDepth / 2);
    leftBar.castShadow = true;
    leftBar.receiveShadow = true;

    const rightBar = new THREE.Mesh(
      new THREE.BoxGeometry(borderWidth, innerH, frameDepth),
      frameMat
    );
    rightBar.position.set(slot.w / 2 - borderWidth / 2, 0, frameDepth / 2);
    rightBar.castShadow = true;
    rightBar.receiveShadow = true;

    frameGroup.add(topBar, bottomBar, leftBar, rightBar);

    // Fine gold inner fillet on black frames
    if (!isGold) {
      const fThick = 0.011;
      const fZ = 0.036;
      const fTop = new THREE.Mesh(new THREE.BoxGeometry(innerW, fThick, 0.014), filletMat);
      fTop.position.set(0, innerH / 2 - fThick / 2, fZ);
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(innerW, fThick, 0.014), filletMat);
      fBot.position.set(0, -innerH / 2 + fThick / 2, fZ);
      const fLeft = new THREE.Mesh(new THREE.BoxGeometry(fThick, innerH, 0.014), filletMat);
      fLeft.position.set(-innerW / 2 + fThick / 2, 0, fZ);
      const fRight = new THREE.Mesh(new THREE.BoxGeometry(fThick, innerH, 0.014), filletMat);
      fRight.position.set(innerW / 2 - fThick / 2, 0, fZ);
      frameGroup.add(fTop, fBot, fLeft, fRight);
    }

    // White matboard inside frame
    const matboard = new THREE.Mesh(
      new THREE.PlaneGeometry(innerW - 0.004, innerH - 0.004),
      matboardMat
    );
    matboard.position.z = 0.024;
    matboard.receiveShadow = true;
    frameGroup.add(matboard);

    // Photo surface with placeholder canvas (or real image if imageUrl provided)
    const fallbackTex = createAestheticPlaceholderTexture(photo, photoW / photoH);
    const photoMat = new THREE.MeshStandardMaterial({
      map: fallbackTex,
      roughness: 0.42,
      metalness: 0.03,
      emissive: new THREE.Color(0xfff0d4),
      emissiveIntensity: 0.0,
    });

    const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(photoW, photoH), photoMat);
    photoMesh.position.z = 0.028;
    photoMesh.receiveShadow = true;
    frameGroup.add(photoMesh);

    // Invisible clean hit target covering the full frame face for smooth raycasting
    const hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(slot.w, slot.h, frameDepth + 0.02),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.z = frameDepth / 2;
    hitMesh.userData = {
      isPhotoFrame: true,
      photoIndex: index,
      photoData: photo,
    };
    frameGroup.add(hitMesh);
    interactiveMeshes.push(hitMesh);

    galleryGroup.add(frameGroup);

    const entry = {
      index,
      photo: { ...photo },
      defaultPhoto: { ...photo },
      slot,
      photoW,
      photoH,
      group: frameGroup,
      baseZ,
      frameMat,
      photoMat,
      hitMesh,
      fallbackTex,
      customImageSrc: '',
    };

    frameEntries.push(entry);

    if (photo.imageUrl && photo.imageUrl.trim() !== '') {
      applyImageToEntry(entry, photo.imageUrl);
    }
  });

  function applyCoverFit(texture, frameAspect) {
    const img = texture.image;
    if (!img || !img.width || !img.height) return;
    const imgAspect = img.width / img.height;
    if (imgAspect > frameAspect) {
      const scaleX = frameAspect / imgAspect;
      texture.repeat.set(scaleX, 1);
      texture.offset.set((1 - scaleX) / 2, 0);
    } else {
      const scaleY = imgAspect / frameAspect;
      texture.repeat.set(1, scaleY);
      texture.offset.set(0, (1 - scaleY) / 2);
    }
  }

  function applyImageToEntry(entry, imageSrc) {
    return new Promise((resolve) => {
      if (!imageSrc || imageSrc.trim() === '') {
        if (entry.photoMat.map && entry.photoMat.map !== entry.fallbackTex) {
          entry.photoMat.map.dispose();
        }
        entry.photoMat.map = entry.fallbackTex;
        entry.photoMat.needsUpdate = true;
        entry.customImageSrc = '';
        resolve(false);
        return;
      }

      textureLoader.load(
        imageSrc,
        (loadedTex) => {
          loadedTex.colorSpace = THREE.SRGBColorSpace;
          loadedTex.anisotropy = 4;
          applyCoverFit(loadedTex, entry.photoW / entry.photoH);

          if (entry.photoMat.map && entry.photoMat.map !== entry.fallbackTex) {
            entry.photoMat.map.dispose();
          }
          entry.photoMat.map = loadedTex;
          entry.photoMat.needsUpdate = true;
          entry.customImageSrc = imageSrc;
          resolve(true);
        },
        undefined,
        () => {
          resolve(false);
        }
      );
    });
  }

  function updatePhotoTexture(index, imageSrc) {
    const entry = frameEntries[index];
    if (!entry) return Promise.resolve(false);
    entry.photo.imageUrl = imageSrc;
    return applyImageToEntry(entry, imageSrc);
  }

  function updatePhotoMeta(index, partialMeta) {
    const entry = frameEntries[index];
    if (!entry) return;
    if (partialMeta.title !== undefined) entry.photo.title = partialMeta.title;
    if (partialMeta.date !== undefined) entry.photo.date = partialMeta.date;
    if (partialMeta.caption !== undefined) entry.photo.caption = partialMeta.caption;
  }

  function resetPhotoSlot(index) {
    const entry = frameEntries[index];
    if (!entry) return Promise.resolve(false);
    entry.photo = { ...entry.defaultPhoto };
    if (entry.defaultPhoto.imageUrl && entry.defaultPhoto.imageUrl.trim() !== '') {
      return applyImageToEntry(entry, entry.defaultPhoto.imageUrl);
    }
    return applyImageToEntry(entry, '');
  }

  function getSlotPreviewSrc(index) {
    const entry = frameEntries[index];
    if (!entry) return '';
    if (entry.customImageSrc) return entry.customImageSrc;
    if (entry.fallbackTex && entry.fallbackTex.image && entry.fallbackTex.image.toDataURL) {
      return entry.fallbackTex.image.toDataURL('image/jpeg', 0.72);
    }
    return '';
  }

  let hoveredIndex = -1;

  /**
   * Animasi hover (sedikit membesar & berkilau hangat).
   */
  function setHoveredIndex(nextIndex) {
    if (nextIndex === hoveredIndex) return;

    if (hoveredIndex >= 0 && frameEntries[hoveredIndex]) {
      const prev = frameEntries[hoveredIndex];
      gsap.to(prev.group.scale, {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(prev.group.position, {
        z: prev.baseZ,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(prev.frameMat, {
        emissiveIntensity: 0.0,
        duration: 0.3,
        overwrite: true,
      });
      gsap.to(prev.photoMat, {
        emissiveIntensity: 0.0,
        duration: 0.3,
        overwrite: true,
      });
    }

    hoveredIndex = nextIndex;

    if (hoveredIndex >= 0 && frameEntries[hoveredIndex]) {
      const curr = frameEntries[hoveredIndex];
      gsap.to(curr.group.scale, {
        x: 1.045,
        y: 1.045,
        z: 1.045,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(curr.group.position, {
        z: curr.baseZ + 0.028,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: true,
      });
      gsap.to(curr.frameMat, {
        emissiveIntensity: 0.45,
        duration: 0.3,
        overwrite: true,
      });
      gsap.to(curr.photoMat, {
        emissiveIntensity: 0.09,
        duration: 0.3,
        overwrite: true,
      });
    }
  }

  return {
    group: galleryGroup,
    frames: frameEntries,
    interactiveMeshes,
    setHoveredIndex,
    updatePhotoTexture,
    updatePhotoMeta,
    resetPhotoSlot,
    getSlotPreviewSrc,
  };
}
