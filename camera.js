import * as THREE from 'three';

export function createFirstPersonCamera(camera, canvas) {
  let enabled = false;
  let dragging = false;

  let lastX = 0;
  let lastY = 0;

  let yaw = 0;
  let pitch = -0.055;

  let targetYaw = 0;
  let targetPitch = -0.055;

  const MIN_PITCH = -0.48;
  const MAX_PITCH = 0.30;

  const PLAYER_HEIGHT = 1.65;
  const PLAYER_Z = 18;

  canvas.style.touchAction = 'none';

  function pointerDown(e) {
    if (!enabled) return;

    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;

    canvas.setPointerCapture?.(e.pointerId);
  }

  function pointerMove(e) {
    if (!enabled || !dragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;

    lastX = e.clientX;
    lastY = e.clientY;

    targetYaw -= dx * 0.0025;
    targetPitch -= dy * 0.002;

    targetPitch = THREE.MathUtils.clamp(
      targetPitch,
      MIN_PITCH,
      MAX_PITCH
    );
  }

  function pointerUp() {
    dragging = false;
  }

  canvas.addEventListener('pointerdown', pointerDown);
  canvas.addEventListener('pointermove', pointerMove);
  canvas.addEventListener('pointerup', pointerUp);
  canvas.addEventListener('pointercancel', pointerUp);

  canvas.addEventListener('contextmenu', e => {
    e.preventDefault();
  });

  return {
    enable() {
      enabled = true;
      yaw = 0;
      pitch = -0.055;
      targetYaw = 0;
      targetPitch = -0.055;
    },

    update(delta) {
      yaw = THREE.MathUtils.damp(
        yaw,
        targetYaw,
        8,
        delta
      );

      pitch = THREE.MathUtils.damp(
        pitch,
        targetPitch,
        8,
        delta
      );

      camera.position.set(
        0,
        PLAYER_HEIGHT,
        PLAYER_Z
      );

      camera.rotation.order = 'YXZ';
      camera.rotation.set(pitch, yaw, 0);
    }
  };
}
