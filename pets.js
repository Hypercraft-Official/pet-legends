import * as THREE from 'three';

export class PetSystem {
    constructor(scene, player, ui) {
        this.scene = scene;
        this.player = player;
        this.ui = ui;
        this.equippedPets = [];
        
        // Zbalansowane statystyki
        this.rarities = {
            'Common':    { color: 0x888888, mult: 1, glow: false },
            'Rare':      { color: 0x2196f3, mult: 2.5, glow: false },
            'Epic':      { color: 0x9c27b0, mult: 8, glow: true },
            'Legendary': { color: 0xffeb3b, mult: 25, glow: true },
            'Mythical':  { color: 0xff0044, mult: 100, glow: true }
        };

        this.addPet('Piesek', 'Common');
    }

    addPet(name, rarity) {
        const conf = this.rarities[rarity];
        const geo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
        
        // Premium Materiały
        const mat = new THREE.MeshPhysicalMaterial({ 
            color: conf.color, 
            metalness: conf.glow ? 0.8 : 0.2, 
            roughness: conf.glow ? 0.2 : 0.8,
            emissive: conf.glow ? conf.color : 0x000000,
            emissiveIntensity: conf.glow ? 0.5 : 0
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        this.scene.add(mesh);

        this.equippedPets.push({ 
            mesh, rarity, multiplier: conf.mult, 
            baseY: 0, isAttacking: false, target: null 
        });
        
        this.ui.updatePower(this.getTotalMultiplier());
    }

    getTotalMultiplier() {
        return this.equippedPets.reduce((acc, pet) => acc + pet.multiplier, 0) || 1;
    }

    attackAnimation(targetPos) {
        this.equippedPets.forEach(pet => {
            pet.isAttacking = true;
            pet.target = targetPos.clone();
            setTimeout(() => pet.isAttacking = false, 500);
        });
    }

    update(dt, time, isCinematic) {
        if(isCinematic) return; // Chowaj pety podczas wykluwania
        
        this.equippedPets.forEach((pet, index) => {
            if (pet.isAttacking && pet.target) {
                // Doskok do skrzynki
                pet.mesh.position.lerp(pet.target, 15 * dt);
                pet.mesh.rotation.x += 10 * dt;
            } else {
                // Formacja wachlarza za graczem
                const angle = (index / Math.max(1, this.equippedPets.length - 1)) * Math.PI - (Math.PI / 2);
                const radius = 2.5;
                const targetX = this.player.mesh.position.x - Math.sin(angle) * radius;
                const targetZ = this.player.mesh.position.z - Math.cos(angle) * radius;
                const floatY = this.player.mesh.position.y + Math.sin(time * 4 + index) * 0.3;

                pet.mesh.position.lerp(new THREE.Vector3(targetX, floatY, targetZ), 5 * dt);
                
                // Patrzenie w stronę ruchu, delikatny tilt
                const lookAtPos = this.player.mesh.position.clone();
                lookAtPos.y = pet.mesh.position.y;
                pet.mesh.lookAt(lookAtPos);
            }
        });
    }
}