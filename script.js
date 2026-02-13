import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.155.0/build/three.module.js';

window.addEventListener("DOMContentLoaded", () => {

  // ---- Basic Three.js setup ----
  const container = document.getElementById("canvas-container");

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050510, 0.035); // soft dark fog for depth

  const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    200
  );
  camera.position.z = 25; // pull camera back so we can see everything

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  // ---- Particle system setup ----
  const particleCount = 15000;
  const positions = new Float32Array(particleCount * 3);
  const velocities = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const geometry = new THREE.BufferGeometry();
  const color = new THREE.Color();
  let baseHue = 0.65; // starting color tone

  // fill particles with random starting positions
  for (let i = 0; i < particleCount; i++) {
    const ix = i * 3;

    // random small cluster at start
    positions[ix] = (Math.random() - 0.5) * 4;
    positions[ix + 1] = (Math.random() - 0.5) * 4;
    positions[ix + 2] = (Math.random() - 0.5) * 4;

    // no movement at the beginning
    velocities[ix] = 0;
    velocities[ix + 1] = 0;
    velocities[ix + 2] = 0;

    // slightly varied color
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
    blending: THREE.AdditiveBlending, // glow effect
    depthWrite: false
  });

  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // ---- Shape morphing logic ----
  let currentTarget = null;
  let morphSpeed = 0.06;
  let morphBoost = 0; // extra speed when key is pressed

  function generateShape(keyIndex) {
    const newPositions = new Float32Array(particleCount * 3);
    const type = keyIndex % 4; // rotate between 4 shape styles
    const scale = 8 + (keyIndex % 10) * 0.4;

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      const t = Math.random() * Math.PI * 2;
      const p = Math.random() * Math.PI;

      // different shape formulas depending on key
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
    baseHue = (0.55 + keyIndex * 0.05) % 1; // shift color
    morphBoost = 0.2; // quick burst when switching
  }

  // ---- Liquid movement effect ----
  function applyLiquid(ix, time) {
    const x = positions[ix];
    const y = positions[ix + 1];
    const z = positions[ix + 2];

    // small wave forces
    velocities[ix] += Math.sin(y * 0.3 + time * 0.0015) * 0.002;
    velocities[ix + 1] += Math.sin(z * 0.3 + time * 0.0015) * 0.002;
    velocities[ix + 2] += Math.sin(x * 0.3 + time * 0.0015) * 0.002;

    // slow down over time
    velocities[ix] *= 0.97;
    velocities[ix + 1] *= 0.97;
    velocities[ix + 2] *= 0.97;
  }

  // ---- Animate colors over time ----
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

  // ---- Intro animation (plays once at start) ----
  let introTime = 0;
  const introDuration = 4000; // 4 seconds
  let introActive = true;

  function introAnimate(time = 0) {
    if (!introActive) return;

    requestAnimationFrame(introAnimate);
    introTime += 16;

    const pos = geometry.attributes.position.array;

    // loose liquid wobble
    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      const t = time * 0.0005 + i;

      pos[ix] += Math.sin(pos[ix + 1] * 0.5 + t) * 0.02;
      pos[ix + 1] += Math.sin(pos[ix + 2] * 0.5 + t) * 0.02;
      pos[ix + 2] += Math.sin(pos[ix] * 0.5 + t) * 0.02;
    }

    geometry.attributes.position.needsUpdate = true;

    // color wave during intro
    const col = geometry.attributes.color.array;
    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;
      const hue = (baseHue + Math.sin(time * 0.001 + i * 0.0005) * 0.2) % 1;
      color.setHSL(hue, 1, 0.6);

      col[ix] = color.r;
      col[ix + 1] = color.g;
      col[ix + 2] = color.b;
    }

    geometry.attributes.color.needsUpdate = true;

    // slow rotation
    points.rotation.y += 0.0015;
    points.rotation.x += 0.0012;

    renderer.render(scene, camera);

    // switch to main loop after intro
    if (introTime >= introDuration) {
      introActive = false;
      requestAnimationFrame(animate);
    }
  }

  introAnimate();

  // ---- Main animation loop ----
  function animate(time = 0) {
    requestAnimationFrame(animate);

    const pos = geometry.attributes.position.array;
    const speed = morphSpeed + morphBoost;

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3;

      applyLiquid(ix, time);

      // apply velocity
      pos[ix] += velocities[ix];
      pos[ix + 1] += velocities[ix + 1];
      pos[ix + 2] += velocities[ix + 2];

      // move toward target shape if there is one
      if (currentTarget) {
        pos[ix] += (currentTarget[ix] - pos[ix]) * speed;
        pos[ix + 1] += (currentTarget[ix + 1] - pos[ix + 1]) * speed;
        pos[ix + 2] += (currentTarget[ix + 2] - pos[ix + 2]) * speed;
      }
    }

    morphBoost *= 0.9; // fade out boost
    geometry.attributes.position.needsUpdate = true;

    updateColors(time);

    points.rotation.y += 0.0008;
    points.rotation.x += 0.0006;

    renderer.render(scene, camera);
  }

  requestAnimationFrame(animate);

  // ---- Audio system ----
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const activeSources = {};

  // keyboard layout
  const keyMap = [
    'Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0',
    'KeyQ','KeyW','KeyE','KeyR','KeyT','KeyY','KeyU','KeyI','KeyO','KeyP',
    'KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL',
    'KeyZ','KeyX','KeyC','KeyV','KeyB','KeyN'
  ];

  // basic scale
  const baseNotes = [261.63,293.66,329.63,349.23,392.00,440.00,493.88];

  function playSynth(index) {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();

    if (audioContext.state === "suspended") audioContext.resume();

    // low bass hit every 7th key
    if (index % 7 === 0) {
      osc.type = "sine";
      osc.frequency.value = 60 + (index % 3) * 20;

      gain.gain.setValueAtTime(1, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);

      osc.connect(gain).connect(audioContext.destination);
      osc.start();
      osc.stop(audioContext.currentTime + 0.3);
      return null;
    }

    // melodic tone
    osc.type = "triangle";
    const octave = 1 + Math.floor(index / 7);
    osc.frequency.value = baseNotes[index % 7] * octave;

    gain.gain.setValueAtTime(0.5, audioContext.currentTime);

    osc.connect(gain).connect(audioContext.destination);
    osc.start();

    return { osc };
  }

  // key press
  window.addEventListener("keydown", (e) => {
    const idx = keyMap.indexOf(e.code);
    if (idx === -1 || activeSources[idx]) return;

    const src = playSynth(idx);
    if (src) activeSources[idx] = src;

    generateShape(idx); // change shape with key
  });

  // key release
  window.addEventListener("keyup", (e) => {
    const idx = keyMap.indexOf(e.code);
    if (idx === -1) return;

    const src = activeSources[idx];
    if (src) {
      try { src.osc.stop(); } catch {}
      delete activeSources[idx];
    }
  });

  // ---- Resize handling ----
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

});
