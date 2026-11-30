// The corner mascot's three.js scene. Imported only with import() so three.js stays out of
// the first page load.
import {
  AmbientLight,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  Timer,
  WebGLRenderer,
} from "three";

import type { ShibaClip, ShibaDurations } from "@/lib/mascot/shiba-machine";

import { createShibaRig } from "./shiba-rig";

/** Model height in world units; the camera is framed around it. */
const HEIGHT = 1;
/** Three-quarter view so the round face and the curled tail both show. */
const FRONT_YAW = -0.45;
/** Side view used while running, so the lowered head of the run clip reads as a dash. */
const RUN_YAW = Math.PI / 2;
const TURN_SPEED = 7;
/** Camera distance: close while standing, a step back while running side-on (longer body). */
const NEAR = HEIGHT * 2.55;
const FAR = HEIGHT * 3.1;

export interface MascotScene {
  durations: ShibaDurations;
  play: (clip: ShibaClip) => void;
  dispose: () => void;
}

export interface MascotSceneOptions {
  reducedMotion: boolean;
  /** Called every animation frame with the seconds since the last one. */
  onFrame: (dt: number) => void;
}

export async function createMascotScene(
  host: HTMLElement,
  options: MascotSceneOptions,
): Promise<MascotScene> {
  const renderer = new WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  host.appendChild(canvas);

  const scene = new Scene();
  // Same light recipe as the garden: warm sun, soft sky fill
  scene.add(new HemisphereLight(0xf7f5ef, 0x8a876d, 1.1), new AmbientLight(0xffffff, 0.25));
  const sun = new DirectionalLight(0xfff2e1, 2.6);
  sun.position.set(-1.5, 3, 3);
  scene.add(sun);

  // Close framing: the Shiba fills most of its corner box (Minh wanted it big, not a sticker)
  const camera = new PerspectiveCamera(28, 1, 0.1, 20);
  let distance = NEAR;
  let targetDistance = NEAR;
  const aim = () => {
    camera.position.set(0, HEIGHT * 0.6, distance);
    camera.lookAt(0, HEIGHT * 0.48, 0);
  };
  aim();

  let rig: Awaited<ReturnType<typeof createShibaRig>>;
  try {
    rig = await createShibaRig(HEIGHT);
  } catch (error) {
    renderer.dispose();
    canvas.remove();
    throw error;
  }
  scene.add(rig.root);
  let yaw = FRONT_YAW;
  let targetYaw = FRONT_YAW;
  rig.turn.rotation.y = yaw;

  const resize = () => {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  const timer = new Timer();
  let frame = 0;
  const loop = (time: number) => {
    timer.update(time);
    // A long gap (tab in the background) should not fast-forward the animation
    const dt = Math.min(timer.getDelta(), 0.1);
    options.onFrame(dt);
    const ease = Math.min(1, dt * TURN_SPEED);
    yaw += (targetYaw - yaw) * ease;
    rig.turn.rotation.y = yaw;
    distance += (targetDistance - distance) * ease;
    aim();
    rig.update(dt);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(loop);
  };

  const start = () => {
    if (frame === 0 && !document.hidden) frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  // Nothing to draw while the tab is hidden; saves battery on phones
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener("visibilitychange", onVisibility);

  if (options.reducedMotion) {
    // One still frame of the idle pose instead of a running animation
    rig.update(0);
    renderer.render(scene, camera);
  } else {
    start();
  }

  return {
    durations: rig.durations,
    play: (clip) => {
      targetYaw = clip === "run" ? RUN_YAW : FRONT_YAW;
      targetDistance = clip === "run" ? FAR : NEAR;
      rig.play(clip);
    },
    dispose: () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      rig.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
