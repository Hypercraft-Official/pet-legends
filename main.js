import * as THREE from 'three';
import { Player } from './player.js';
import { CameraManager } from './camera.js';
import { WorldManager } from './world.js';
import { UIManager } from './ui.js';
import { PetSystem } from './pets.js';

class Game {
    constructor() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87CEEB);
        this.scene.fog = new THREE.FogExp2(0x87CEEB, 0.015); // Dodaje głębię

        this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Miękkie, piękne cienie
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping; // Kinowe kolory
        this.renderer.toneMappingExposure = 1.2;
        document.getElementById('game-container').appendChild(this.renderer.domElement);

        this.clock = new THREE.Clock();
        this.ui = new UIManager(this);
        this.world = new WorldManager(this.scene);
        this.player = new Player(this.scene);
        this.cameraObj = new CameraManager(this.scene, this.player);
        this.petSystem = new PetSystem(this.scene, this.player, this.ui);

        this.isCinematic = false;
        this.init();
    }

    init() {
        this.world.loadWorld('Spawn Hub');
        
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2(0, 0); // Środek ekranu (celownik)

        window.addEventListener('resize', () => this.onWindowResize());
        window.addEventListener('mousedown', () => this.onClick());

        this.animate();
    }

    onClick() {
        if (this.isCinematic) return;
        this.raycaster.setFromCamera(this.mouse, this.cameraObj.camera);
        const intersects = this.raycaster.intersectObjects(this.world.chests);
        
        if (intersects.length > 0) {
            const totalDamage = this.player.stats.baseDamage * this.petSystem.getTotalMultiplier();
            this.world.damageChest(intersects[0].object, totalDamage, this.ui);
            this.petSystem.attackAnimation(intersects[0].object.position);
        }
    }

    onWindowResize() {
        this.cameraObj.camera.aspect = window.innerWidth / window.innerHeight;
        this.cameraObj.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const dt = Math.min(this.clock.getDelta(), 0.1); // Zapobiega lag-skokom
        const time = this.clock.getElapsedTime();

        if (!this.isCinematic) {
            this.player.update(dt, this.cameraObj.camera);
            this.cameraObj.update(dt, this.player.isSprinting);
        }

        this.petSystem.update(dt, time, this.isCinematic);
        this.world.update(dt); // Cząsteczki i rotacje

        this.renderer.render(this.scene, this.cameraObj.camera);
    }
}

new Game();