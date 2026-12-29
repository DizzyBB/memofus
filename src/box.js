import * as THREE from 'three';

/**
 * Helper: Buat tekstur serat kayu natural hangat (warm oak / beige wood) secara prosedural.
 */
function createWoodTexture(baseHex = '#cfa982', grainHex = '#a87d55', horizontal = true) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle tonal bands
  const grad = horizontal
    ? ctx.createLinearGradient(0, 0, 0, canvas.height)
    : ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, 'rgba(255, 245, 230, 0.14)');
  grad.addColorStop(0.45, 'rgba(130, 90, 50, 0.08)');
  grad.addColorStop(0.75, 'rgba(255, 245, 230, 0.1)');
  grad.addColorStop(1, 'rgba(110, 75, 42, 0.12)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine organic wood grain lines
  ctx.strokeStyle = grainHex;
  for (let i = 0; i < 140; i++) {
    ctx.globalAlpha = 0.06 + Math.random() * 0.14;
    ctx.lineWidth = 0.7 + Math.random() * 2.2;
    ctx.beginPath();
    const pos = Math.random() * 512;
    const waveAmp = 2 + Math.random() * 7;
    const waveFreq = 0.008 + Math.random() * 0.014;
    const phase = Math.random() * Math.PI * 2;

    if (horizontal) {
      ctx.moveTo(0, pos);
      for (let x = 0; x <= 512; x += 16) {
        ctx.lineTo(x, pos + Math.sin(x * waveFreq + phase) * waveAmp);
      }
    } else {
      ctx.moveTo(pos, 0);
      for (let y = 0; y <= 512; y += 16) {
        ctx.lineTo(pos + Math.sin(y * waveFreq + phase) * waveAmp, y);
      }
    }
    ctx.stroke();
  }

  // Subtle wood pores
  ctx.globalAlpha = 0.05;
  ctx.fillStyle = '#5a3a1e';
  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 6 + Math.random() * 18;
    if (horizontal) {
      ctx.fillRect(x, y, len, 1.1);
    } else {
      ctx.fillRect(x, y, 1.1, len);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Helper: Buat tekstur wallpaper bermotif floral vintage lembut.
 */
function createFloralWallpaperTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Soft warm cream-sage vintage paper base
  ctx.fillStyle = '#efe8db';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven linen paper texture
  ctx.fillStyle = 'rgba(155, 138, 118, 0.05)';
  for (let y = 0; y < 512; y += 4) {
    ctx.fillRect(0, y, 512, 1);
  }
  for (let x = 0; x < 512; x += 6) {
    ctx.fillRect(x, 0, 1, 512);
  }

  // Faint vertical damask stripe
  ctx.fillStyle = 'rgba(198, 184, 162, 0.14)';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 20, 512);
  }

  // Draw repeating delicate vintage botanicals (tileable 2x2 grid)
  const drawFlowerCluster = (cx, cy, scale = 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Delicate vine stem
    ctx.strokeStyle = 'rgba(126, 140, 112, 0.42)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 38);
    ctx.bezierCurveTo(-14, 14, 16, -12, 2, -40);
    ctx.stroke();

    // Small leaves
    const drawLeaf = (lx, ly, angle, rx, ry) => {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(angle);
      ctx.fillStyle = 'rgba(135, 150, 118, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawLeaf(-14, 12, -0.65, 11, 4.5);
    drawLeaf(13, -4, 0.55, 11, 4.5);
    drawLeaf(-11, -22, -0.5, 9, 4);

    // Soft muted rose/cream blossom
    const drawBlossom = (bx, by, radius, petalColor) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = petalColor;
      for (let p = 0; p < 5; p++) {
        const a = (p * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(a) * radius * 0.55,
          Math.sin(a) * radius * 0.55,
          radius * 0.52,
          radius * 0.38,
          a,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(214, 174, 114, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    drawBlossom(2, -38, 12, 'rgba(208, 156, 146, 0.42)');
    drawBlossom(-16, -6, 9, 'rgba(222, 186, 154, 0.45)');
    drawBlossom(15, 18, 8, 'rgba(208, 156, 146, 0.36)');

    // Tiny accent dots
    ctx.fillStyle = 'rgba(182, 148, 120, 0.32)';
    ctx.beginPath();
    ctx.arc(22, -26, 2.3, 0, Math.PI * 2);
    ctx.arc(-22, 26, 2.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  const positions = [
    [64, 64],
    [192, 64],
    [320, 64],
    [448, 64],
    [128, 192],
    [256, 192],
    [384, 192],
    [0, 192],
    [512, 192],
    [64, 320],
    [192, 320],
    [320, 320],
    [448, 320],
    [128, 448],
    [256, 448],
    [384, 448],
    [0, 448],
    [512, 448],
  ];

  positions.forEach(([x, y], idx) => {
    drawFlowerCluster(x, y, idx % 2 === 0 ? 0.95 : 0.84);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.4, 1.35);
  texture.anisotropy = 4;
  return texture;
}

/**
 * Helper: Tekstur lantai karpet krem berpola halus.
 */
function createCarpetFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#e6dac8';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle woven diamond / herringbone rug pattern
  ctx.strokeStyle = 'rgba(155, 134, 108, 0.18)';
  ctx.lineWidth = 1.5;
  const step = 32;
  for (let y = -step; y <= 512 + step; y += step) {
    for (let x = -step; x <= 512 + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, y - step / 2);
      ctx.lineTo(x + step / 2, y);
      ctx.lineTo(x, y + step / 2);
      ctx.lineTo(x - step / 2, y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // Soft fiber noise
  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      i % 2 === 0 ? 'rgba(255, 250, 242, 0.16)' : 'rgba(130, 110, 88, 0.1)';
    ctx.fillRect(x, y, 2, 1.5);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.2, 1.1);
  texture.anisotropy = 4;
  return texture;
}

/**
 * Helper: Tekstur Canvas transparan untuk tulisan tangan (script) di kaca akrilik depan.
 */
function createGlassQuoteTexture(quoteText) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Soft white-gold etched calligraphy look
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 94px "Dancing Script", "Brush Script MT", "Segoe Script", cursive';

  // Subtle depth shadow behind etched text
  ctx.shadowColor = 'rgba(35, 24, 15, 0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = 'rgba(255, 250, 242, 0.94)';
  ctx.fillText(quoteText, canvas.width / 2, canvas.height / 2 - 4);

  // Delicate decorative flourish lines on each side
  const metrics = ctx.measureText(quoteText);
  const halfText = Math.min(metrics.width / 2 + 28, canvas.width / 2 - 90);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 244, 224, 0.55)';
  ctx.lineWidth = 2.5;

  // Left flourish
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - halfText - 70, canvas.height / 2 + 4);
  ctx.lineTo(canvas.width / 2 - halfText, canvas.height / 2 + 4);
  ctx.stroke();

  // Right flourish
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 + halfText, canvas.height / 2 + 4);
  ctx.lineTo(canvas.width / 2 + halfText + 70, canvas.height / 2 + 4);
  ctx.stroke();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Helper: Tekstur Canvas transparan untuk teks "MUSEUM OF US" di bingkai kayu bagian bawah.
 */
function createFrameTitleTexture(titleText) {
  const canvas = document.createElement('canvas');
  canvas.width = 1536;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 66px "Cormorant Garamond", Georgia, serif';

  const spacedText = titleText.split('').join(' ');

  // Slight engraved highlight + dark espresso ink
  ctx.fillStyle = 'rgba(255, 244, 226, 0.35)';
  ctx.fillText(spacedText, canvas.width / 2, canvas.height / 2 + 2);

  ctx.fillStyle = 'rgba(66, 44, 26, 0.88)';
  ctx.fillText(spacedText, canvas.width / 2, canvas.height / 2);

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Bangun keseluruhan struktur Shadow Box 3D.
 * Mengembalikan { group, metrics, refreshTextTextures }
 */
export function createShadowBox(config) {
  const { width: W, height: H, depth: D, frameThickness: T, wainscotingRatio } = config.box;

  const group = new THREE.Group();
  group.name = 'ShadowBox';

  const innerW = W - T * 2;
  const innerH = H - T * 2;
  const backThickness = 0.14;
  const innerBackZ = -D / 2 + backThickness;
  const floorY = -H / 2 + T;
  const ceilingY = H / 2 - T;
  const shelfY = floorY + 0.02; // di atas karpet tipis
  const frontGlassZ = D / 2 - 0.075;
  const wainscotingH = innerH * wainscotingRatio;
  const wainscotingTopY = floorY + wainscotingH;

  // Materials
  const woodTexH = createWoodTexture('#cfa87f', '#9c7149', true);
  const woodTexV = createWoodTexture('#cfa87f', '#9c7149', false);

  const woodMatH = new THREE.MeshStandardMaterial({
    map: woodTexH,
    roughness: 0.62,
    metalness: 0.04,
  });
  const woodMatV = new THREE.MeshStandardMaterial({
    map: woodTexV,
    roughness: 0.62,
    metalness: 0.04,
  });
  const innerWoodMat = new THREE.MeshStandardMaterial({
    color: '#dec3a3',
    map: woodTexH,
    roughness: 0.72,
    metalness: 0.02,
  });

  // 1. Bingkai Kayu Luar (Atas, Bawah, Kiri, Kanan)
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), woodMatH);
  topFrame.position.set(0, H / 2 - T / 2, 0);
  topFrame.castShadow = true;
  topFrame.receiveShadow = true;
  group.add(topFrame);

  const bottomFrame = new THREE.Mesh(new THREE.BoxGeometry(W, T, D), woodMatH);
  bottomFrame.position.set(0, -H / 2 + T / 2, 0);
  bottomFrame.castShadow = true;
  bottomFrame.receiveShadow = true;
  group.add(bottomFrame);

  const leftFrame = new THREE.Mesh(new THREE.BoxGeometry(T, innerH, D), woodMatV);
  leftFrame.position.set(-W / 2 + T / 2, 0, 0);
  leftFrame.castShadow = true;
  leftFrame.receiveShadow = true;
  group.add(leftFrame);

  const rightFrame = new THREE.Mesh(new THREE.BoxGeometry(T, innerH, D), woodMatV);
  rightFrame.position.set(W / 2 - T / 2, 0, 0);
  rightFrame.castShadow = true;
  rightFrame.receiveShadow = true;
  group.add(rightFrame);

  // Subtle decorative bevel trim around inner front opening
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#b88f64',
    roughness: 0.55,
    metalness: 0.05,
  });
  const trimDepth = 0.035;
  const trimThick = 0.03;
  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(innerW, trimThick, trimDepth), trimMat);
  topTrim.position.set(0, ceilingY - trimThick / 2, D / 2 - trimDepth / 2);
  group.add(topTrim);

  const bottomTrim = new THREE.Mesh(new THREE.BoxGeometry(innerW, trimThick, trimDepth), trimMat);
  bottomTrim.position.set(0, floorY + trimThick / 2, D / 2 - trimDepth / 2);
  group.add(bottomTrim);

  // 2. Papan Belakang Luar
  const backBoard = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.04, H - 0.04, backThickness),
    woodMatH
  );
  backBoard.position.set(0, 0, -D / 2 + backThickness / 2);
  backBoard.castShadow = true;
  backBoard.receiveShadow = true;
  group.add(backBoard);

  // Inner ceiling panel (warm matte cream-ivory so light bounces nicely)
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: '#f2eadc',
    roughness: 0.85,
    metalness: 0.0,
  });
  const ceilingPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(innerW, D - backThickness - 0.08),
    ceilingMat
  );
  ceilingPanel.rotation.x = Math.PI / 2;
  ceilingPanel.position.set(0, ceilingY - 0.004, (innerBackZ + frontGlassZ) / 2);
  ceilingPanel.receiveShadow = true;
  group.add(ceilingPanel);

  // Inner side wall lining (warm cream wallpaper tint on upper side walls)
  const sideWallMat = new THREE.MeshStandardMaterial({
    color: '#ece4d6',
    roughness: 0.88,
    metalness: 0.0,
  });
  const sideDepth = frontGlassZ - innerBackZ;
  const sideCenterZ = (innerBackZ + frontGlassZ) / 2;

  const leftInnerWall = new THREE.Mesh(new THREE.PlaneGeometry(sideDepth, innerH), sideWallMat);
  leftInnerWall.rotation.y = Math.PI / 2;
  leftInnerWall.position.set(-innerW / 2 + 0.004, 0, sideCenterZ);
  leftInnerWall.receiveShadow = true;
  group.add(leftInnerWall);

  const rightInnerWall = new THREE.Mesh(new THREE.PlaneGeometry(sideDepth, innerH), sideWallMat);
  rightInnerWall.rotation.y = -Math.PI / 2;
  rightInnerWall.position.set(innerW / 2 - 0.004, 0, sideCenterZ);
  rightInnerWall.receiveShadow = true;
  group.add(rightInnerWall);

  // 3. Dinding Belakang (Atas): Wallpaper Floral Vintage
  const upperWallH = innerH - wainscotingH;
  const wallpaperTex = createFloralWallpaperTexture();
  const wallpaperMat = new THREE.MeshStandardMaterial({
    map: wallpaperTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const wallpaperMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(innerW, upperWallH + 0.02),
    wallpaperMat
  );
  wallpaperMesh.position.set(0, wainscotingTopY + upperWallH / 2, innerBackZ + 0.005);
  wallpaperMesh.receiveShadow = true;
  group.add(wallpaperMesh);

  // 4. Dinding Belakang (Bawah): Panel Kayu Vertikal (Wainscoting) Krem / Putih Gading
  const wainscotingGroup = new THREE.Group();
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: '#f5efe4',
    roughness: 0.68,
    metalness: 0.02,
  });
  const grooveMat = new THREE.MeshStandardMaterial({
    color: '#dfd5c5',
    roughness: 0.82,
    metalness: 0.0,
  });

  // Base wainscoting backing
  const wainscotBack = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, wainscotingH, 0.026),
    ivoryMat
  );
  wainscotBack.position.set(0, floorY + wainscotingH / 2, innerBackZ + 0.013);
  wainscotBack.receiveShadow = true;
  wainscotingGroup.add(wainscotBack);

  // Vertical slatted panels for realistic depth
  const slatCount = 26;
  const slatPitch = innerW / slatCount;
  const slatW = slatPitch * 0.86;
  const slatGeo = new THREE.BoxGeometry(slatW, wainscotingH - 0.14, 0.014);
  for (let i = 0; i < slatCount; i++) {
    const x = -innerW / 2 + slatPitch * (i + 0.5);
    const slat = new THREE.Mesh(slatGeo, ivoryMat);
    slat.position.set(x, floorY + wainscotingH / 2, innerBackZ + 0.032);
    slat.castShadow = true;
    slat.receiveShadow = true;
    wainscotingGroup.add(slat);
  }

  // Chair rail molding (list horizontal atas wainscoting)
  const chairRail = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.068, 0.056),
    ivoryMat
  );
  chairRail.position.set(0, wainscotingTopY, innerBackZ + 0.028);
  chairRail.castShadow = true;
  chairRail.receiveShadow = true;
  wainscotingGroup.add(chairRail);

  const chairRailShadowLine = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.018, 0.044),
    grooveMat
  );
  chairRailShadowLine.position.set(0, wainscotingTopY - 0.042, innerBackZ + 0.022);
  wainscotingGroup.add(chairRailShadowLine);

  // Baseboard molding (list bawah)
  const baseboard = new THREE.Mesh(
    new THREE.BoxGeometry(innerW, 0.11, 0.052),
    ivoryMat
  );
  baseboard.position.set(0, floorY + 0.055, innerBackZ + 0.026);
  baseboard.receiveShadow = true;
  wainscotingGroup.add(baseboard);

  // Side wainscoting continuity on left and right inner walls
  const sideWainscotGeo = new THREE.BoxGeometry(0.026, wainscotingH, sideDepth);
  const leftWainscot = new THREE.Mesh(sideWainscotGeo, ivoryMat);
  leftWainscot.position.set(-innerW / 2 + 0.013, floorY + wainscotingH / 2, sideCenterZ);
  leftWainscot.receiveShadow = true;
  wainscotingGroup.add(leftWainscot);

  const rightWainscot = new THREE.Mesh(sideWainscotGeo, ivoryMat);
  rightWainscot.position.set(innerW / 2 - 0.013, floorY + wainscotingH / 2, sideCenterZ);
  rightWainscot.receiveShadow = true;
  wainscotingGroup.add(rightWainscot);

  const sideRailGeo = new THREE.BoxGeometry(0.048, 0.064, sideDepth);
  const leftRail = new THREE.Mesh(sideRailGeo, ivoryMat);
  leftRail.position.set(-innerW / 2 + 0.024, wainscotingTopY, sideCenterZ);
  wainscotingGroup.add(leftRail);

  const rightRail = new THREE.Mesh(sideRailGeo, ivoryMat);
  rightRail.position.set(innerW / 2 - 0.024, wainscotingTopY, sideCenterZ);
  wainscotingGroup.add(rightRail);

  group.add(wainscotingGroup);

  // 5. Lantai Rak: Tekstur Karpet / Lantai Krem Berpola Halus
  const carpetTex = createCarpetFloorTexture();
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    roughness: 0.92,
    metalness: 0.0,
  });
  const carpetMesh = new THREE.Mesh(
    new THREE.BoxGeometry(innerW - 0.02, 0.02, sideDepth - 0.02),
    carpetMat
  );
  carpetMesh.position.set(0, floorY + 0.01, sideCenterZ);
  carpetMesh.receiveShadow = true;
  group.add(carpetMesh);

  // Subtle decorative rug runner in the center of the shelf
  const rugMat = new THREE.MeshStandardMaterial({
    color: '#d8c5ad',
    roughness: 0.96,
    metalness: 0.0,
  });
  const centerRug = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.008, 0.86), rugMat);
  centerRug.position.set(0, shelfY + 0.004, -0.04);
  centerRug.receiveShadow = true;
  group.add(centerRug);

  // 6. Kaca Akrilik Depan (Transparan dengan pantulan halus)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.08,
    metalness: 0.05,
    reflectivity: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    depthWrite: false,
  });
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), glassMat);
  frontGlass.name = 'AcrylicGlass';
  frontGlass.position.set(0, 0, frontGlassZ);
  frontGlass.renderOrder = 10;
  group.add(frontGlass);

  // Subtle diagonal specular sheen strip on acrylic glass
  const sheenCanvas = document.createElement('canvas');
  sheenCanvas.width = 512;
  sheenCanvas.height = 512;
  const sCtx = sheenCanvas.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 512, 512);
  sGrad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  sGrad.addColorStop(0.28, 'rgba(255,252,245,0.0)');
  sGrad.addColorStop(0.36, 'rgba(255,252,245,0.075)');
  sGrad.addColorStop(0.42, 'rgba(255,252,245,0.0)');
  sGrad.addColorStop(0.65, 'rgba(255,252,245,0.0)');
  sGrad.addColorStop(0.7, 'rgba(255,252,245,0.045)');
  sGrad.addColorStop(0.76, 'rgba(255,252,245,0.0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 512, 512);

  const sheenTex = new THREE.CanvasTexture(sheenCanvas);
  const sheenMat = new THREE.MeshBasicMaterial({
    map: sheenTex,
    transparent: true,
    depthWrite: false,
  });
  const glassSheen = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), sheenMat);
  glassSheen.position.set(0, 0, frontGlassZ + 0.002);
  glassSheen.renderOrder = 11;
  group.add(glassSheen);

  // 7. Tulisan Tangan di Kaca Akrilik Bagian Atas
  const quoteMat = new THREE.MeshBasicMaterial({
    map: createGlassQuoteTexture(config.glassQuote),
    transparent: true,
    depthWrite: false,
  });
  const quotePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.95), quoteMat);
  quotePlane.name = 'GlassQuote';
  quotePlane.position.set(0, ceilingY - 0.56, frontGlassZ + 0.008);
  quotePlane.renderOrder = 12;
  group.add(quotePlane);

  // 8. Teks "MUSEUM OF US" di Bingkai Kayu Bagian Bawah
  const titleMat = new THREE.MeshBasicMaterial({
    map: createFrameTitleTexture(config.titleText),
    transparent: true,
    depthWrite: false,
  });
  const titlePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.22), titleMat);
  titlePlane.name = 'FrameTitle';
  titlePlane.position.set(0, -H / 2 + T / 2, D / 2 + 0.004);
  titlePlane.renderOrder = 12;
  group.add(titlePlane);

  // Subtle decorative wooden shadow-box base feet (tiny pads so it sits nicely)
  const footGeo = new THREE.BoxGeometry(0.45, 0.04, D - 0.24);
  const leftFoot = new THREE.Mesh(footGeo, innerWoodMat);
  leftFoot.position.set(-W / 2 + 0.55, -H / 2 - 0.02, 0);
  const rightFoot = new THREE.Mesh(footGeo, innerWoodMat);
  rightFoot.position.set(W / 2 - 0.55, -H / 2 - 0.02, 0);
  group.add(leftFoot, rightFoot);

  /**
   * Re-render teks setelah web fonts selesai dimuat agar font kaligrafi & serif tampil sempurna.
   */
  function refreshTextTextures() {
    if (quoteMat.map) quoteMat.map.dispose();
    quoteMat.map = createGlassQuoteTexture(config.glassQuote);
    quoteMat.needsUpdate = true;

    if (titleMat.map) titleMat.map.dispose();
    titleMat.map = createFrameTitleTexture(config.titleText);
    titleMat.needsUpdate = true;
  }

  return {
    group,
    refreshTextTextures,
    metrics: {
      width: W,
      height: H,
      depth: D,
      frameThickness: T,
      innerW,
      innerH,
      innerBackZ,
      floorY,
      ceilingY,
      shelfY,
      frontGlassZ,
      wainscotingTopY,
    },
  };
}
