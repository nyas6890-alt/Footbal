import * as THREE from 'three';
import { createScene } from './scene.js';
import { createFirstPersonCamera } from './camera.js';
import { buildStadium } from './stadium.js';
import { bindUI } from './ui.js';

const canvas = document.querySelector('#game-canvas');
const loading = document.querySelector('#loading');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const { scene, camera } = createScene();
const stadium = buildStadium(scene);
const view = createFirstPersonCamera(camera, canvas);

let entered = false;
let lastTime = 0;

bindUI({
  onEnter(name) {
    entered = true;
    document.querySelector('#player-label').textContent = `بازیکن: ${name}`;
    document.querySelector('#start-screen').classList.add('hidden');
    document.querySelector('#help-panel').classList.remove('hidden');
    view.enable();
  },
  onSoundChange(enabled) {
    // Sound playback is introduced in a later project phase.
    document.querySelector('#sound-toggle').textContent = enabled ? 'روشن' : 'خاموش';
  }
});

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);

function animate(time) {
  requestAnimationFrame(animate);
  const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
  lastTime = time;
  stadium.update(delta, time / 1000);
  view.update(delta);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
loading.classList.add('hidden');
