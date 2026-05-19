import * as THREE from 'three';

export class Player {
    constructor(scene) {
        this.scene = scene;
        
        // Ciało gracza
        const geo = new THREE.CapsuleGeometry(0.5, 1, 4, 16);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1 });
        this.mesh = new THREE.Mesh(geo, mat);
        this.mesh.position.y = 1;
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);

        this.velocity = new THREE.Vector3();
        this.speed = 12;
        this.jumpForce = 12;
        this.gravity = -30;
        this.canJump = true;
        this.isSprinting = false;

        this.stats = { coins: 0, gems: 0, xp: 0, level: 1, baseDamage: 1 };
        this.keys = {};

        document.addEventListener('keydown', (e) => this.keys[e.code] = true);
        document.addEventListener('keyup', (e) => this.keys[e.code] = false);
    }

    update(dt, camera) {
        const dir = new THREE.Vector3(
            (this.keys['KeyD'] ? 1 : 0) - (this.keys['KeyA'] ? 1 : 0),
            0,
            (this.keys['KeyW'] ? 1 : 0) - (this.keys['KeyS'] ? 1 : 0)
        ).normalize();

        this.isSprinting = this.keys['ShiftLeft'] && dir.lengthSq() > 0;
        const currentSpeed = this.isSprinting ? this.speed * 1.6 : this.speed;

        if (dir.lengthSq() > 0) {
            const camDir = new THREE.Vector3();
            camera.getWorldDirection(camDir);
            camDir.y = 0; camDir.normalize();

            const right = new THREE.Vector3().crossVectors(camDir, new THREE.Vector3(0, 1, 0));
            const moveVec = camDir.multiplyScalar(dir.z).add(right.multiplyScalar(dir.x));

            // Miękkie przyspieszenie (Lerp)
            this.velocity.x += (moveVec.x * currentSpeed - this.velocity.x) * 10 * dt;
            this.velocity.z += (moveVec.z * currentSpeed - this.velocity.z) * 10 * dt;
        } else {
            this.velocity.x -= this.velocity.x * 10 * dt;
            this.velocity.z -= this.velocity.z * 10 * dt;
        }

        if (this.keys['Space'] && this.canJump) {
            this.velocity.y = this.jumpForce;
            this.canJump = false;
        }

        this.velocity.y += this.gravity * dt;
        this.mesh.position.addScaledVector(this.velocity, dt);

        if (this.mesh.position.y <= 1) {
            this.mesh.position.y = 1;
            this.velocity.y = 0;
            this.canJump = true;
        }
    }
}