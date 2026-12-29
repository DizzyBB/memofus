import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Membangun sistem pencahayaan "Museum of Us":
 * - 3 kap lampu sorot kecil di langit-langit bagian dalam kotak (kiri, tengah, kanan)
 * - 3 SpotLight hangat (#ffdfa8) dengan soft shadows
 * - Ambient & directional light untuk mode Day / Cozy Night dengan transisi halus GSAP
 */
export function createLighting(scene, boxMetrics, initialSpotlightsOn = true, options = {}) {
  const { ceilingY, innerBackZ, frontGlassZ } = boxMetrics;
  const shadowSize = options.isMobile ? 512 : 1024;
  const fixtureGroup = new THREE.Group();
  fixtureGroup.name = 'SpotlightFixtures';

  // Ambient + Hemisphere light (berubah sesuai Day / Cozy Night mode)
  const ambientLight = new THREE.AmbientLight(0xfff4e4, initialSpotlightsOn ? 0.34 : 1.05);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(
    0xfff8ed,
    0x3a2d24,
    initialSpotlightsOn ? 0.35 : 0.95
  );
  scene.add(hemiLight);

  // Soft front-top room fill light (lebih dominan saat Day Mode)
  const keyLight = new THREE.DirectionalLight(0xfffaf2, initialSpotlightsOn ? 0.38 : 1.35);
  keyLight.position.set(2.5, 4.8, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(shadowSize, shadowSize);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Subtle rim light behind/side of box to separate silhouette from dark backdrop
  const rimLight = new THREE.DirectionalLight(0xffdfb8, initialSpotlightsOn ? 0.28 : 0.2);
  rimLight.position.set(-4, 3, -3);
  scene.add(rimLight);

  // 3 Kap Lampu Sorot + 3 SpotLight di Langit-Langit Dalam Kotak
  const lampXPositions = [-1.72, 0.0, 1.72];
  const lampZ = (innerBackZ + frontGlassZ) / 2 + 0.16;
  const spotColor = 0xffdfa8;

  // Hitung sudut kemiringan tepat ke arah deretan foto di dinding belakang (-Z)
  const pivotY = ceilingY - 0.105;
  const photoFocusY = 0.56;
  const photoFocusZ = innerBackZ + 0.04;
  const tiltTowardPhotos = Math.atan2(lampZ - photoFocusZ, pivotY - photoFocusY);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xc59d62,
    roughness: 0.32,
    metalness: 0.78,
  });

  const hoodOuterMat = new THREE.MeshStandardMaterial({
    color: 0x26211d,
    roughness: 0.42,
    metalness: 0.45,
  });

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3d4,
    emissive: new THREE.Color(spotColor),
    emissiveIntensity: initialSpotlightsOn ? 2.4 : 0.08,
    roughness: 0.2,
    metalness: 0.0,
  });

  // Garis sorot tipis & lembut (custom shader tanpa pinggiran tajam / hard cutoff)
  const glowMat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(spotColor) },
      uOpacity: { value: initialSpotlightsOn ? 0.15 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        vUv = uv;
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormalDir = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      varying vec3 vNormalDir;
      varying vec3 vViewDir;

      void main() {
        // Memudar halus di ujung atas & lenyap sempurna sebelum ujung bawah
        float topFade = smoothstep(1.0, 0.9, vUv.y);
        float bottomFade = pow(smoothstep(0.0, 0.85, vUv.y), 1.75);

        // Fresnel lembut agar tepi kiri-kanan sorot sangat tipis dan tidak bergaris keras
        float fresnel = pow(abs(dot(normalize(vNormalDir), normalize(vViewDir))), 2.4);

        float alpha = topFade * bottomFade * fresnel * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });

  const spotLights = [];
  const innerFillLights = [];

  const beamLength = Math.hypot(lampZ - photoFocusZ, pivotY - photoFocusY);

  lampXPositions.forEach((x, index) => {
    const unit = new THREE.Group();
    unit.position.set(x, ceilingY - 0.01, lampZ);

    // Ceiling mounting plate
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 20), brassMat);
    plate.position.y = -0.015;
    unit.add(plate);

    // Short brass stem
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.07, 12), brassMat);
    stem.position.y = -0.055;
    unit.add(stem);

    // Kap lampu diarahkan miring ke belakang (+rotation.x -> -Z) tepat menuju foto
    const headPivot = new THREE.Group();
    headPivot.position.y = -0.095;
    headPivot.rotation.x = tiltTowardPhotos;
    unit.add(headPivot);

    const hood = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.125, 0.17, 24, 1, false),
      hoodOuterMat
    );
    hood.position.y = -0.04;
    hood.castShadow = true;
    headPivot.add(hood);

    // Brass collar ring on hood edge
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.123, 0.011, 10, 24), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.124;
    headPivot.add(ring);

    // Glowing warm bulb tucked inside hood
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 12), bulbMat);
    bulb.position.y = -0.09;
    headPivot.add(bulb);

    // Garis sorot ramping menuju ke permukaan bingkai foto
    const beamGeo = new THREE.CylinderGeometry(0.055, 0.34, beamLength, 32, 1, true);
    const beam = new THREE.Mesh(beamGeo, glowMat);
    beam.position.set(0, -0.11 - beamLength / 2, 0);
    beam.renderOrder = 6;
    headPivot.add(beam);

    fixtureGroup.add(unit);

    // Actual Three.js SpotLight (di dalam fixtureGroup agar ikut bergerak halus saat parallax)
    const spot = new THREE.SpotLight(
      spotColor,
      initialSpotlightsOn ? 9.0 : 0.0,
      8.5,
      Math.PI * 0.31,
      0.86,
      1.25
    );
    spot.position.set(x, ceilingY - 0.15, lampZ - 0.03);
    spot.castShadow = true;
    spot.shadow.mapSize.set(shadowSize, shadowSize);
    spot.shadow.camera.near = 0.25;
    spot.shadow.camera.far = 7.5;
    spot.shadow.bias = -0.0008;
    spot.shadow.radius = 4;

    const target = new THREE.Object3D();
    target.position.set(x, 0.42, innerBackZ + 0.05);
    fixtureGroup.add(target);
    spot.target = target;

    fixtureGroup.add(spot);
    spotLights.push(spot);

    // Gentle point light near the center to give warm bounce onto photos & shelf miniatures
    if (index === 1) {
      const bounce = new THREE.PointLight(
        0xffdba4,
        initialSpotlightsOn ? 1.9 : 0.0,
        6.5,
        1.55
      );
      bounce.position.set(0, 0.35, 0.25);
      fixtureGroup.add(bounce);
      innerFillLights.push(bounce);
    }
  });

  scene.add(fixtureGroup);

  let isSpotlightsOn = initialSpotlightsOn;

  /**
   * Transisi halus antara Cozy Night Mode (lampu sorot menyala) dan Day Mode (terang alami).
   */
  function setSpotlightsOn(enabled, duration = 0.85) {
    isSpotlightsOn = enabled;

    spotLights.forEach((spot) => {
      gsap.to(spot, {
        intensity: enabled ? 9.0 : 0.0,
        duration,
        ease: 'power2.inOut',
        overwrite: true,
      });
    });

    innerFillLights.forEach((fill) => {
      gsap.to(fill, {
        intensity: enabled ? 1.9 : 0.0,
        duration,
        ease: 'power2.inOut',
        overwrite: true,
      });
    });

    gsap.to(bulbMat, {
      emissiveIntensity: enabled ? 2.4 : 0.08,
      duration: duration * 0.75,
      ease: 'power2.inOut',
      overwrite: true,
    });

    gsap.to(glowMat.uniforms.uOpacity, {
      value: enabled ? 0.15 : 0.0,
      duration: duration * 0.8,
      ease: 'power2.inOut',
      overwrite: true,
    });

    gsap.to(ambientLight, {
      intensity: enabled ? 0.34 : 1.05,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
    });

    gsap.to(hemiLight, {
      intensity: enabled ? 0.35 : 0.95,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
    });

    gsap.to(keyLight, {
      intensity: enabled ? 0.38 : 1.35,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
    });

    gsap.to(rimLight, {
      intensity: enabled ? 0.28 : 0.2,
      duration,
      ease: 'power2.inOut',
      overwrite: true,
    });
  }

  function toggleSpotlights() {
    setSpotlightsOn(!isSpotlightsOn);
    return isSpotlightsOn;
  }

  return {
    fixtureGroup,
    spotLights,
    setSpotlightsOn,
    toggleSpotlights,
    get isSpotlightsOn() {
      return isSpotlightsOn;
    },
  };
}
