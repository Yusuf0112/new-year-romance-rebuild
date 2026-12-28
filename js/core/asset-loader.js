
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function loadCharacter(path, targetHeight = 1.8) {
  return new Promise((resolve, reject) => {
    loader.load(path, (gltf) => {
      const model = gltf.scene;

      model.updateMatrixWorld(true);

      const before = new THREE.Box3().setFromObject(model);
      const originalSize = new THREE.Vector3();
      before.getSize(originalSize);

      console.log("========== NYR MODEL DIAGNOSTIC ==========");
      console.log("File:", path);
      console.log("Original dimensions:", originalSize);
      console.log("Original scale:", model.scale);
      console.log("Original position:", model.position);
      console.log("Target height:", targetHeight);

      if (originalSize.y <= 0) {
        reject(new Error("Invalid model height"));
        return;
      }

      const factor = targetHeight / originalSize.y;
      model.scale.multiplyScalar(factor);

      model.updateMatrixWorld(true);

      const after = new THREE.Box3().setFromObject(model);
      const finalSize = new THREE.Vector3();
      after.getSize(finalSize);

      model.position.y -= after.min.y;
      model.updateMatrixWorld(true);

      model.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });

      console.log("Final dimensions:", finalSize);
      console.log("Applied factor:", factor);
      console.log("==========================================");

      const mixer = new THREE.AnimationMixer(model);
      const actions = {};

      gltf.animations.forEach((clip) => {
        actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
      });

      resolve({
        model,
        mixer,
        actions,
        animations: gltf.animations.map((clip) => clip.name)
      });
    }, undefined, reject);
  });
}
