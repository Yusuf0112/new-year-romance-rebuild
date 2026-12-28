
import * as THREE from "three";
import { loadCharacter } from "./core/asset-loader.js";

// ==========================================
// NEW YEAR ROMANCE
// ANIME CINEMATIC WINTER TOWN
// ==========================================

const params = new URLSearchParams(location.search);
const pov = params.get("pov") === "sall" ? "sall" : "yusuf";

const container = document.getElementById("game-container");
const loadingScreen = document.getElementById("loading-screen");
const loadingMessage = document.getElementById("loading-message");
const loadingProgress = document.getElementById("loading-progress");
const loadingError = document.getElementById("loading-error");

document.getElementById("pov-label").textContent =
  `POV: ${pov.toUpperCase()}`;

// ==========================================
// SCENE
// ==========================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x171322);
scene.fog = new THREE.Fog(0x171322, 30, 100);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  180
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

// ==========================================
// LIGHTING
// ==========================================

scene.add(
  new THREE.HemisphereLight(0xb9c9ff, 0x352431, 2.1)
);

const moon = new THREE.DirectionalLight(0xffd8c2, 2.5);
moon.position.set(-12, 20, 10);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -35;
moon.shadow.camera.right = 35;
moon.shadow.camera.top = 35;
moon.shadow.camera.bottom = -35;
scene.add(moon);

const ambientGlow = new THREE.PointLight(0x8c638d, 18, 40);
ambientGlow.position.set(0, 8, 0);
scene.add(ambientGlow);

// ==========================================
// MATERIALS
// ==========================================

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x77717c,
    roughness: 0.95
  }),

  road: new THREE.MeshStandardMaterial({
    color: 0x292631,
    roughness: 0.9
  }),

  roof: new THREE.MeshStandardMaterial({
    color: 0x302735,
    roughness: 0.95
  }),

  snow: new THREE.MeshStandardMaterial({
    color: 0xe3e6ed,
    roughness: 1
  }),

  wood: new THREE.MeshStandardMaterial({
    color: 0x65404a,
    roughness: 0.85
  }),

  metal: new THREE.MeshStandardMaterial({
    color: 0x292530,
    metalness: 0.65,
    roughness: 0.4
  })
};

// ==========================================
// GEOMETRY HELPERS
// ==========================================

function addBox(width, height, depth, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

function addSphere(radius, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 16, 12),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  scene.add(mesh);

  return mesh;
}

function addCylinder(
  radiusTop,
  radiusBottom,
  height,
  material,
  x,
  y,
  z
) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(
      radiusTop,
      radiusBottom,
      height,
      10
    ),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

// ==========================================
// WINDOWS
// ==========================================

function addWindow(x, y, z, width = 1, height = 1.25) {
  const frame = new THREE.MeshStandardMaterial({
    color: 0x49313b,
    roughness: 0.8
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0xffd49a,
    emissive: 0xffa84e,
    emissiveIntensity: 1.8,
    roughness: 0.4
  });

  addBox(width + 0.18, height + 0.18, 0.12,
    frame, x, y, z);

  addBox(width, height, 0.08,
    glass, x, y, z + 0.08);

  addBox(0.07, height, 0.1,
    frame, x, y, z + 0.14);

  addBox(width, 0.07, 0.1,
    frame, x, y, z + 0.14);
}

// ==========================================
// HOUSES
// ==========================================

function addHouse(x, z, width, height, depth, color) {
  const wall = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.9
  });

  const trim = new THREE.MeshStandardMaterial({
    color: 0x382a35,
    roughness: 0.8
  });

  addBox(width, height, depth,
    wall, x, height / 2, z);

  addBox(width + 0.2, 0.3, depth + 0.2,
    trim, x, 0.15, z);

  // Roof
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.78, 3, 4),
    materials.roof
  );

  roof.position.set(x, height + 1.5, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);

  // Snow roof
  const snowRoof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.8, 0.35, 4),
    materials.snow
  );

  snowRoof.position.set(x, height + 2.95, z);
  snowRoof.rotation.y = Math.PI / 4;
  scene.add(snowRoof);

  // Front door
  addBox(1.1, 2.1, 0.16,
    trim, x, 1.05, z + depth / 2 + 0.1);

  addSphere(
    0.07,
    new THREE.MeshStandardMaterial({
      color: 0xd8b276,
      metalness: 0.7
    }),
    x + 0.35,
    1.05,
    z + depth / 2 + 0.2
  );

  // Windows
  addWindow(
    x - width * 0.28,
    height * 0.55,
    z + depth / 2 + 0.08
  );

  addWindow(
    x + width * 0.28,
    height * 0.55,
    z + depth / 2 + 0.08
  );

  // Chimney
  addBox(
    0.7, 1.8, 0.7,
    trim,
    x + width * 0.28,
    height + 2.1,
    z - 0.3
  );

  addBox(
    0.9, 0.2, 0.9,
    materials.snow,
    x + width * 0.28,
    height + 3,
    z - 0.3
  );
}

// ==========================================
// PINE TREES
// ==========================================

function addPineTree(x, z, height = 5) {
  const trunk = new THREE.MeshStandardMaterial({
    color: 0x49352f
  });

  const leaves = new THREE.MeshStandardMaterial({
    color: 0x244b45,
    roughness: 1
  });

  addCylinder(
    0.18, 0.25, height * 0.35,
    trunk,
    x, height * 0.175, z
  );

  for (let i = 0; i < 3; i++) {
    const radius = height * (0.35 - i * 0.075);
    const treeHeight = height * 0.48;
    const treeY = height * 0.25 + i * height * 0.2;

    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(radius, treeHeight, 7),
      leaves
    );

    cone.position.set(x, treeY, z);
    cone.castShadow = true;
    scene.add(cone);

    const snow = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.8, height * 0.12, 7),
      materials.snow
    );

    snow.position.set(x, treeY + height * 0.17, z);
    scene.add(snow);
  }
}

// ==========================================
// STREET LAMPS
// ==========================================

function addStreetLamp(x, z) {
  addCylinder(
    0.07, 0.1, 3.2,
    materials.metal,
    x, 1.6, z
  );

  addBox(
    0.75, 0.1, 0.1,
    materials.metal,
    x, 3.1, z
  );

  addBox(
    0.55, 0.65, 0.55,
    materials.metal,
    x + 0.3, 2.75, z
  );

  const glow = new THREE.MeshStandardMaterial({
    color: 0xffd49c,
    emissive: 0xffa34f,
    emissiveIntensity: 3
  });

  addSphere(0.2, glow, x + 0.3, 2.75, z);

  const light = new THREE.PointLight(
    0xffbd80,
    2.2,
    9
  );

  light.position.set(x + 0.3, 2.7, z);
  scene.add(light);
}

// ==========================================
// BENCH
// ==========================================

function addBench(x, z) {
  addBox(2.4, 0.16, 0.65,
    materials.wood, x, 0.65, z);

  addBox(2.4, 0.15, 0.16,
    materials.wood, x, 1.1, z - 0.23);

  addBox(2.4, 0.15, 0.16,
    materials.wood, x, 1.1, z + 0.23);

  addBox(0.14, 0.7, 0.14,
    materials.metal, x - 0.9, 0.35, z);

  addBox(0.14, 0.7, 0.14,
    materials.metal, x + 0.9, 0.35, z);
}

// ==========================================
// NEW YEAR GARLAND
// ==========================================

function addGarland(x1, x2, y, z) {
  const colors = [
    0xffc16e,
    0xe98b9f,
    0x8ac7c1,
    0xffe7bd
  ];

  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = x1 + (x2 - x1) * t;
    const drop = Math.sin(t * Math.PI) * 0.8;
    const color = colors[i % colors.length];

    const bulbMaterial = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 2
    });

    addSphere(0.09, bulbMaterial, x, y - drop, z);
  }
}

// ==========================================
// WORLD BUILDING
// ==========================================

function buildWorld() {
  // Ground
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    materials.ground
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Road
  addBox(
    9, 0.12, 100,
    materials.road,
    0, 0.06, 0
  );

  // Town square
  addBox(
    22, 0.16, 22,
    new THREE.MeshStandardMaterial({
      color: 0x514c57,
      roughness: 0.9
    }),
    0, 0.08, 0
  );

  // Sidewalk
  const sidewalk = new THREE.MeshStandardMaterial({
    color: 0x8c8490,
    roughness: 1
  });

  addBox(2, 0.2, 100, sidewalk, -5.5, 0.1, 0);
  addBox(2, 0.2, 100, sidewalk, 5.5, 0.1, 0);

  // Clock tower
  const towerMaterial = new THREE.MeshStandardMaterial({
    color: 0x69515a,
    roughness: 0.9
  });

  addBox(
    4, 13, 4,
    towerMaterial,
    0, 6.5, -19
  );

  addBox(
    4.5, 0.3, 4.5,
    materials.roof,
    0, 12.9, -19
  );

  const towerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.3, 4, 4),
    materials.roof
  );

  towerRoof.position.set(0, 15, -19);
  towerRoof.rotation.y = Math.PI / 4;
  towerRoof.castShadow = true;
  scene.add(towerRoof);

  // Clock
  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 48),
    new THREE.MeshStandardMaterial({
      color: 0xf2dfbd,
      roughness: 0.6
    })
  );

  clockFace.position.set(0, 9, -16.94);
  scene.add(clockFace);

  addBox(
    0.08, 0.75, 0.05,
    materials.roof,
    0, 9.2, -16.88
  );

  addBox(
    0.65, 0.08, 0.05,
    materials.roof,
    0.25, 9, -16.87
  );

  // Houses
  addHouse(-17, -12, 8, 6, 8, 0x805c68);
  addHouse(17, -12, 8, 7, 8, 0x675b70);
  addHouse(-19, 9, 9, 6, 8, 0x8b685d);
  addHouse(19, 9, 9, 7, 8, 0x6c626f);
  addHouse(-27, -25, 8, 7, 8, 0x786174);
  addHouse(27, -25, 8, 6, 8, 0x92705e);
  addHouse(-28, 23, 9, 8, 8, 0x79677c);
  addHouse(28, 23, 9, 7, 8, 0x80635e);

  // Street lamps
  [
    [-8, -8],
    [8, -8],
    [-8, 8],
    [8, 8],
    [-7, -22],
    [7, -22],
    [-7, 22],
    [7, 22]
  ].forEach(([x, z]) => addStreetLamp(x, z));

  // Benches
  addBench(-5, 5);
  addBench(5, 5);

  // Trees
  [
    [-12, -15, 7],
    [12, -15, 6],
    [-13, 15, 7],
    [13, 15, 7],
    [-25, -10, 8],
    [25, -10, 8],
    [-25, 15, 7],
    [25, 15, 8],
    [-10, 28, 6],
    [10, 28, 6]
  ].forEach(([x, z, height]) => {
    addPineTree(x, z, height);
  });

  // New Year lights
  addGarland(-7, 7, 5, -8);
  addGarland(-7, 7, 5, 8);

  // Snow patches
  for (let i = 0; i < 65; i++) {
    const snow = new THREE.Mesh(
      new THREE.CircleGeometry(
        0.5 + Math.random() * 1.2,
        14
      ),
      materials.snow
    );

    snow.rotation.x = -Math.PI / 2;

    snow.position.set(
      (Math.random() - 0.5) * 65,
      0.17,
      (Math.random() - 0.5) * 65
    );

    scene.add(snow);
  }

  // Stars
  const starPositions = [];

  for (let i = 0; i < 500; i++) {
    starPositions.push(
      (Math.random() - 0.5) * 130,
      15 + Math.random() * 50,
      (Math.random() - 0.5) * 130
    );
  }

  const starGeometry = new THREE.BufferGeometry();

  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
  );

  const stars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
      color: 0xffe7d0,
      size: 0.13
    })
  );

  scene.add(stars);

  console.log("[NYR] Anime cinematic winter town ready.");
}

// ==========================================
// CHARACTER SYSTEM
// ==========================================

const characters = {};

let activeCharacter = null;
let activeMixer = null;
let activeActions = {};
let currentAction = null;

async function loadGLB(name, path, targetHeight) {
  const character = await loadCharacter(path, targetHeight);

  character.model.name = name;
  scene.add(character.model);

  characters[name] = {
    model: character.model,
    mixer: character.mixer,
    actions: character.actions,
    clips: character.animations
  };

  console.log(`[NYR] ${name} loaded successfully.`);
  console.log(`[NYR] ${name} animations:`, character.animations);

  return characters[name];
}

function chooseAnimation(type) {
  if (!activeCharacter) return;

  const patterns = {
    idle: ["idle", "stand", "standing"],
    walk: ["walk", "walking"],
    run: ["run", "running", "jog"]
  };

  const keys = Object.keys(activeActions);

  const found = keys.find((key) =>
    patterns[type].some((pattern) => key.includes(pattern))
  );

  if (!found) {
    if (type !== "idle") chooseAnimation("idle");
    return;
  }

  const nextAction = activeActions[found];

  if (currentAction === nextAction) return;

  if (currentAction) {
    currentAction.fadeOut(0.2);
  }

  nextAction.reset().fadeIn(0.2).play();
  currentAction = nextAction;
}

let yaw = 0;

// ==========================================
// POV
// ==========================================

function selectPOV(name) {
  if (!characters[name]) {
    throw new Error(`Character "${name}" was not loaded.`);
  }

  Object.entries(characters).forEach(([key, character]) => {
    character.model.visible = key === name;
  });

  activeCharacter = characters[name];
  activeMixer = activeCharacter.mixer;
  activeActions = activeCharacter.actions;
  currentAction = null;

  activeCharacter.model.position.set(0, 0, 0);
  yaw = 0;

  chooseAnimation("idle");
}

// ==========================================
// INPUT
// ==========================================

const keys = {};

let joystickX = 0;
let joystickY = 0;
let runningTouch = false;

let pitch = 0.16;
const cameraDistance = 4;
const cameraHeight = 1.35;

window.addEventListener("keydown", (event) => {
  keys[event.code] = true;

  if (
    ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)
  ) {
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  keys[event.code] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach((key) => {
    keys[key] = false;
  });

  runningTouch = false;
  joystickX = 0;
  joystickY = 0;
});

// ==========================================
// CAMERA DRAG
// ==========================================

let dragging = false;
let lastPointerX = 0;
let lastPointerY = 0;

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse" && event.button !== 0) return;

  dragging = true;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;

  renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", (event) => {
  if (!dragging) return;

  const dx = event.clientX - lastPointerX;
  const dy = event.clientY - lastPointerY;

  yaw -= dx * 0.005;

  pitch = THREE.MathUtils.clamp(
    pitch + dy * 0.003,
    -0.05,
    0.85
  );

  lastPointerX = event.clientX;
  lastPointerY = event.clientY;
});

function stopCameraDrag() {
  dragging = false;
}

renderer.domElement.addEventListener("pointerup", stopCameraDrag);
renderer.domElement.addEventListener("pointercancel", stopCameraDrag);

// ==========================================
// JOYSTICK
// ==========================================

const joystickArea = document.getElementById("joystick-area");
const joystickKnob = document.getElementById("joystick-knob");

let joystickPointer = null;

function updateJoystick(event) {
  const rect = joystickArea.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const max = 40;
  const length = Math.hypot(dx, dy);

  if (length > max) {
    dx = (dx / length) * max;
    dy = (dy / length) * max;
  }

  joystickX = dx / max;
  joystickY = dy / max;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;
}

function releaseJoystick() {
  joystickPointer = null;
  joystickX = 0;
  joystickY = 0;
  joystickKnob.style.transform = "translate(0, 0)";
}

joystickArea.addEventListener("pointerdown", (event) => {
  if (joystickPointer !== null) return;

  joystickPointer = event.pointerId;
  joystickArea.setPointerCapture(event.pointerId);
  updateJoystick(event);
});

joystickArea.addEventListener("pointermove", (event) => {
  if (event.pointerId === joystickPointer) {
    updateJoystick(event);
  }
});

joystickArea.addEventListener("pointerup", releaseJoystick);
joystickArea.addEventListener("pointercancel", releaseJoystick);
joystickArea.addEventListener("lostpointercapture", releaseJoystick);

// ==========================================
// RUN BUTTON
// ==========================================

const runButton = document.getElementById("run-button");

runButton.addEventListener("pointerdown", (event) => {
  runningTouch = true;
  runButton.setPointerCapture(event.pointerId);
});

runButton.addEventListener("pointerup", () => {
  runningTouch = false;
});

runButton.addEventListener("pointercancel", () => {
  runningTouch = false;
});

runButton.addEventListener("lostpointercapture", () => {
  runningTouch = false;
});

// ==========================================
// MOVEMENT
// ==========================================

const clock = new THREE.Clock();

function updatePlayer(delta) {
  if (!activeCharacter) return;

  const model = activeCharacter.model;

  const forwardInput =
    (keys.KeyW || keys.ArrowUp ? 1 : 0) -
    (keys.KeyS || keys.ArrowDown ? 1 : 0) -
    joystickY;

  const sideInput =
    (keys.KeyD || keys.ArrowRight ? 1 : 0) -
    (keys.KeyA || keys.ArrowLeft ? 1 : 0) +
    joystickX;

  const input = new THREE.Vector2(sideInput, forwardInput);
  const moving = input.length() > 0.12;

  const running =
    keys.ShiftLeft ||
    keys.ShiftRight ||
    runningTouch;

  if (moving) {
    input.normalize();

    const direction = new THREE.Vector3(
      input.x,
      0,
      input.y
    );

    direction.applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      yaw
    );

    const speed = running ? 5 : 2.5;

    model.position.addScaledVector(direction, speed * delta);

    const targetRotation = Math.atan2(
      direction.x,
      direction.z
    );

    let difference = targetRotation - model.rotation.y;

    difference = Math.atan2(
      Math.sin(difference),
      Math.cos(difference)
    );

    model.rotation.y += difference * Math.min(1, 10 * delta);

    chooseAnimation(running ? "run" : "walk");
  } else {
    chooseAnimation("idle");
  }

  model.position.x = THREE.MathUtils.clamp(model.position.x, -35, 35);
  model.position.z = THREE.MathUtils.clamp(model.position.z, -35, 35);

  if (activeMixer) activeMixer.update(delta);
}

// ==========================================
// THIRD PERSON CAMERA
// ==========================================

function updateCamera(delta) {
  if (!activeCharacter) return;

  const position = activeCharacter.model.position;

  const target = new THREE.Vector3(
    position.x,
    position.y + 1.15,
    position.z
  );

  const horizontalDistance =
    Math.cos(pitch) * cameraDistance;

  const desired = new THREE.Vector3(
    position.x + Math.sin(yaw) * horizontalDistance,
    position.y + cameraHeight +
      Math.sin(pitch) * cameraDistance,
    position.z + Math.cos(yaw) * horizontalDistance
  );

  camera.position.lerp(
    desired,
    Math.min(1, delta * 8)
  );

  camera.lookAt(target);
}

// ==========================================
// GAME LOOP
// ==========================================

let gameStarted = false;

function animate() {
  if (!gameStarted) return;

  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);

  updatePlayer(delta);
  updateCamera(delta);

  renderer.render(scene, camera);
}

// ==========================================
// START GAME
// ==========================================

async function startGame() {
  try {
    loadingMessage.textContent = "Building the winter town...";
    loadingProgress.style.width = "20%";

    buildWorld();

    loadingMessage.textContent = "Loading Yusuf...";
    loadingProgress.style.width = "35%";

    await loadGLB(
      "yusuf",
      "./assets/characters/yusuf.glb",
      1.8
    );

    loadingMessage.textContent = "Loading Sall...";
    loadingProgress.style.width = "65%";

    await loadGLB(
      "sall",
      "./assets/characters/sall.glb",
      1.65
    );

    loadingMessage.textContent = "Preparing your perspective...";
    loadingProgress.style.width = "90%";

    selectPOV(pov);

    loadingProgress.style.width = "100%";
    loadingMessage.textContent = "Welcome to New Year Romance.";

    gameStarted = true;

    setTimeout(() => {
      loadingScreen.classList.add("hidden");
    }, 700);

    animate();

    console.log("[NYR] Game started.");
    console.log("[NYR] Active POV:", pov);

  } catch (error) {
    console.error("[NYR] Game initialization failed:", error);

    loadingMessage.textContent = "Unable to start the game.";
    loadingError.textContent =
      error.message || "Unknown loading error.";

    loadingProgress.style.width = "100%";
  }
}

// ==========================================
// RESPONSIVE
// ==========================================

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
});

// ==========================================
// INITIALIZE
// ==========================================

startGame();
