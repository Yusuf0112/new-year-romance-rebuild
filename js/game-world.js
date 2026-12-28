
import * as THREE from "three";
import { loadCharacter } from "./core/asset-loader.js";

// ==========================================
// NEW YEAR ROMANCE
// SPRINT 07 - CINEMATIC STORY INTERACTION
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
scene.fog = new THREE.FogExp2(0x171322, 0.012);

const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.1, 180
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

scene.add(new THREE.HemisphereLight(0xb9c9ff, 0x352431, 2.1));

const moonLight = new THREE.DirectionalLight(0xffd8c2, 2.5);
moonLight.position.set(-12, 20, 10);
moonLight.castShadow = true;
moonLight.shadow.mapSize.set(1024, 1024);
moonLight.shadow.camera.left = -35;
moonLight.shadow.camera.right = 35;
moonLight.shadow.camera.top = 35;
moonLight.shadow.camera.bottom = -35;
scene.add(moonLight);

const ambientGlow = new THREE.PointLight(0x8c638d, 18, 40);
ambientGlow.position.set(0, 8, 0);
scene.add(ambientGlow);

// ==========================================
// ATMOSPHERE
// ==========================================

const atmosphere = {
  snow: null,
  snowVelocities: [],
  stars: null,
  elapsed: 0
};

function createSnowfall() {
  const count = 1400;
  const positions = new Float32Array(count * 3);

  atmosphere.snowVelocities = [];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 75;
    positions[i * 3 + 1] = Math.random() * 35;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 75;

    atmosphere.snowVelocities.push({
      speed: 1.5 + Math.random() * 3,
      drift: 0.3 + Math.random() * 0.8
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
  );

  atmosphere.snow = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.09,
      transparent: true,
      opacity: 0.8
    })
  );

  scene.add(atmosphere.snow);
}

function createMoon() {
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(3, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe8d1 })
  );

  moonMesh.position.set(-24, 29, -48);
  scene.add(moonMesh);

  const glow = new THREE.PointLight(0xb9c9ff, 45, 100);
  glow.position.set(-24, 27, -43);
  scene.add(glow);

  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(3.8, 32, 32),
    new THREE.MeshBasicMaterial({
      color: 0xb9c9ff,
      transparent: true,
      opacity: 0.09,
      side: THREE.BackSide
    })
  );

  halo.position.copy(moonMesh.position);
  scene.add(halo);
}

function createAtmosphereStars() {
  const positions = [];

  for (let i = 0; i < 450; i++) {
    positions.push(
      (Math.random() - 0.5) * 130,
      20 + Math.random() * 45,
      (Math.random() - 0.5) * 130
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  atmosphere.stars = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({
      color: 0xffe8d5,
      size: 0.16,
      transparent: true,
      opacity: 0.8
    })
  );

  scene.add(atmosphere.stars);
}

function updateAtmosphere(delta) {
  atmosphere.elapsed += delta;

  if (atmosphere.snow) {
    const positions =
      atmosphere.snow.geometry.attributes.position.array;

    for (let i = 0; i < atmosphere.snowVelocities.length; i++) {
      const velocity = atmosphere.snowVelocities[i];
      const index = i * 3;

      positions[index + 1] -= velocity.speed * delta;
      positions[index] +=
        Math.sin(atmosphere.elapsed + i) *
        velocity.drift * delta;

      if (positions[index + 1] < 0) {
        positions[index + 1] = 30 + Math.random() * 5;
        positions[index] = (Math.random() - 0.5) * 75;
        positions[index + 2] = (Math.random() - 0.5) * 75;
      }
    }

    atmosphere.snow.geometry.attributes.position.needsUpdate = true;
  }

  if (atmosphere.stars) {
    atmosphere.stars.material.opacity =
      0.55 + Math.sin(atmosphere.elapsed * 1.5) * 0.2;
  }
}

// ==========================================
// MATERIALS
// ==========================================

const materials = {
  ground: new THREE.MeshStandardMaterial({
    color: 0x77717c, roughness: 0.95
  }),
  road: new THREE.MeshStandardMaterial({
    color: 0x292631, roughness: 0.9
  }),
  roof: new THREE.MeshStandardMaterial({
    color: 0x302735, roughness: 0.95
  }),
  snow: new THREE.MeshStandardMaterial({
    color: 0xe3e6ed, roughness: 1
  }),
  wood: new THREE.MeshStandardMaterial({
    color: 0x65404a, roughness: 0.85
  }),
  metal: new THREE.MeshStandardMaterial({
    color: 0x292530, metalness: 0.65, roughness: 0.4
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

function addCylinder(rt, rb, height, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(rt, rb, height, 10),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

// ==========================================
// BUILDING DETAILS
// ==========================================

function addWindow(x, y, z, width = 1, height = 1.25) {
  const frame = new THREE.MeshStandardMaterial({ color: 0x49313b });
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffd49a,
    emissive: 0xffa84e,
    emissiveIntensity: 1.8
  });

  addBox(width + 0.18, height + 0.18, 0.12, frame, x, y, z);
  addBox(width, height, 0.08, glass, x, y, z + 0.08);
  addBox(0.07, height, 0.1, frame, x, y, z + 0.14);
  addBox(width, 0.07, 0.1, frame, x, y, z + 0.14);
}

function addHouse(x, z, width, height, depth, color) {
  const wall = new THREE.MeshStandardMaterial({ color });
  const trim = new THREE.MeshStandardMaterial({ color: 0x382a35 });

  addBox(width, height, depth, wall, x, height / 2, z);
  addBox(width + 0.2, 0.3, depth + 0.2, trim, x, 0.15, z);

  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.78, 3, 4),
    materials.roof
  );

  roof.position.set(x, height + 1.5, z);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  scene.add(roof);

  const snowRoof = new THREE.Mesh(
    new THREE.ConeGeometry(width * 0.8, 0.35, 4),
    materials.snow
  );

  snowRoof.position.set(x, height + 2.95, z);
  snowRoof.rotation.y = Math.PI / 4;
  scene.add(snowRoof);

  addBox(1.1, 2.1, 0.16, trim, x, 1.05, z + depth / 2 + 0.1);

  addSphere(
    0.07,
    new THREE.MeshStandardMaterial({ color: 0xd8b276 }),
    x + 0.35, 1.05, z + depth / 2 + 0.2
  );

  addWindow(x - width * 0.28, height * 0.55, z + depth / 2 + 0.08);
  addWindow(x + width * 0.28, height * 0.55, z + depth / 2 + 0.08);

  addBox(
    0.7, 1.8, 0.7, trim,
    x + width * 0.28, height + 2.1, z - 0.3
  );

  addBox(
    0.9, 0.2, 0.9, materials.snow,
    x + width * 0.28, height + 3, z - 0.3
  );
}

function addPineTree(x, z, height = 5) {
  const trunk = new THREE.MeshStandardMaterial({ color: 0x49352f });
  const leaves = new THREE.MeshStandardMaterial({ color: 0x244b45 });

  addCylinder(0.18, 0.25, height * 0.35, trunk, x, height * 0.175, z);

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

function addStreetLamp(x, z) {
  addCylinder(0.07, 0.1, 3.2, materials.metal, x, 1.6, z);
  addBox(0.75, 0.1, 0.1, materials.metal, x, 3.1, z);
  addBox(0.55, 0.65, 0.55, materials.metal, x + 0.3, 2.75, z);

  const glow = new THREE.MeshStandardMaterial({
    color: 0xffd49c,
    emissive: 0xffa34f,
    emissiveIntensity: 3
  });

  addSphere(0.2, glow, x + 0.3, 2.75, z);

  const light = new THREE.PointLight(0xffbd80, 2.2, 9);
  light.position.set(x + 0.3, 2.7, z);
  scene.add(light);
}

function addBench(x, z) {
  addBox(2.4, 0.16, 0.65, materials.wood, x, 0.65, z);
  addBox(2.4, 0.15, 0.16, materials.wood, x, 1.1, z - 0.23);
  addBox(2.4, 0.15, 0.16, materials.wood, x, 1.1, z + 0.23);
  addBox(0.14, 0.7, 0.14, materials.metal, x - 0.9, 0.35, z);
  addBox(0.14, 0.7, 0.14, materials.metal, x + 0.9, 0.35, z);
}

function addGarland(x1, x2, y, z) {
  const colors = [0xffc16e, 0xe98b9f, 0x8ac7c1, 0xffe7bd];

  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = x1 + (x2 - x1) * t;
    const drop = Math.sin(t * Math.PI) * 0.8;
    const color = colors[i % colors.length];

    addSphere(
      0.09,
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 2
      }),
      x, y - drop, z
    );
  }
}

// ==========================================
// STORY OBJECTS
// ==========================================

const interactables = [];

function registerInteraction(id, title, description, x, z, radius, dialogue) {
  interactables.push({
    id,
    title,
    description,
    position: new THREE.Vector3(x, 0, z),
    radius,
    dialogue,
    completed: false
  });
}

function createHotChocolate(x, z) {
  const cupMaterial = new THREE.MeshStandardMaterial({
    color: 0xf0dfd0,
    roughness: 0.35
  });

  const cocoaMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a241e,
    roughness: 0.4
  });

  addCylinder(0.16, 0.13, 0.25, cupMaterial, x, 0.87, z);
  addCylinder(0.125, 0.125, 0.015, cocoaMaterial, x, 1.005, z);

  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.09, 0.025, 8, 16),
    cupMaterial
  );

  handle.position.set(x + 0.15, 0.88, z);
  scene.add(handle);

  const steamMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.45
  });

  for (let i = 0; i < 3; i++) {
    const steam = new THREE.Mesh(
      new THREE.TorusGeometry(0.045, 0.008, 6, 12),
      steamMaterial
    );

    steam.position.set(x + (i - 1) * 0.04, 1.12 + i * 0.07, z);
    steam.rotation.x = Math.PI / 2;
    scene.add(steam);
  }
}

function createLetter(x, z) {
  const paper = new THREE.MeshStandardMaterial({
    color: 0xe8d8bd,
    roughness: 0.9
  });

  const letter = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 0.025, 0.42),
    paper
  );

  letter.position.set(x, 0.79, z);
  letter.rotation.y = -0.2;
  letter.castShadow = true;
  scene.add(letter);

  const seal = new THREE.MeshStandardMaterial({
    color: 0x8d4057,
    roughness: 0.6
  });

  addSphere(0.055, seal, x, 0.81, z);
}

// ==========================================
// STORY DIALOGUE
// ==========================================

const story = {
  bench: {
    yusuf: [
      "Aku masih ingat tempat ini.",
      "Dulu, kami sering duduk di sini setelah berjalan mengelilingi kota.",
      "Empat tahun berlalu... dan bangku ini masih ada.",
      "Entah apakah Sall masih mengingatnya."
    ],
    sall: [
      "Bangku ini...",
      "Dulu, ada seseorang yang selalu duduk di sebelahku.",
      "Aku pernah berpikir kami akan kembali ke sini bersama.",
      "Ternyata waktu berjalan lebih cepat dari yang kukira."
    ]
  },

  cocoa: {
    yusuf: [
      "Hot chocolate. Minuman favorit Sall.",
      "Dulu aku selalu membelikannya satu saat udara mulai dingin.",
      "Aku bahkan masih ingat bagaimana dia meniup permukaannya sebelum minum.",
      "Hal-hal kecil ternyata sulit dilupakan."
    ],
    sall: [
      "Hot chocolate...",
      "Yusuf selalu ingat kalau aku tidak suka minuman yang terlalu panas.",
      "Kadang aku bertanya-tanya apakah dia masih mengingat hal sekecil itu.",
      "Atau mungkin hanya aku yang belum benar-benar melupakannya."
    ]
  },

  letter: {
    yusuf: [
      "Surat yang tidak pernah kukirim.",
      "Aku menulisnya sebelum pergi empat tahun lalu.",
      "Ada banyak hal yang seharusnya kujelaskan kepadanya.",
      "Aku pikir diam adalah cara terbaik untuk melindunginya.",
      "Mungkin justru diamlah yang paling menyakitinya."
    ],
    sall: [
      "Surat ini...",
      "Apa mungkin ini ada hubungannya dengan kepergiannya?",
      "Selama ini aku hanya punya pertanyaan tanpa jawaban.",
      "Aku ingin tahu kenapa dia pergi tanpa mengatakan apa pun."
    ]
  },

  clock: {
    yusuf: [
      "Jam menara kota.",
      "Sebentar lagi tahun baru.",
      "Tiket keretaku menunjukkan pukul enam pagi.",
      "Aku hanya punya malam ini untuk menentukan apa yang harus kulakukan."
    ],
    sall: [
      "Sebentar lagi tahun baru.",
      "Nenek selalu bilang, malam pergantian tahun adalah waktu untuk membuat janji baru.",
      "Tapi ada satu janji lama yang masih ingin kutepati.",
      "Aku berharap malam ini membawa sebuah jawaban."
    ]
  }
};

// ==========================================
// INTERACTION UI
// ==========================================

const interactionPrompt = document.createElement("div");
interactionPrompt.id = "interaction-prompt";
interactionPrompt.innerHTML = `
  <span class="interaction-key">E</span>
  <span id="interaction-prompt-text">INTERACT</span>
`;

document.body.appendChild(interactionPrompt);

const dialoguePanel = document.createElement("div");
dialoguePanel.id = "dialogue-panel";
dialoguePanel.innerHTML = `
  <div class="dialogue-topline">
    <span class="dialogue-brand">NEW YEAR ROMANCE</span>
    <span id="dialogue-pov"></span>
  </div>
  <div id="dialogue-title"></div>
  <div id="dialogue-description"></div>
  <div id="dialogue-text"></div>
  <div class="dialogue-bottom">
    <span id="dialogue-progress"></span>
    <span class="dialogue-next">E / TAP TO CONTINUE</span>
  </div>
  <button id="dialogue-close" type="button">CLOSE ×</button>
`;

document.body.appendChild(dialoguePanel);

const mobileInteract = document.createElement("button");
mobileInteract.id = "mobile-interact";
mobileInteract.type = "button";
mobileInteract.textContent = "INTERACT";
document.body.appendChild(mobileInteract);

const promptText = document.getElementById("interaction-prompt-text");
const dialogueTitle = document.getElementById("dialogue-title");
const dialogueDescription = document.getElementById("dialogue-description");
const dialogueText = document.getElementById("dialogue-text");
const dialogueProgress = document.getElementById("dialogue-progress");
const dialoguePOV = document.getElementById("dialogue-pov");
const dialogueClose = document.getElementById("dialogue-close");

let nearbyInteraction = null;
let activeDialogue = null;
let dialogueIndex = 0;

function showPrompt(interaction) {
  promptText.textContent = interaction.title.toUpperCase();
  interactionPrompt.classList.add("visible");
  mobileInteract.classList.add("visible");
}

function hidePrompt() {
  interactionPrompt.classList.remove("visible");
  mobileInteract.classList.remove("visible");
}

function openDialogue(interaction) {
  if (activeDialogue) return;

  activeDialogue = interaction;
  dialogueIndex = 0;

  hidePrompt();

  dialogueTitle.textContent = interaction.title;
  dialogueDescription.textContent = interaction.description;
  dialoguePOV.textContent = `POV: ${pov.toUpperCase()}`;

  dialoguePanel.classList.add("visible");

  renderDialogueLine();
}

function renderDialogueLine() {
  if (!activeDialogue) return;

  const lines = activeDialogue.dialogue[pov];

  dialogueText.textContent = lines[dialogueIndex];

  dialogueProgress.textContent =
    `${String(dialogueIndex + 1).padStart(2, "0")} / ${String(lines.length).padStart(2, "0")}`;
}

function advanceDialogue() {
  if (!activeDialogue) return;

  const lines = activeDialogue.dialogue[pov];

  if (dialogueIndex < lines.length - 1) {
    dialogueIndex++;
    renderDialogueLine();
  } else {
    closeDialogue();
  }
}

function closeDialogue() {
  activeDialogue = null;
  dialoguePanel.classList.remove("visible");
}

dialogueClose.addEventListener("click", closeDialogue);

dialoguePanel.addEventListener("click", (event) => {
  if (event.target === dialoguePanel) return;
});

mobileInteract.addEventListener("click", () => {
  if (activeDialogue) {
    advanceDialogue();
  } else if (nearbyInteraction) {
    openDialogue(nearbyInteraction);
  }
});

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

  if (currentAction) currentAction.fadeOut(0.2);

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

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) {
    event.preventDefault();
  }

  if (event.code === "KeyE" && !event.repeat) {
    if (activeDialogue) {
      advanceDialogue();
    } else if (nearbyInteraction) {
      openDialogue(nearbyInteraction);
    }
  }

  if (event.code === "Escape" && activeDialogue) {
    closeDialogue();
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
  if (activeDialogue) return;

  dragging = true;
  lastPointerX = event.clientX;
  lastPointerY = event.clientY;

  renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", (event) => {
  if (!dragging || activeDialogue) return;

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
  if (activeDialogue) return;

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

  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
}

function releaseJoystick() {
  joystickPointer = null;
  joystickX = 0;
  joystickY = 0;
  joystickKnob.style.transform = "translate(0, 0)";
}

joystickArea.addEventListener("pointerdown", (event) => {
  if (joystickPointer !== null || activeDialogue) return;

  joystickPointer = event.pointerId;
  joystickArea.setPointerCapture(event.pointerId);
  updateJoystick(event);
});

joystickArea.addEventListener("pointermove", (event) => {
  if (event.pointerId === joystickPointer) updateJoystick(event);
});

joystickArea.addEventListener("pointerup", releaseJoystick);
joystickArea.addEventListener("pointercancel", releaseJoystick);
joystickArea.addEventListener("lostpointercapture", releaseJoystick);

// ==========================================
// RUN BUTTON
// ==========================================

const runButton = document.getElementById("run-button");

runButton.addEventListener("pointerdown", (event) => {
  if (activeDialogue) return;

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
  if (!activeCharacter || activeDialogue) return;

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
    keys.ShiftLeft || keys.ShiftRight || runningTouch;

  if (moving) {
    input.normalize();

    const direction = new THREE.Vector3(input.x, 0, input.y);
    direction.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);

    const speed = running ? 5 : 2.5;
    model.position.addScaledVector(direction, speed * delta);

    const targetRotation = Math.atan2(direction.x, direction.z);
    let difference = targetRotation - model.rotation.y;

    difference = Math.atan2(Math.sin(difference), Math.cos(difference));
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
// INTERACTION DETECTION
// ==========================================

function updateInteractions() {
  if (!activeCharacter || activeDialogue) {
    nearbyInteraction = null;
    hidePrompt();
    return;
  }

  const playerPosition = activeCharacter.model.position;

  let nearest = null;
  let nearestDistance = Infinity;

  for (const item of interactables) {
    const distance = playerPosition.distanceTo(item.position);

    if (distance <= item.radius && distance < nearestDistance) {
      nearest = item;
      nearestDistance = distance;
    }
  }

  nearbyInteraction = nearest;

  if (nearest) {
    showPrompt(nearest);
  } else {
    hidePrompt();
  }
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

  const horizontalDistance = Math.cos(pitch) * cameraDistance;

  const desired = new THREE.Vector3(
    position.x + Math.sin(yaw) * horizontalDistance,
    position.y + cameraHeight + Math.sin(pitch) * cameraDistance,
    position.z + Math.cos(yaw) * horizontalDistance
  );

  camera.position.lerp(desired, Math.min(1, delta * 8));
  camera.lookAt(target);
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

  addBox(9, 0.12, 100, materials.road, 0, 0.06, 0);

  addBox(
    22, 0.16, 22,
    new THREE.MeshStandardMaterial({ color: 0x514c57 }),
    0, 0.08, 0
  );

  const sidewalk = new THREE.MeshStandardMaterial({ color: 0x8c8490 });

  addBox(2, 0.2, 100, sidewalk, -5.5, 0.1, 0);
  addBox(2, 0.2, 100, sidewalk, 5.5, 0.1, 0);

  // CLOCK TOWER

  const towerMaterial = new THREE.MeshStandardMaterial({ color: 0x69515a });

  addBox(4, 13, 4, towerMaterial, 0, 6.5, -19);
  addBox(4.5, 0.3, 4.5, materials.roof, 0, 12.9, -19);

  const towerRoof = new THREE.Mesh(
    new THREE.ConeGeometry(3.3, 4, 4),
    materials.roof
  );

  towerRoof.position.set(0, 15, -19);
  towerRoof.rotation.y = Math.PI / 4;
  scene.add(towerRoof);

  const clockFace = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 48),
    new THREE.MeshStandardMaterial({ color: 0xf2dfbd })
  );

  clockFace.position.set(0, 9, -16.94);
  scene.add(clockFace);

  addBox(0.08, 0.75, 0.05, materials.roof, 0, 9.2, -16.88);
  addBox(0.65, 0.08, 0.05, materials.roof, 0.25, 9, -16.87);

  // HOUSES

  addHouse(-17, -12, 8, 6, 8, 0x805c68);
  addHouse(17, -12, 8, 7, 8, 0x675b70);
  addHouse(-19, 9, 9, 6, 8, 0x8b685d);
  addHouse(19, 9, 9, 7, 8, 0x6c626f);
  addHouse(-27, -25, 8, 7, 8, 0x786174);
  addHouse(27, -25, 8, 6, 8, 0x92705e);
  addHouse(-28, 23, 9, 8, 8, 0x79677c);
  addHouse(28, 23, 9, 7, 8, 0x80635e);

  // LAMPS

  [
    [-8, -8], [8, -8], [-8, 8], [8, 8],
    [-7, -22], [7, -22], [-7, 22], [7, 22]
  ].forEach(([x, z]) => addStreetLamp(x, z));

  // BENCHES

  addBench(-5, 5);
  addBench(5, 5);

  // STORY OBJECTS

  createHotChocolate(-4.4, 5);
  createLetter(4.5, 5);

  registerInteraction(
    "bench",
    "The Old Park Bench",
    "A familiar place beneath the winter sky.",
    -5, 5, 3.2,
    story.bench
  );

  registerInteraction(
    "cocoa",
    "A Cup of Hot Chocolate",
    "A little warmth on a freezing night.",
    -4.4, 5, 2.5,
    story.cocoa
  );

  registerInteraction(
    "letter",
    "The Unsent Letter",
    "Some words were never given a chance to be heard.",
    4.5, 5, 2.5,
    story.letter
  );

  registerInteraction(
    "clock",
    "The Clock Tower",
    "The final moments of the year are approaching.",
    0, -16, 4,
    story.clock
  );

  // TREES

  [
    [-12, -15, 7], [12, -15, 6],
    [-13, 15, 7], [13, 15, 7],
    [-25, -10, 8], [25, -10, 8],
    [-25, 15, 7], [25, 15, 8],
    [-10, 28, 6], [10, 28, 6]
  ].forEach(([x, z, height]) => addPineTree(x, z, height));

  // NEW YEAR LIGHTS

  addGarland(-7, 7, 5, -8);
  addGarland(-7, 7, 5, 8);

  // SNOW PATCHES

  for (let i = 0; i < 65; i++) {
    const snow = new THREE.Mesh(
      new THREE.CircleGeometry(0.5 + Math.random() * 1.2, 14),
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

  createSnowfall();
  createMoon();
  createAtmosphereStars();

  console.log("[NYR] Winter town and story objects ready.");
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
  updateAtmosphere(delta);
  updateInteractions();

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

    await loadGLB("yusuf", "./assets/characters/yusuf.glb", 1.8);

    loadingMessage.textContent = "Loading Sall...";
    loadingProgress.style.width = "65%";

    await loadGLB("sall", "./assets/characters/sall.glb", 1.65);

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
    loadingError.textContent = error.message || "Unknown loading error.";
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
