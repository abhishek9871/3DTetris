import * as THREE from 'three';

interface Animation {
  update: () => boolean;
}

export class AnimationManager {
  private animations: Map<string, Animation> = new Map();

  public animatePosition(
    object: THREE.Object3D,
    targetPosition: THREE.Vector3,
    duration: number,
    id: string
  ): void {
    this.cancelAnimation(id);

    const startPosition = object.position.clone();
    const startTime = Date.now();

    const animation = {
      update: () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1.0);

        const eased = 1 - Math.pow(1 - progress, 3);

        object.position.lerpVectors(startPosition, targetPosition, eased);

        return progress >= 1.0;
      }
    };

    this.animations.set(id, animation);
  }

  public animateRotation(
    object: THREE.Object3D,
    targetRotation: THREE.Euler,
    duration: number,
    id: string
  ): void {
    this.cancelAnimation(id);

    const startQuaternion = object.quaternion.clone();
    const targetQuaternion = new THREE.Quaternion().setFromEuler(targetRotation);
    const startTime = Date.now();

    const animation = {
      update: () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1.0);

        const eased = 1 - Math.pow(1 - progress, 3);

        object.quaternion.slerpQuaternions(startQuaternion, targetQuaternion, eased);

        return progress >= 1.0;
      }
    };

    this.animations.set(id, animation);
  }

  public animateScale(
    object: THREE.Object3D,
    targetScale: THREE.Vector3,
    duration: number,
    id: string
  ): void {
    this.cancelAnimation(id);

    const startScale = object.scale.clone();
    const startTime = Date.now();

    const animation = {
      update: () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1.0);

        const eased = 1 - Math.pow(1 - progress, 3);

        object.scale.lerpVectors(startScale, targetScale, eased);

        return progress >= 1.0;
      }
    };

    this.animations.set(id, animation);
  }

  public update(): void {
    const toRemove: string[] = [];

    this.animations.forEach((animation, id) => {
      const complete = animation.update();
      if (complete) {
        toRemove.push(id);
      }
    });

    toRemove.forEach(id => this.animations.delete(id));
  }

  public cancelAnimation(id: string): void {
    this.animations.delete(id);
  }

  public dispose(): void {
    this.animations.clear();
  }
}
