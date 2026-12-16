import * as THREE from 'three';

export function createFirstPersonCamera(camera, canvas) {
  let enabled = false;
  let dragging = false;
  let lastX = 0, lastY = 0;
  let yaw = 0, pitch = -0.035;
  let targetYaw = 0, targetPitch = -0.035;
  const minPitch = -0.55, maxPitch = 0.42;

  function pointerDown(e) {
    if (!enabled) return;
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    canvas.setPointerCapture?.(e.pointerId);
  }
  function pointerMove(e) {
    if (!enabled || !dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    targetYaw -= dx * 0.0032;
    targetPitch -= dy * 0.0025;
    targetPitch = THREE.MathUtils.clamp(targetPitch, minPitch, maxPitch);
  }
  function pointerUp() { dragging = false; }
  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);
  canvas.addEventListener('contextmenu', e => e.preventDefault());

  return {
    enable() { enabled = true; },
    update(delta) {
      yaw = THREE.MathUtils.damp(yaw, targetYaw, 9, delta);
      pitch = THREE.MathUtils.damp(pitch, targetPitch, 9, delta);
      camera.position.set(0, 1.72, 15);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
    }
  };
}
