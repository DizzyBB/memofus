import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import gsap from 'gsap';

import { CONFIG } from './config.js';
import { createShadowBox } from './box.js';
import { createLighting } from './lighting.js';
import { createGallery } from './gallery.js';
import { createMiniatures } from './miniatures.js';
import { createMusicPlayer } from './audio.js';
import {
  loadAllSavedPhotos,
  savePhotoSlot,
  deletePhotoSlot,
  clearAllSavedPhotos,
  compressImageFile,
} from './storage.js';

// --- DOM Elements ---
const canvas = document.getElementById('scene-canvas');
const uploadModalBtn = document.getElementById('upload-modal-btn');
const uploadModal = document.getElementById('upload-modal');
const uploadModalBackdrop = document.getElementById('upload-modal-backdrop');
const closeUploadModalBtn = document.getElementById('close-upload-modal-btn');
const doneUploadModalBtn = document.getElementById('done-upload-modal-btn');
const resetAllPhotosBtn = document.getElementById('reset-all-photos-btn');
const uploadSlotsList = document.getElementById('upload-slots-list');
const cardUploadBtn = document.getElementById('card-upload-btn');
const directPhotoInput = document.getElementById('direct-photo-input');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const musicModeLabel = document.getElementById('music-mode-label');
const lightToggleBtn = document.getElementById('light-toggle-btn');
const lightModeLabel = document.getElementById('light-mode-label');
const memoryCard = document.getElementById('memory-card');
const memoryDateEl = document.getElementById('memory-date');
const memoryIndexEl = document.getElementById('memory-index');
const memoryTitleEl = document.getElementById('memory-title');
const memoryCaptionEl = document.getElementById('memory-caption');
const backBtn = document.getElementById('back-btn');
const prevPhotoBtn = document.getElementById('prev-photo-btn');
const nextPhotoBtn = document.getElementById('next-photo-btn');
const hintBar = document.getElementById('hint-bar');

// --- Mobile / Touch Detection ---
const isCoarsePointer =
  window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

function isCompactViewport() {
  return window.innerWidth <= 768;
}

function getOptimalPixelRatio() {
  const maxDpr = isCoarsePointer || isCompactViewport() ? 1.5 : 2;
  return Math.min(window.devicePixelRatio || 1, maxDpr);
}

// Sesuaikan petunjuk bawah untuk layar sentuh
if (isCoarsePointer && hintBar) {
  const hintSpan = hintBar.querySelector('span');
  if (hintSpan) {
    hintSpan.textContent = 'Ketuk foto atau karakter • Geser & cubit untuk sudut 3D';
  }
}

// --- Scene & Renderer ---
const scene = new THREE.Scene();

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !isCoarsePointer || (window.devicePixelRatio || 1) <= 2,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(getOptimalPixelRatio());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// --- Camera ---
const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  60
);

function getDefaultCameraDistance() {
  const aspect = window.innerWidth / window.innerHeight;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const tanHalfFov = Math.tan(vFov / 2);
  const isPortraitMobile = aspect < 0.85;

  // Padding lebih rapat di layar mobile portrait agar shadow box tampil lebih besar & mudah diketuk
  const fitHeight = CONFIG.box.height + (isPortraitMobile ? 1.65 : 1.45);
  const fitWidth = CONFIG.box.width + (isPortraitMobile ? 0.52 : 1.35);

  const distForHeight = fitHeight / 2 / tanHalfFov;
  const distForWidth = fitWidth / 2 / (tanHalfFov * aspect);

  return Math.max(distForHeight, distForWidth) + CONFIG.box.depth * 0.55;
}

const defaultTarget = new THREE.Vector3(0, -0.05, 0);
const defaultCameraPos = new THREE.Vector3(0, 0.12, getDefaultCameraDistance());
camera.position.copy(defaultCameraPos);

// --- OrbitControls ---
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.rotateSpeed = isCoarsePointer ? 0.52 : 0.65;
controls.zoomSpeed = isCoarsePointer ? 0.65 : 0.75;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
};
controls.target.copy(defaultTarget);

// Batasi sudut rotasi agar user selalu melihat dari depan kotak
controls.minAzimuthAngle = -Math.PI * 0.24;
controls.maxAzimuthAngle = Math.PI * 0.24;
controls.minPolarAngle = Math.PI * 0.36;
controls.maxPolarAngle = Math.PI * 0.64;

function updateZoomLimits() {
  const baseDist = getDefaultCameraDistance();
  controls.minDistance = Math.max(4.4, baseDist * 0.52);
  controls.maxDistance = baseDist * 1.28;
}
updateZoomLimits();

// --- Build 3D Diorama ---
const dioramaRoot = new THREE.Group();
dioramaRoot.name = 'DioramaRoot';
scene.add(dioramaRoot);

const shadowBox = createShadowBox(CONFIG);
dioramaRoot.add(shadowBox.group);

const lighting = createLighting(scene, shadowBox.metrics, CONFIG.initialSpotlightsOn, {
  isMobile: isCoarsePointer || isCompactViewport(),
});
// Attach ceiling lamp fixtures inside dioramaRoot so parallax moves them seamlessly with the box
scene.remove(lighting.fixtureGroup);
dioramaRoot.add(lighting.fixtureGroup);

const gallery = createGallery(CONFIG, shadowBox.metrics);
dioramaRoot.add(gallery.group);

const miniatures = createMiniatures(shadowBox.metrics);
dioramaRoot.add(miniatures.group);

// Subtle warm floating dust motes inside the shadow box for extra magical depth
function createDustMotes(metrics) {
  const count = isCoarsePointer || isCompactViewport() ? 24 : 42;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * (metrics.innerW - 0.5);
    positions[i * 3 + 1] =
      metrics.shelfY + 0.25 + Math.random() * (metrics.innerH - 0.7);
    positions[i * 3 + 2] =
      metrics.innerBackZ + 0.2 + Math.random() * (metrics.frontGlassZ - metrics.innerBackZ - 0.35);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffe8bd,
    size: 0.028,
    transparent: true,
    opacity: CONFIG.initialSpotlightsOn ? 0.38 : 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.name = 'DustMotes';
  return { points, mat };
}
const dust = createDustMotes(shadowBox.metrics);
dioramaRoot.add(dust.points);

// Re-render glass & wooden frame typography once Google Fonts have loaded
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    shadowBox.refreshTextTextures();
  });
}

// --- Lighting Mode UI ---
function syncLightingUI(spotlightsOn) {
  document.body.classList.toggle('mode-cozy', spotlightsOn);
  document.body.classList.toggle('mode-day', !spotlightsOn);
  lightToggleBtn.setAttribute('aria-pressed', String(spotlightsOn));
  lightModeLabel.textContent = spotlightsOn ? 'Cozy Night' : 'Day Mode';
  gsap.to(dust.mat, {
    opacity: spotlightsOn ? 0.38 : 0.14,
    duration: 0.8,
    overwrite: true,
  });
}
syncLightingUI(CONFIG.initialSpotlightsOn);

lightToggleBtn.addEventListener('click', () => {
  const nextState = lighting.toggleSpotlights();
  syncLightingUI(nextState);
});

// --- Background Music UI ---
const musicPlayer = createMusicPlayer(CONFIG.music);

function syncMusicUI(playing) {
  musicToggleBtn.classList.toggle('is-playing', playing);
  musicToggleBtn.setAttribute('aria-pressed', String(playing));
  musicModeLabel.textContent = playing ? musicPlayer.trackTitle : '';
}
syncMusicUI(false);

musicToggleBtn.addEventListener('click', async () => {
  const playing = await musicPlayer.toggle();
  syncMusicUI(playing);
});

// --- Camera Focus & Interactive Targets (Photos + Desk Characters) ---
let activeFocus = null; // null | { type: 'photo' | 'character', index: number }
let isAnimatingCamera = false;
let isDraggingControls = false;

controls.addEventListener('start', () => {
  isDraggingControls = true;
});
controls.addEventListener('end', () => {
  isDraggingControls = false;
});

function showDetailCard({ date, indexLabel, title, caption, allowPhotoUpload = false }) {
  memoryDateEl.textContent = date || '';
  memoryIndexEl.textContent = indexLabel || '';
  memoryTitleEl.textContent = title || '';
  memoryCaptionEl.textContent = caption || '';
  cardUploadBtn.classList.toggle('is-hidden', !allowPhotoUpload);
  memoryCard.classList.add('is-visible');
  memoryCard.setAttribute('aria-hidden', 'false');
  hintBar.classList.add('is-hidden');
}

function hideMemoryCard() {
  memoryCard.classList.remove('is-visible');
  memoryCard.setAttribute('aria-hidden', 'true');
  hintBar.classList.remove('is-hidden');
}

function focusPhoto(index) {
  const entry = gallery.frames[index];
  if (!entry) return;

  activeFocus = { type: 'photo', index };
  isAnimatingCamera = true;
  controls.enabled = false;
  gallery.setHoveredIndex(-1);
  miniatures.setHoveredCharacter(-1);
  document.body.style.cursor = 'default';

  // Reset parallax rotation so camera aligns squarely with the photo
  gsap.to(dioramaRoot.rotation, {
    x: 0,
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
    overwrite: true,
  });

  const { slot, baseZ } = entry;
  const aspect = window.innerWidth / window.innerHeight;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const tanHalfFov = Math.tan(vFov / 2);

  // Frame the clicked photo comfortably with space for the memory card
  const isPortrait = aspect < 0.85;
  const paddingFactor = isPortrait ? 1.95 : 1.78;
  const distH = (slot.h * paddingFactor) / 2 / tanHalfFov;
  const distW = (slot.w * (isPortrait ? 1.42 : paddingFactor)) / 2 / (tanHalfFov * aspect);
  const focusDist = Math.max(distH, distW, 1.85);

  const visibleH = 2 * focusDist * tanHalfFov;
  const isDesktop = window.innerWidth >= 768 && !isPortrait;
  const targetXOffset = isDesktop ? slot.w * 0.16 : 0;
  // Di layar mobile portrait, geser foto ke bagian atas layar agar tidak tertutup kartu kenangan
  const targetYOffset = isDesktop ? 0 : -visibleH * 0.15;

  const targetVec = new THREE.Vector3(
    slot.x + targetXOffset,
    slot.y + targetYOffset,
    baseZ + 0.03
  );
  const destCamPos = new THREE.Vector3(
    slot.x + targetXOffset * 0.85,
    slot.y + targetYOffset * 0.85,
    baseZ + focusDist
  );

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: destCamPos.x,
    y: destCamPos.y,
    z: destCamPos.z,
    duration: 1.15,
    ease: 'power3.inOut',
  });

  gsap.to(controls.target, {
    x: targetVec.x,
    y: targetVec.y,
    z: targetVec.z,
    duration: 1.15,
    ease: 'power3.inOut',
    onComplete: () => {
      isAnimatingCamera = false;
    },
  });

  const { photo } = entry;
  showDetailCard({
    date: photo.date,
    indexLabel: `${index + 1} / ${gallery.frames.length}`,
    title: photo.title,
    caption: photo.caption,
    allowPhotoUpload: true,
  });
}

function focusCharacter(index) {
  const entry = miniatures.interactiveCharacters[index];
  if (!entry) return;

  activeFocus = { type: 'character', index };
  isAnimatingCamera = true;
  controls.enabled = false;
  gallery.setHoveredIndex(-1);
  miniatures.setHoveredCharacter(-1);
  document.body.style.cursor = 'default';

  gsap.to(dioramaRoot.rotation, {
    x: 0,
    y: 0,
    duration: 0.9,
    ease: 'power3.out',
    overwrite: true,
  });

  const pos = entry.group.position;
  const centerY = pos.y + entry.centerOffsetY;
  const aspect = window.innerWidth / window.innerHeight;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const tanHalfFov = Math.tan(vFov / 2);

  // Close-up framing yang tetap aman di depan kaca akrilik depan (z > 0.85)
  const isPortrait = aspect < 0.85;
  const fitHeight = isPortrait ? 1.1 : 0.92;
  const fitWidth = isPortrait ? 0.78 : 1.05;
  const distH = fitHeight / 2 / tanHalfFov;
  const distW = fitWidth / 2 / (tanHalfFov * aspect);
  const focusDist = Math.max(distH, distW, 1.28);

  const visibleH = 2 * focusDist * tanHalfFov;
  const isDesktop = window.innerWidth >= 768 && !isPortrait;
  const targetXOffset = isDesktop ? 0.1 : 0;
  const targetYOffset = isDesktop ? -0.02 : -visibleH * 0.15;

  const targetVec = new THREE.Vector3(
    pos.x + targetXOffset,
    centerY + targetYOffset,
    pos.z + 0.04
  );
  const destCamPos = new THREE.Vector3(
    pos.x + targetXOffset * 0.75,
    centerY + 0.09 + targetYOffset * 0.5,
    pos.z + focusDist
  );

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: destCamPos.x,
    y: destCamPos.y,
    z: destCamPos.z,
    duration: 1.15,
    ease: 'power3.inOut',
  });

  gsap.to(controls.target, {
    x: targetVec.x,
    y: targetVec.y,
    z: targetVec.z,
    duration: 1.15,
    ease: 'power3.inOut',
    onComplete: () => {
      isAnimatingCamera = false;
    },
  });

  const info = (CONFIG.characters && CONFIG.characters[index]) || {
    title: entry.id === 'capybara' ? 'Si Kapibara Santai' : 'Kelinci Pink Berpita',
    date: 'Miniatur Spesial',
    caption: 'Karakter lucu penjaga meja lemari di Museum of Us.',
  };

  showDetailCard({
    date: info.date,
    indexLabel: `${index + 1} / ${miniatures.interactiveCharacters.length}`,
    title: info.title,
    caption: info.caption,
  });
}

function resetCameraView() {
  if (!activeFocus) return;

  activeFocus = null;
  isAnimatingCamera = true;
  hideMemoryCard();

  const defaultDist = getDefaultCameraDistance();
  defaultCameraPos.set(0, 0.12, defaultDist);

  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(controls.target);

  gsap.to(camera.position, {
    x: defaultCameraPos.x,
    y: defaultCameraPos.y,
    z: defaultCameraPos.z,
    duration: 1.05,
    ease: 'power3.inOut',
  });

  gsap.to(controls.target, {
    x: defaultTarget.x,
    y: defaultTarget.y,
    z: defaultTarget.z,
    duration: 1.05,
    ease: 'power3.inOut',
    onComplete: () => {
      isAnimatingCamera = false;
      controls.enabled = true;
    },
  });
}

function navigateFocusedItem(step) {
  if (!activeFocus) return;
  if (activeFocus.type === 'photo') {
    const total = gallery.frames.length;
    focusPhoto((activeFocus.index + step + total) % total);
  } else if (activeFocus.type === 'character') {
    const total = miniatures.interactiveCharacters.length;
    focusCharacter((activeFocus.index + step + total) % total);
  }
}

backBtn.addEventListener('click', resetCameraView);
prevPhotoBtn.addEventListener('click', () => navigateFocusedItem(-1));
nextPhotoBtn.addEventListener('click', () => navigateFocusedItem(1));

// --- Photo Upload & Manager (IndexedDB persistence) ---
const SLOT_LABELS = [
  '1. Tengah Utama (Besar)',
  '2. Kiri Luar (Sedang)',
  '3. Kiri Atas (Kecil)',
  '4. Kiri Bawah (Kecil)',
  '5. Kanan Atas (Horizontal)',
  '6. Kanan Bawah Kiri',
  '7. Kanan Bawah Kanan',
];

let isUploadModalOpen = false;
const savedSlotsState = {};

function syncActivePhotoCardIfNeeded(index) {
  if (activeFocus && activeFocus.type === 'photo' && activeFocus.index === index) {
    const entry = gallery.frames[index];
    if (entry) {
      showDetailCard({
        date: entry.photo.date,
        indexLabel: `${index + 1} / ${gallery.frames.length}`,
        title: entry.photo.title,
        caption: entry.photo.caption,
        allowPhotoUpload: true,
      });
    }
  }
}

async function persistSlot(index) {
  const entry = gallery.frames[index];
  if (!entry) return;
  const record = {
    imageDataUrl: entry.customImageSrc || '',
    title: entry.photo.title,
    date: entry.photo.date,
    caption: entry.photo.caption,
  };
  savedSlotsState[entry.photo.id] = record;
  await savePhotoSlot(entry.photo.id, record);
}

async function handleImageFileForSlot(index, file) {
  if (!file || !file.type.startsWith('image/')) return;
  try {
    const dataUrl = await compressImageFile(file);
    await gallery.updatePhotoTexture(index, dataUrl);
    await persistSlot(index);
    if (isUploadModalOpen) {
      renderUploadSlotsList();
    }
  } catch {
    // Abaikan jika file gambar tidak valid
  }
}

function renderUploadSlotsList() {
  uploadSlotsList.innerHTML = '';

  gallery.frames.forEach((entry, index) => {
    const item = document.createElement('div');
    item.className = 'slot-item';

    // Thumbnail & klik untuk pilih foto
    const thumbWrap = document.createElement('div');
    thumbWrap.className = 'slot-thumb-wrap';
    thumbWrap.title = 'Klik atau seret gambar ke sini';

    const thumb = document.createElement('img');
    thumb.className = 'slot-thumb';
    thumb.alt = entry.photo.title || SLOT_LABELS[index];
    thumb.src = gallery.getSlotPreviewSrc(index);

    const overlay = document.createElement('span');
    overlay.className = 'slot-thumb-overlay';
    overlay.textContent = 'Pilih Foto';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.hidden = true;
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        await handleImageFileForSlot(index, file);
      }
      fileInput.value = '';
    });

    thumbWrap.addEventListener('click', () => fileInput.click());
    thumbWrap.append(thumb, overlay, fileInput);

    // Drag-and-drop gambar langsung ke kartu slot
    item.addEventListener('dragover', (e) => {
      e.preventDefault();
      item.classList.add('is-dragover');
    });
    item.addEventListener('dragleave', () => {
      item.classList.remove('is-dragover');
    });
    item.addEventListener('drop', async (e) => {
      e.preventDefault();
      item.classList.remove('is-dragover');
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) {
        await handleImageFileForSlot(index, file);
      }
    });

    const content = document.createElement('div');
    content.className = 'slot-content';

    const topRow = document.createElement('div');
    topRow.className = 'slot-top-row';

    const badge = document.createElement('span');
    badge.className = 'slot-badge';
    badge.textContent = SLOT_LABELS[index] || `Foto ${index + 1}`;

    const btnGroup = document.createElement('div');
    btnGroup.className = 'slot-btn-group';

    const uploadBtn = document.createElement('button');
    uploadBtn.type = 'button';
    uploadBtn.className = 'mini-btn accent';
    uploadBtn.textContent = entry.customImageSrc ? 'Ganti Foto' : 'Upload Foto';
    uploadBtn.addEventListener('click', () => fileInput.click());
    btnGroup.appendChild(uploadBtn);

    const hasCustom = Boolean(savedSlotsState[entry.photo.id] || entry.customImageSrc);
    if (hasCustom) {
      const resetBtn = document.createElement('button');
      resetBtn.type = 'button';
      resetBtn.className = 'mini-btn';
      resetBtn.textContent = 'Reset';
      resetBtn.addEventListener('click', async () => {
        delete savedSlotsState[entry.photo.id];
        await deletePhotoSlot(entry.photo.id);
        await gallery.resetPhotoSlot(index);
        syncActivePhotoCardIfNeeded(index);
        renderUploadSlotsList();
      });
      btnGroup.appendChild(resetBtn);
    }

    topRow.append(badge, btnGroup);

    // Input Judul & Tanggal
    const inputsRow = document.createElement('div');
    inputsRow.className = 'slot-inputs-row';

    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.className = 'slot-input';
    titleInput.placeholder = 'Judul kenangan...';
    titleInput.value = entry.photo.title || '';
    titleInput.addEventListener('change', async () => {
      gallery.updatePhotoMeta(index, { title: titleInput.value.trim() });
      await persistSlot(index);
      syncActivePhotoCardIfNeeded(index);
    });

    const dateInput = document.createElement('input');
    dateInput.type = 'text';
    dateInput.className = 'slot-input';
    dateInput.placeholder = 'Tanggal...';
    dateInput.value = entry.photo.date || '';
    dateInput.addEventListener('change', async () => {
      gallery.updatePhotoMeta(index, { date: dateInput.value.trim() });
      await persistSlot(index);
      syncActivePhotoCardIfNeeded(index);
    });

    inputsRow.append(titleInput, dateInput);

    // Input Caption
    const captionInput = document.createElement('textarea');
    captionInput.className = 'slot-textarea';
    captionInput.placeholder = 'Tulis cerita singkat kenangan...';
    captionInput.value = entry.photo.caption || '';
    captionInput.addEventListener('change', async () => {
      gallery.updatePhotoMeta(index, { caption: captionInput.value.trim() });
      await persistSlot(index);
      syncActivePhotoCardIfNeeded(index);
    });

    content.append(topRow, inputsRow, captionInput);
    item.append(thumbWrap, content);
    uploadSlotsList.appendChild(item);
  });
}

function openUploadModal() {
  isUploadModalOpen = true;
  renderUploadSlotsList();
  uploadModal.classList.add('is-open');
  uploadModal.setAttribute('aria-hidden', 'false');
  controls.enabled = false;
}

function closeUploadModal() {
  isUploadModalOpen = false;
  uploadModal.classList.remove('is-open');
  uploadModal.setAttribute('aria-hidden', 'true');
  if (!activeFocus && !isAnimatingCamera) {
    controls.enabled = true;
  }
}

uploadModalBtn.addEventListener('click', openUploadModal);
closeUploadModalBtn.addEventListener('click', closeUploadModal);
doneUploadModalBtn.addEventListener('click', closeUploadModal);
uploadModalBackdrop.addEventListener('click', closeUploadModal);

resetAllPhotosBtn.addEventListener('click', async () => {
  Object.keys(savedSlotsState).forEach((key) => delete savedSlotsState[key]);
  await clearAllSavedPhotos();
  await Promise.all(gallery.frames.map((_, i) => gallery.resetPhotoSlot(i)));
  if (activeFocus && activeFocus.type === 'photo') {
    syncActivePhotoCardIfNeeded(activeFocus.index);
  }
  renderUploadSlotsList();
});

// Ganti foto langsung dari tombol "Ganti Foto" saat sedang zoom-in ke foto
cardUploadBtn.addEventListener('click', () => {
  if (!activeFocus || activeFocus.type !== 'photo') return;
  directPhotoInput.click();
});

directPhotoInput.addEventListener('change', async (event) => {
  const file = event.target.files && event.target.files[0];
  if (file && activeFocus && activeFocus.type === 'photo') {
    await handleImageFileForSlot(activeFocus.index, file);
  }
  directPhotoInput.value = '';
});

// Muat foto & metadata tersimpan dari IndexedDB saat aplikasi dibuka
loadAllSavedPhotos().then((savedMap) => {
  gallery.frames.forEach((entry, index) => {
    const saved = savedMap[entry.photo.id];
    if (!saved) return;
    savedSlotsState[entry.photo.id] = saved;
    gallery.updatePhotoMeta(index, {
      title: saved.title,
      date: saved.date,
      caption: saved.caption,
    });
    if (saved.imageDataUrl) {
      gallery.updatePhotoTexture(index, saved.imageDataUrl);
    }
  });
});

window.addEventListener('keydown', (event) => {
  if (isUploadModalOpen) {
    if (event.key === 'Escape') {
      closeUploadModal();
    }
    return;
  }
  if (!activeFocus) return;
  if (event.key === 'Escape') {
    resetCameraView();
  } else if (event.key === 'ArrowLeft') {
    navigateFocusedItem(-1);
  } else if (event.key === 'ArrowRight') {
    navigateFocusedItem(1);
  }
});

// --- Raycaster & Mouse Parallax ---
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2(0, 0);
const parallaxTarget = { x: 0, y: 0 };
let pointerDownPos = { x: 0, y: 0 };

const allInteractiveMeshes = [
  ...gallery.interactiveMeshes,
  ...miniatures.interactiveCharacterMeshes,
];

function updatePointerFromEvent(event) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

renderer.domElement.addEventListener('pointermove', (event) => {
  // Hindari sticky hover & parallax mouse di layar sentuh
  if (event.pointerType === 'touch' || isUploadModalOpen) return;

  updatePointerFromEvent(event);

  // Subtle parallax target when in default view
  parallaxTarget.x = pointer.x;
  parallaxTarget.y = pointer.y;

  if (isDraggingControls || isAnimatingCamera) {
    gallery.setHoveredIndex(-1);
    miniatures.setHoveredCharacter(-1);
    document.body.style.cursor = isDraggingControls ? 'grabbing' : 'default';
    return;
  }

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(allInteractiveMeshes, false);

  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (data.isPhotoFrame) {
      miniatures.setHoveredCharacter(-1);
      const isAlreadyFocused =
        activeFocus && activeFocus.type === 'photo' && activeFocus.index === data.photoIndex;
      if (!isAlreadyFocused) {
        gallery.setHoveredIndex(data.photoIndex);
        document.body.style.cursor = 'pointer';
      } else {
        gallery.setHoveredIndex(-1);
        document.body.style.cursor = 'default';
      }
    } else if (data.isCharacter) {
      gallery.setHoveredIndex(-1);
      const isAlreadyFocused =
        activeFocus &&
        activeFocus.type === 'character' &&
        activeFocus.index === data.characterIndex;
      if (!isAlreadyFocused) {
        miniatures.setHoveredCharacter(data.characterIndex);
        document.body.style.cursor = 'pointer';
      } else {
        miniatures.setHoveredCharacter(-1);
        document.body.style.cursor = 'default';
      }
    }
  } else {
    gallery.setHoveredIndex(-1);
    miniatures.setHoveredCharacter(-1);
    document.body.style.cursor = !activeFocus ? 'grab' : 'default';
  }
});

renderer.domElement.addEventListener('pointerleave', () => {
  parallaxTarget.x = 0;
  parallaxTarget.y = 0;
  gallery.setHoveredIndex(-1);
  miniatures.setHoveredCharacter(-1);
  document.body.style.cursor = 'default';
});

renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerDownPos = { x: event.clientX, y: event.clientY };
});

renderer.domElement.addEventListener('pointerup', (event) => {
  if (isUploadModalOpen) return;

  const dx = event.clientX - pointerDownPos.x;
  const dy = event.clientY - pointerDownPos.y;
  const movedDistance = Math.hypot(dx, dy);

  // Toleransi ketukan jari lebih longgar di layar sentuh dibanding klik mouse
  const tapThreshold = event.pointerType === 'touch' ? 14 : 6;
  if (movedDistance > tapThreshold) return;

  updatePointerFromEvent(event);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(allInteractiveMeshes, false);

  if (hits.length > 0) {
    const data = hits[0].object.userData;
    if (data.isPhotoFrame) {
      const isAlreadyFocused =
        activeFocus && activeFocus.type === 'photo' && activeFocus.index === data.photoIndex;
      if (!isAlreadyFocused) {
        focusPhoto(data.photoIndex);
      }
    } else if (data.isCharacter) {
      const isAlreadyFocused =
        activeFocus &&
        activeFocus.type === 'character' &&
        activeFocus.index === data.characterIndex;
      if (!isAlreadyFocused) {
        focusCharacter(data.characterIndex);
      }
    }
  } else if (activeFocus) {
    // Klik di luar foto / karakter untuk kembali ke tampilan awal
    resetCameraView();
  }
});

// Swipe kiri/kanan pada kartu kenangan di perangkat sentuh untuk berpindah foto/karakter
let cardTouchStart = null;
memoryCard.addEventListener(
  'touchstart',
  (event) => {
    if (event.touches.length !== 1) return;
    cardTouchStart = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  },
  { passive: true }
);

memoryCard.addEventListener(
  'touchend',
  (event) => {
    if (!cardTouchStart || !activeFocus || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - cardTouchStart.x;
    const dy = event.changedTouches[0].clientY - cardTouchStart.y;
    cardTouchStart = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      navigateFocusedItem(dx < 0 ? 1 : -1);
    }
  },
  { passive: true }
);

// --- Responsive Resize & Orientation Change ---
function handleViewportResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
  renderer.setPixelRatio(getOptimalPixelRatio());
  updateZoomLimits();

  if (!activeFocus && !isAnimatingCamera) {
    defaultCameraPos.set(0, 0.12, getDefaultCameraDistance());
    camera.position.z = defaultCameraPos.z;
  } else if (activeFocus && !isAnimatingCamera) {
    if (activeFocus.type === 'photo') {
      focusPhoto(activeFocus.index);
    } else {
      focusCharacter(activeFocus.index);
    }
  }
}

window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => {
  window.setTimeout(handleViewportResize, 150);
});

// --- Animation Loop (hemat baterai saat tab tidak aktif di mobile) ---
const clock = new THREE.Clock();
let rafId = null;

function animate() {
  rafId = requestAnimationFrame(animate);

  const elapsed = clock.getElapsedTime();

  // Smooth parallax only in default overview mode (desktop mouse)
  if (!activeFocus && !isAnimatingCamera && !isUploadModalOpen && !isCoarsePointer) {
    const targetRotY = parallaxTarget.x * 0.055;
    const targetRotX = -parallaxTarget.y * 0.035;
    dioramaRoot.rotation.y += (targetRotY - dioramaRoot.rotation.y) * 0.055;
    dioramaRoot.rotation.x += (targetRotX - dioramaRoot.rotation.x) * 0.055;
  }

  // Gentle breathing motion for dust motes inside the shadow box
  dust.points.position.y = Math.sin(elapsed * 0.55) * 0.035;
  dust.points.rotation.y = Math.sin(elapsed * 0.25) * 0.03;

  controls.update();
  renderer.render(scene, camera);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  } else if (rafId === null) {
    clock.start();
    animate();
  }
});

animate();
