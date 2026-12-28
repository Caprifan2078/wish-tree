import * as THREE from 'three';

const _billboardParentQ = new THREE.Quaternion();

/** Faces an object to the camera even when it sits inside the rotating tree group. */
export function billboardToCamera(obj: THREE.Object3D, camera: THREE.Camera) {
  const parent = obj.parent;
  if (parent) {
    parent.getWorldQuaternion(_billboardParentQ).invert();
    obj.quaternion.copy(_billboardParentQ).multiply(camera.quaternion);
  } else {
    obj.quaternion.copy(camera.quaternion);
  }
}
