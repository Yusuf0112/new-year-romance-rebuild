
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();

export function loadCharacter(path, targetHeight = 1.8) {
  return new Promise((resolve, reject) => {
    loader.load(
      path,
      (gltf) => {
        const model = gltf.scene;

        const bounds = new THREE.Box3().setFromObject(model);
        const originalHeight = bounds.max.y - bounds.min.y;

        if (originalHeight > 0) {
          model.scale.setScalar(targetHeight / originalHeight);
        }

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
