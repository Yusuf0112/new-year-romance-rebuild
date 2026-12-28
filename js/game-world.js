
import * as THREE from "three";
import { loadCharacter } from "./core/asset-loader.js";

// ==========================================
// NEW YEAR ROMANCE — GAME WORLD
// Sprint 02: 3D Character Integration
// ==========================================

// GAME CONFIGURATION
const params = new URLSearchParams(location.search);
const pov = params.get("pov") === "sall" ? "sall" : "yusuf";

const container = document.getElementById("game-container");
const loadingScreen = document.getElementById("loading-screen");
const loadingMessage = document.getElementById("loading-message");
const loadingProgress = document.getElementById("loading-progress");
const loadingError = document.getElementById("loading-error");

document.getElementById("pov-label").textContent =
  `POV: ${pov.toUpperCase()}`;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x171322);
scene.fog = new THREE.Fog(0x171322, 25, 90);

const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  150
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

// LIGHTING
scene.add(
  new THREE.HemisphereLight(0xb9c9ff, 0x352431, 2.1)
);

const moon = new THREE.DirectionalLight(0xffd8c2, 2.5);
moon.position.set(-12, 20, 10);
moon.castShadow = true;
moon.shadow.mapSize.set(1024, 1024);
moon.shadow.camera.left = -25;
moon.shadow.camera.right = 25;
moon.shadow.camera.top = 25;
moon.shadow.camera.bottom = -25;
scene.add(moon);

const ambientGlow = new THREE.PointLight(0x8c638d, 18, 35);
ambientGlow.position.set(0, 8, 0);
scene.add(ambientGlow);

// MATERIALS
const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x55515d,
    roughness: 0.95
  }),

  road: new THREE.MeshStandardMaterial({
    color: 0x292631,
    roughness: 0.9
  }),

  building: new THREE.MeshStandardMaterial({
    color: 0x51404b,
    roughness: 0.85
  }),

  roof: new THREE.MeshStandardMaterial({
    color: 0x29202d,
    roughness: 0.9
  }),

  warm: new THREE.MeshStandardMaterial({
    color: 0xffc985,
    emissive: 0xffa84e,
    emissiveIntensity: 2
  }),

  snow: new THREE.MeshStandardMaterial({
    color: 0xe3e3e9,
    roughness: 1
  })
};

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

// ==========================================
// WORLD BUILDING
// ==========================================

function buildWorld() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    materials.ground
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Main square
  addBox(18, 0.12, 18, materials.road, 0, 0.06, 0);

  // Clock tower
  addBox(3, 12, 3, materials.building, 0, 6, -17);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.05, 40),
    new THREE.MeshStandardMaterial({
      color: 0xf1dfc6,
      emissive: 0x4b2a32,
      emissiveIntensity: 0.3
    })
  );

  clockFace.position.set(0, 9, -15.44);
  scene.add(clockFace);

  addBox(0.07, 0.65, 0.04, materials.roof, 0, 9.25, -15.39);

  const hand = addBox(
    0.55, 0.07, 0.04,
    materials.roof,
    0.25, 9, -15.38
  );

  hand.rotation.z = -0.5;

  const towerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(2.7, 3, 4),
    materials.roof
  );

  towerRoof.position.set(0, 13.4, -17);
  towerRoof.rotation.y = Math.PI / 4;
  scene.add(towerRoof);

  // Buildings
  const buildingPositions = [
    [-15, -12],
    [15, -12],
    [-17, 5],
    [17, 5],
    [-14, 17],
    [14, 17],
    [-25, -20],
    [25, -20]
  ];

  buildingPositions.forEach(([x, z], index) => {
    const width = index % 2 === 0 ? 7 : 9;
    const height = 5 + (index % 3);

    addBox(
      width, height, 7,
      materials.building,
      x, height / 2, z
    );

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(width * 0.75, 3, 4),
      materials.roof
    );

    roof.position.set(x, height + 1.5, z);
    roof.rotation.y = Math.PI / 4;
    scene.add(roof);

    for (let floor = 0; floor < 2; floor++) {
      const windowMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(0.9, 1.1),
        materials.warm
      );

      windowMesh.position.set(
        x,
        2 + floor * 2,
        z + 3.53
      );

      scene.add(windowMesh);
    }
  });

  // Street lamps
  const lampPositions = [
    [-7, -7],
    [7, -7],
    [-7, 7],
    [7, 7],
    [-13, 0],
    [13, 0],
    [0, -11]
  ];

  lampPositions.forEach(([x, z]) => {
    addBox(
      0.15, 3, 0.15,
      materials.roof,
      x, 1.5, z
    );

    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      materials.warm
    );

    bulb.position.set(x, 3.1, z);
    scene.add(bulb);

    const lampLight = new THREE.PointLight(
      0xffbd80, 3, 8
    );

    lampLight.position.set(x, 3.1, z);
    scene.add(lampLight);
  });

  // Benches
  [-5, 5].forEach((x) => {
    addBox(2.4, 0.18, 0.7, materials.roof, x, 0.65, 4);
    addBox(2.4, 0.8, 0.15, materials.roof, x, 1.05, 4.28);
    addBox(0.15, 0.6, 0.15, materials.roof, x - 0.9, 0.3, 4);
    addBox(0.15, 0.6, 0.15, materials.roof, x + 0.9, 0.3, 4);
  });

  // Snow patches
  for (let i = 0; i < 45; i++) {
    const snow = new THREE.Mesh(
      new THREE.CircleGeometry(
        0.5 + Math.random() * 1.2,
        12
      ),
      materials.snow
    );

    snow.rotation.x = -Math.PI / 2;

    snow.position.set(
      (Math.random() - 0.5) * 45,
      0.13,
      (Math.random() - 0.5) * 45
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
    if (type !== "idle") {
      chooseAnimation("idle");
    }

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
// PLAYER INPUT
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

  // Avoid starting camera drag on mobile controls.
  if (event.target.closest("#mobile-controls")) return;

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
// VIRTUAL JOYSTICK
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
// PLAYER MOVEMENT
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

    model.position.addScaledVector(
      direction,
      speed * delta
    );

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

  model.position.x = THREE.MathUtils.clamp(
    model.position.x,
    -35,
    35
  );

  model.position.z = THREE.MathUtils.clamp(
    model.position.z,
    -35,
    35
  );

  if (activeMixer) {
    activeMixer.update(delta);
  }
}

// ==========================================
// THIRD-PERSON CAMERA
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

    camera.position.set(0, 4, 7);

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

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
  );
});

// ==========================================
// INITIALIZE
// ==========================================

startGame();
