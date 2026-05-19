import * as THREE from 'three';

export class CameraManager {
    constructor(scene, player) {
        this.player = player;
        this.camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.offset = new THREE.Vector3(0, 5, 8);
        this.targetPos = new THREE.Vector3();
        this.targetLookAt = new THREE.Vector3();
        
        this.baseFov = 70;
        this.sprintFov = 85;
    }

    update(dt, isSprinting) {
        // Płynne podążanie
        const idealPos = this.player.mesh.position.clone().add(this.offset);
        const idealLookAt = this.player.mesh.position.clone().add(new THREE.Vector3(0, 1.5, 0));

        this.targetPos.lerp(idealPos, 10 * dt);
        this.targetLookAt.lerp(idealLookAt, 15 * dt);

        this.camera.position.copy(this.targetPos);
        this.camera.lookAt(this.targetLookAt);

        // Dynamiczne FOV przy sprincie (efekt pędu)
        const targetFov = isSprinting ? this.sprintFov : this.baseFov;
        this.camera.fov += (targetFov - this.camera.fov) * 5 * dt;
        this.camera.updateProjectionMatrix();
    }
}