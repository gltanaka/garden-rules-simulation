import * as T from 'three';
import { OrbitControls } from './vendor/jsm/controls/OrbitControls.js';
import { landscape } from './landscape.mjs';
import { plots } from './rules-data.mjs';

function aerial() {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./aerial-worker.mjs', import.meta.url), { type: 'module' });
    worker.onerror = () => {
      worker.terminate();
      resolve(null);
    };
    worker.onmessage = ({ data }) => {
      worker.terminate();
      if (!data) return resolve(null);
      const texture = new T.Texture(data);
      texture.colorSpace = T.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;
      resolve(texture);
    };
    worker.postMessage('load');
  });
}

export async function createScene(canvas, state, drawLabels) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true, // allow canvas captures after the on-demand frame
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  scene.background = new T.Color('#c4dfee');
  scene.fog = new T.Fog('#e3ede6', 45, 192);
  const sky = new T.Mesh(
    new T.SphereGeometry(300, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;
      void main(){
        float h=clamp(normalize(v).y,0.,1.);
        gl_FragColor=vec4(mix(vec3(.76,.89,.96),vec3(.085,.36,.79),pow(h,.46)),1.);
        #include <colorspace_fragment>
      }`,
    }),
  );
  scene.add(sky);
  const light = new T.DirectionalLight(0xffefd2, 2.45);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, { left: -35, right: 35, top: 35, bottom: -35, near: 1, far: 156 });
  light.shadow.normalBias = 0.027;
  light.shadow.bias = -0.00016;
  // Keep distinct depth maps for the existing and opened fence. Orbiting
  // or wiping can reuse both maps until geometry or the sun changes.
  const proposedLight = light.clone();
  scene.add(light, proposedLight, new T.HemisphereLight(0xfffdf5, 0xffe2bc, 1.52));
  const refresh = new Set();
  const { groups, grass, trees } = landscape(scene);
  if (state.satellite) {
    const map = await aerial().catch(() => null);
    if (map) {
      grass.map.dispose();
      grass.map = map;
    }
    state.satellite = !!map;
  }

  const PI = Math.PI;
  const camera = new T.PerspectiveCamera(36, 1, 0.12, 500);
  const parallel = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500);
  let view = camera,
    stacked = false;
  const controls = new OrbitControls(camera, canvas);
  controls.maxPolarAngle = Math.PI * 0.494;
  controls.minDistance = 3;
  controls.maxDistance = 180;
  controls.rotateSpeed = 0.68;
  controls.zoomSpeed = 1.04;
  controls.screenSpacePanning = false;
  let width = 1,
    height = 1,
    aspect = 1,
    queued = false,
    dirty = true;
  const project = (x, y, z) => new T.Vector3(x, y, z).project(view);
  function draw() {
    queued = false;
    const dual = state.mode === 'side-by-side',
      wipe = state.mode === 'wipe';
    const cut = Math.round(width * (dual ? 0.5 : state.split / 100));

    camera.updateMatrixWorld();
    view = ['top', 'elevation'].includes(state.preset) ? parallel : camera;
    if (view === parallel) {
      const half = camera.position.distanceTo(controls.target) * Math.tan((camera.fov * PI) / 360);
      Object.assign(parallel, { left: -half * aspect, right: half * aspect, top: half, bottom: -half });
      // Back up along the view axis to avoid clipping foreground ground.
      parallel.position
        .copy(camera.position)
        .addScaledVector(camera.getWorldDirection(new T.Vector3()), -135);
      parallel.quaternion.copy(camera.quaternion);
      parallel.updateProjectionMatrix();
      parallel.updateMatrixWorld();
    }
    // Cut away foreground park trees when looking through the perimeter
    // from a low angle. Keep the garden and its structures intact.
    const towardEye = camera.position.clone().sub(controls.target).normalize();
    sky.position.copy(view.position);
    scene.fog.near = view.position.distanceTo(controls.target) + 5;
    scene.fog.far = scene.fog.near + 105;
    for (const tree of trees) {
      const { x, z, h } = tree.userData;
      const dist = (x - controls.target.x) * towardEye.x + (z - controls.target.z) * towardEye.z;
      const visible = dist < 16 || dist * towardEye.y > h + 3;
      if (tree.visible !== visible) dirty = true;
      tree.visible = visible;
    }
    if (dirty) {
      refresh.add('before');
      refresh.add('after');
    }
    renderer.setScissorTest(true);
    for (const side of ['before', 'after']) {
      if (!dual && !wipe && side !== state.mode) continue;
      const start = side === 'before' || (!dual && !wipe) || stacked ? 0 : cut;
      const size = stacked ? width : dual || wipe ? (side === 'before' ? cut : width - cut) : width;
      const half = Math.floor(height / 2);
      const viewportHeight = stacked ? (side === 'before' ? half : height - half) : height;
      const top = stacked && side === 'after' ? half : 0;
      const bottom = height - viewportHeight - top;
      if (!size) continue;
      groups.before.visible = side === 'before';
      groups.after.visible = !groups.before.visible;
      groups.guides.visible = state.envelopes;
      for (const h of [3, 5, 7]) groups['h' + h].visible = state.envelopes && state.levels.has(h);
      renderer.setViewport(dual ? start : 0, bottom, dual ? size : width, viewportHeight);
      renderer.setScissor(start, bottom, size, viewportHeight);
      light.visible = groups.before.visible;
      proposedLight.visible = groups.after.visible;
      renderer.shadowMap.needsUpdate = refresh.delete(side);
      renderer.render(scene, view);
      drawLabels(side, project, { start, size, width, height: viewportHeight, top, dual, stacked });
    }
    dirty = false;
    renderer.setScissorTest(false);
  }
  function invalidate() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  }
  function sun() {
    const angle = T.MathUtils.degToRad(state.sun);
    light.position
      .set(-0.81 * Math.cos(angle), Math.sin(angle), 0.586 * Math.cos(angle))
      .multiplyScalar(82);
    proposedLight.position.copy(light.position);
    dirty = true;
    invalidate();
  }
  function frame() {
    const p = plots.find((p) => p.id.toLowerCase() === state.preset);
    camera.fov = state.preset === 'walk' ? 52 : 36;
    camera.updateProjectionMatrix();
    // Fit to both the vertical and horizontal field, allowing for the UI.
    const fit = (x, y) => Math.max(x / aspect, y) / (2 * Math.tan(T.MathUtils.degToRad(camera.fov / 2)));
    let yaw = 0.305,
      pitch = 0.763,
      dist = fit(50, stacked ? 48 : state.hud ? 46 : 42),
      target = [-1.15, 1.45, 1.12];
    if (p) {
      yaw = p.id === 'A5' ? 2.92 : p.id === 'A6' ? -0.57 : 0.3;
      pitch = p.id === 'A5' ? 0.8 : p.id === 'A6' ? 0.59 : 0.42;
      target = [p.x, (p.height || 4) * 0.46, p.z - 1.7];
      dist = fit(15.8, 14.4);
    } else if (state.preset === 'top') {
      pitch = PI / 2 - 0.0001;
      yaw = 0;
      dist = fit(42, 48);
      target = [0, 0, 0];
    } else if (state.preset === 'elevation') {
      yaw = 0;
      pitch = 0.155;
      dist = fit(42, 20);
      target = [0, 3.4, 0];
    } else if (state.preset === 'walk') {
      target = [-2, 3.55, -5.6];
      yaw = 1.245;
      dist = 23.8;
      pitch = Math.asin(1.85 / dist);
    }
    controls.target.set(...target);
    camera.position.setFromSphericalCoords(dist, PI / 2 - pitch, yaw).add(controls.target);
    controls.update();
    invalidate();
  }
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height, false);
    stacked = state.mode === 'side-by-side' && width < 740 && height > width;
    document.body.classList.toggle('stacked', stacked);
    aspect = (width / height) * (stacked ? 2 : state.mode === 'side-by-side' ? 0.5 : 1);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    frame();
  }
  function zoom(factor) {
    camera.position.sub(controls.target).multiplyScalar(factor).add(controls.target);
    controls.update();
  }
  const ray = new T.Raycaster();
  function hit(evt) {
    const rect = canvas.getBoundingClientRect();
    const x = (evt.clientX - rect.left) / width,
      y = (evt.clientY - rect.top) / height;
    ray.setFromCamera(
      new T.Vector2(
        (state.mode === 'side-by-side' && !stacked ? (x * 2) % 1 : x) * 2 - 1,
        1 - 2 * (stacked ? (y * 2) % 1 : y),
      ),
      view,
    );
    let result,
      nearest = Infinity;
    for (const p of plots) {
      const point = ray.ray.intersectBox(
        new T.Box3(new T.Vector3(p.x - 5, 0, p.z - 8), new T.Vector3(p.x + 5, 1.7, p.z + 8)),
        new T.Vector3(),
      );
      const post = ray.ray.intersectBox(
        new T.Box3(
          new T.Vector3(p.x - 4.4, 0, p.z - 3.7),
          new T.Vector3(p.x + 4.4, p.height || 3, p.z - 0.3),
        ),
        new T.Vector3(),
      );
      for (const pt of [point, post])
        if (pt && pt.distanceTo(view.position) < nearest) {
          result = p;
          nearest = pt.distanceTo(view.position);
        }
    }
    return result;
  }
  controls.addEventListener('change', invalidate);
  sun();
  resize();
  draw();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return { frame, resize, zoom, sun, hit, invalidate };
}
