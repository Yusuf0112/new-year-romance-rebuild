
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function loadCharacter(path, targetHeight = 1.8) {
  return new Promise((resolve, reject) => {
    loader.load(
      path,
      (gltf) => {
        const model = gltf.scene;

        // Reset transform sebelum mengukur ukuran asli.
        model.scale.setScalar(1);
        model.position.set(0, 0, 0);

        const bounds = new THREE.Box3().setFromObject(model);
        const originalHeight = bounds.max.y - bounds.min.y;

        if (!Number.isFinite(originalHeight) || originalHeight <= 0) {
          reject(new Error("Ukuran model GLB tidak valid."));
          return;
        }

        // Normalisasi tinggi karakter.
        const scaleFactor = targetHeight / originalHeight;
        model.scale.setScalar(scaleFactor);

        // Posisikan kaki tepat di atas ground.
        const scaledBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= scaledBounds.min.y;

        model.traverse((object) => {
          if (object.isMesh) {
            object.castShadow = true;
            object.receiveShadow = true;
          }
        });

        const mixer = new THREE.AnimationMixer(model);
        const actions = {};

        gltf.animations.forEach((clip) => {
          actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
        });

        console.log("Character loaded:", path);
        console.log("Original height:", originalHeight);
        console.log("Scale factor:", scaleFactor);
        console.log("Final height:", targetHeight);

        resolve({
          model,
          mixer,
          actions,
          animations: gltf.animations.map((clip) => clip.name)
        });
      },
      undefined,
      (error) => reject(error)
    );
  });
}
