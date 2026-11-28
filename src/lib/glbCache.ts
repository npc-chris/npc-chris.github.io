import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const normalizedModelCache = new Map<string, Promise<THREE.Group>>();
const loader = new GLTFLoader();

const SHARED_ASCII_MATERIAL = new THREE.MeshStandardMaterial({
  color: new THREE.Color(0xe6e6e6),
  roughness: 0.48,
  metalness: 0.24,
  flatShading: false,
  side: THREE.DoubleSide,
});

function buildNormalizedModel(url: string): Promise<THREE.Group> {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      (gltf) => {
        const root = gltf.scene;
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
        const scale = 1.85 / maxDim;

        const wrapper = new THREE.Group();
        root.position.sub(center);
        wrapper.add(root);
        wrapper.scale.setScalar(scale);
        wrapper.updateMatrixWorld(true);

        const sphere = new THREE.Sphere();
        new THREE.Box3().setFromObject(wrapper).getBoundingSphere(sphere);
        if (sphere.radius > 0.0001) {
          const normScale = 1.0 / sphere.radius;
          wrapper.scale.multiplyScalar(normScale);
          wrapper.updateMatrixWorld(true);
          const adjustedCenter = new THREE.Vector3();
          new THREE.Box3().setFromObject(wrapper).getCenter(adjustedCenter);
          wrapper.position.sub(adjustedCenter);
        }

        wrapper.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.material = SHARED_ASCII_MATERIAL;
            if (child.geometry && !child.geometry.attributes.normal) {
              child.geometry.computeVertexNormals();
            }
          }
        });

        resolve(wrapper);
      },
      undefined,
      (err) => {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    );
  });
}

export function loadNormalizedGlb(url: string): Promise<THREE.Group> {
  let cached = normalizedModelCache.get(url);
  if (!cached) {
    cached = buildNormalizedModel(url).catch((err) => {
      normalizedModelCache.delete(url);
      throw err;
    });
    normalizedModelCache.set(url, cached);
  }
  return cached;
}
