
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function loadCharacter(path, targetHeight = 1.8) {
  return new Promise((resolve, reject) => {
    loader.load(
      path,
      (gltf) => {
        const model = gltf.scene;

        // Pertahankan transform bawaan GLB.
        model.updateMatrixWorld(true);

        const originalBounds = new THREE.Box3().setFromObject(model);
        const originalHeight =
          originalBounds.max.y - originalBounds.min.y;

        if (!Number.isFinite(originalHeight) || originalHeight <= 0) {
          reject(new Error("Invalid GLB character dimensions."));
          return;
        }

        // Kalibrasi berdasarkan tinggi aktual model.
        const factor = targetHeight / originalHeight;
        model.scale.multiplyScalar(factor);

        model.updateMatrixWorld(true);

        // Pastikan kaki karakter berada di ground.
        const finalBounds = new THREE.Box3().setFromObject(model);
        model.position.y -= finalBounds.min.y;

        model.updateMatrixWorld(true);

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

        console.log("[NYR] Character:", path);
        console.log("[NYR] Original height:", originalHeight);
        console.log("[NYR] Scale factor:", factor);
        console.log("[NYR] Target height:", targetHeight);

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
