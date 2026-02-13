// import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.155.0/build/three.module.js';

// window.addEventListener("DOMContentLoaded", () => {

//   // =====================================================
//   // BASIC THREE SETUP
//   // =====================================================
//   const container = document.getElementById("canvas-container");

//   const scene = new THREE.Scene();
//   scene.fog = new THREE.FogExp2(0x050510, 0.035);

//   const camera = new THREE.PerspectiveCamera(
//     70,
//     window.innerWidth / window.innerHeight,
//     0.1,
//     200
//   );
//   camera.position.z = 25;

//   const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
//   renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
//   renderer.setSize(window.innerWidth, window.innerHeight);
//   container.appendChild(renderer.domElement);

//   // =====================================================
//   // PARTICLE SYSTEM
//   // =====================================================
//   const particleCount = 15000;
//   const positions = new Float32Array(particleCount * 3);
//   const velocities = new Float32Array(particleCount * 3);
//   const colors = new Float32Array(particleCount * 3);

//   const geometry = new THREE.BufferGeometry();
//   const color = new THREE.Color();
//   let baseHue = 0.65;

//   for (let i = 0; i < particleCount; i++) {
//     const ix = i * 3;
//     positions[ix] = (Math.random() - 0.5) * 4;
//     positions[ix + 1] = (Math.random() - 0.5) * 4;
//     positions[ix + 2] = (Math.random() - 0.5) * 4;
//     velocities[ix] = velocities[ix + 1] = velocities[ix + 2] = 0;
//     color.setHSL(baseHue + Math.random() * 0.05, 1, 0.6);
//     colors[ix] = color.r; colors[ix + 1] = color.g; colors[ix + 2] = color.b;
//   }

//   geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
//   geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

//   const material = new THREE.PointsMaterial({
//     size: 0.06,
//     vertexColors: true,
//     transparent: true,
//     opacity: 0.9,
//     blending: THREE.AdditiveBlending,
//     depthWrite: false
//   });

//   const points = new THREE.Points(geometry, material);
//   scene.add(points);

//   // =====================================================
//   // SHAPE GENERATOR
//   // =====================================================
//   let currentTarget = null;
//   let morphSpeed = 0.06;
//   let morphBoost = 0;

//   function generateShape(keyIndex) {
//     const newPositions = new Float32Array(particleCount * 3);
//     const type = keyIndex % 4; // 4 abstract forms
//     const scale = 8 + (keyIndex % 10) * 0.4;

//     for (let i = 0; i < particleCount; i++) {
//       const ix = i * 3;
//       const t = Math.random() * Math.PI * 2;
//       const p = Math.random() * Math.PI;

//       if (type === 0) { // Twisted Sphere
//         newPositions[ix] = Math.sin(p) * Math.cos(t) * scale + Math.sin(t * 5 + keyIndex) * 1.5;
//         newPositions[ix + 1] = Math.sin(p) * Math.sin(t) * scale + Math.cos(p * 4 + keyIndex);
//         newPositions[ix + 2] = Math.cos(p) * scale;
//       } else if (type === 1) { // Torus
//         const R = scale;
//         const r = 2 + Math.sin(keyIndex) * 1;
//         newPositions[ix] = (R + r * Math.cos(p)) * Math.cos(t);
//         newPositions[ix + 1] = (R + r * Math.cos(p)) * Math.sin(t);
//         newPositions[ix + 2] = r * Math.sin(p);
//       } else if (type === 2) { // Galaxy swirl
//         const radius = Math.random() * scale;
//         newPositions[ix] = radius * Math.cos(t + radius * 0.4);
//         newPositions[ix + 1] = radius * Math.sin(t + radius * 0.4);
//         newPositions[ix + 2] = Math.sin(radius + keyIndex) * 4;
//       } else { // Vertical wave column
//         const r = Math.random() * scale * 0.6;
//         newPositions[ix] = r * Math.cos(t);
//         newPositions[ix + 1] = r * Math.sin(t);
//         newPositions[ix + 2] = Math.sin(t * 3 + keyIndex) * 6;
//       }
//     }

//     currentTarget = newPositions;
//     baseHue = (0.55 + keyIndex * 0.05) % 1;
//     morphBoost = 0.2;
//   }

//   // =====================================================
//   // LIQUID FLOW
//   // =====================================================
//   function applyLiquid(ix, time) {
//     const x = positions[ix], y = positions[ix + 1], z = positions[ix + 2];
//     velocities[ix] += Math.sin(y * 0.3 + time * 0.0015) * 0.002;
//     velocities[ix + 1] += Math.sin(z * 0.3 + time * 0.0015) * 0.002;
//     velocities[ix + 2] += Math.sin(x * 0.3 + time * 0.0015) * 0.002;
//     velocities[ix] *= 0.97; velocities[ix + 1] *= 0.97; velocities[ix + 2] *= 0.97;
//   }

//   // =====================================================
//   // COLOR FLOW
//   // =====================================================
//   function updateColors(time) {
//     const col = geometry.attributes.color.array;
//     for (let i = 0; i < particleCount; i++) {
//       const ix = i * 3;
//       const hue = (baseHue + Math.sin(time * 0.0008 + i * 0.0002) * 0.12) % 1;
//       color.setHSL(hue, 1, 0.6);
//       col[ix] = color.r; col[ix + 1] = color.g; col[ix + 2] = color.b;
//     }
//     geometry.attributes.color.needsUpdate = true;
//   }

//   // =====================================================
//   // ANIMATION LOOP
//   // =====================================================
//   function animate(time = 0) {
//     requestAnimationFrame(animate);
//     const pos = geometry.attributes.position.array;
//     const speed = morphSpeed + morphBoost;
//     for (let i = 0; i < particleCount; i++) {
//       const ix = i * 3;
//       applyLiquid(ix, time);
//       pos[ix] += velocities[ix]; pos[ix + 1] += velocities[ix + 1]; pos[ix + 2] += velocities[ix + 2];
//       if (currentTarget) {
//         pos[ix] += (currentTarget[ix] - pos[ix]) * speed;
//         pos[ix + 1] += (currentTarget[ix + 1] - pos[ix + 1]) * speed;
//         pos[ix + 2] += (currentTarget[ix + 2] - pos[ix + 2]) * speed;
//       }
//     }
//     morphBoost *= 0.9;
//     geometry.attributes.position.needsUpdate = true;
//     updateColors(time);
//     points.rotation.y += 0.0008; points.rotation.x += 0.0006;
//     renderer.render(scene, camera);
//   }
//   requestAnimationFrame(animate);

//   // =====================================================
//   // AUDIO SYSTEM USING MP4 FILES
//   // =====================================================
//   const activeSounds = {};
//   const keyMap = [
//     'Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0',
//     'KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP',
//     'KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL',
//     'KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN'
//   ];

//   window.addEventListener("keydown", (e) => {
//     const idx = keyMap.indexOf(e.code);
//     if (idx === -1 || activeSounds[idx]) return;

//     // Play your personal MP4 file
//     const audio = new Audio(`sounds/${e.code}.mp4`);
//     audio.currentTime = 0;
//     audio.play();
//     activeSounds[idx] = audio;

//     generateShape(idx);
//   });

//   window.addEventListener("keyup", (e) => {
//     const idx = keyMap.indexOf(e.code);
//     if (idx === -1) return;

//     const audio = activeSounds[idx];
//     if (audio) {
//       audio.pause();
//       audio.currentTime = 0;
//       delete activeSounds[idx];
//     }
//   });

//   // =====================================================
//   // HANDLE RESIZE
//   // =====================================================
//   window.addEventListener("resize", () => {
//     camera.aspect = window.innerWidth / window.innerHeight;
//     camera.updateProjectionMatrix();
//     renderer.setSize(window.innerWidth, window.innerHeight);
//   });

// });


// Update Version

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.155.0/build/three.module.js';

window.addEventListener("DOMContentLoaded", () => {

  // =====================================================
  // BASIC THREE SETUP
  // =====================================================

  const container = document.getElementById("canvas-container");

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.035);

  const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.z = 25;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // =====================================================
  // PARTICLE SYSTEM
  // =====================================================

  const particleCount = 15000;
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const geometry = new THREE.BufferGeometry();
  const color = new THREE.Color();
  let baseHue = 0.65;

  for (let i = 0; i < particleCount; i++) {
    const ix = i * 3;
    positions[ix] = (Math.random() - 0.5) * 4;
    positions[ix + 1] = (Math.random() - 0.5) * 4;
    positions[ix + 2] = (Math.random() - 0.5) * 4;
    velocities[ix] = velocities[ix + 1] = velocities[ix + 2] = 0;
    color.setHSL(baseHue + Math.random() * 0.05, 1, 0.6);
    colors[ix] = color.r;
    colors[ix + 1] = color.g;
    colors[ix + 2] = color.b;
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.06,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // =====================================================
  // UNIQUE SHAPE GENERATOR
  // =====================================================

  let currentTarget = null;
  let morphSpeed = 0.06;
  let morphBoost = 0;

  function generateShape(keyIndex) {
    const newPositions = new Float32Array(particleCount * 3);
    const type = keyIndex % 4;
    const scale = 8 + (keyIndex % 10) * 0.4;

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      const t = Math.random() * Math.PI * 2;
      const p = Math.random() * Math.PI;

      if (type === 0) {
        newPositions[ix] = Math.sin(p) * Math.cos(t) * scale + Math.sin(t * 5 + keyIndex) * 1.5;
        newPositions[ix + 1] = Math.sin(p) * Math.sin(t) * scale + Math.cos(p * 4 + keyIndex);
        newPositions[ix + 2] = Math.cos(p) * scale;
      } else if (type === 1) {
        const R = scale;
        const r = 2 + Math.sin(keyIndex) * 1;
        newPositions[ix] = (R + r * Math.cos(p)) * Math.cos(t);
        newPositions[ix + 1] = (R + r * Math.cos(p)) * Math.sin(t);
        newPositions[ix + 2] = r * Math.sin(p);
      } else if (type === 2) {
        const radius = Math.random() * scale;
        newPositions[ix] = radius * Math.cos(t + radius * 0.4);
        newPositions[ix + 1] = radius * Math.sin(t + radius * 0.4);
        newPositions[ix + 2] = Math.sin(radius + keyIndex) * 4;
      } else {
        const r = Math.random() * scale * 0.6;
        newPositions[ix] = r * Math.cos(t);
        newPositions[ix + 1] = r * Math.sin(t);
        newPositions[ix + 2] = Math.sin(t * 3 + keyIndex) * 6;
      }
    }

    currentTarget = newPositions;
    baseHue = (0.55 + keyIndex * 0.05) % 1;
    morphBoost = 0.2;
  }

  // =====================================================
  // LIQUID FLOW FIELD
  // =====================================================

  function applyLiquid(ix, time) {
    const x = positions[ix], y = positions[ix + 1], z = positions[ix + 2];
    velocities[ix] += Math.sin(y * 0.3 + time * 0.0015) * 0.002;
    velocities[ix + 1] += Math.sin(z * 0.3 + time * 0.0015) * 0.002;
    velocities[ix + 2] += Math.sin(x * 0.3 + time * 0.0015) * 0.002;
    velocities[ix] *= 0.97;
    velocities[ix + 1] *= 0.97;
    velocities[ix + 2] *= 0.97;
  }

  // =====================================================
  // COLOR FLOW
  // =====================================================

  function updateColors(time) {
    const col = geometry.attributes.color.array;
    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      const hue = (baseHue + Math.sin(time * 0.0008 + i * 0.0002) * 0.12) % 1;
      color.setHSL(hue, 1, 0.6);
      col[ix] = color.r;
      col[ix + 1] = color.g;
      col[ix + 2] = color.b;
    }
    geometry.attributes.color.needsUpdate = true;
  }

  // =====================================================
  // ANIMATION LOOP
  // =====================================================

  function animate(time = 0) {
    requestAnimationFrame(animate);
    const pos = geometry.attributes.position.array;
    const speed = morphSpeed + morphBoost;

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      applyLiquid(ix, time);
      pos[ix] += velocities[ix];
      pos[ix + 1] += velocities[ix + 1];
      pos[ix + 2] += velocities[ix + 2];

      if (currentTarget) {
        pos[ix] += (currentTarget[ix] - pos[ix]) * speed;
        pos[ix + 1] += (currentTarget[ix + 1] - pos[ix + 1]) * speed;
        pos[ix + 2] += (currentTarget[ix + 2] - pos[ix + 2]) * speed;
      }
    }

    morphBoost *= 0.9;
    geometry.attributes.position.needsUpdate = true;
    updateColors(time);
    points.rotation.y += 0.0008;
    points.rotation.x += 0.0006;
    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);

  // =====================================================
  // AUDIO SYSTEM WITH MP4 FILES
  // =====================================================

  const audioMap = {};
  const keyMapAudio = [
    'Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0',
    'KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP',
    'KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL',
    'KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN'
  ];

  keyMapAudio.forEach(code => {
    const audio = new Audio(`sounds/${code}.mp4`);
    audio.preload = 'auto';
    audioMap[code] = audio;
  });

  window.addEventListener("keydown", (e) => {
    const code = e.code;
    if (!audioMap[code]) return;
    const audioClone = audioMap[code].cloneNode(true);
    audioClone.currentTime = 0;
    audioClone.play();

    const idx = keyMapAudio.indexOf(code);
    if (idx !== -1) generateShape(idx);
  });

  window.addEventListener("keyup", (e) => {
    // optional stop
  });

  // =====================================================
  // RESIZE
  // =====================================================

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

});
