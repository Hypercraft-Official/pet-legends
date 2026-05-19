import * as THREE from 'three';

export class EggSystem {
    constructor(game) {
        this.game = game;
        this.ui = game.ui;
        this.pets = game.petSystem;
        this.eggCost = 100;

        this.chances = [
            { r: 'Common', c: 60 }, { r: 'Rare', c: 25 }, 
            { r: 'Epic', c: 10 }, { r: 'Legendary', c: 4 }, { r: 'Mythical', c: 1 }
        ];
    }

    buyEgg() {
        if (this.game.player.stats.coins >= this.eggCost) {
            this.ui.removeCoins(this.eggCost);
            this.playCinematic();
        }
    }

    playCinematic() {
        this.game.isCinematic = true;
        const cinematicDiv = document.getElementById('egg-cinematic');
        const text = document.getElementById('egg-reveal-text');
        const flash = document.getElementById('white-flash');
        
        cinematicDiv.classList.remove('hidden');
        text.innerText = "Wykluwanie...";

        // Stwórz jajko przed kamerą
        const eggGeo = new THREE.SphereGeometry(1, 32, 32);
        eggGeo.scale(1, 1.3, 1);
        const eggMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0.5 });
        const eggMesh = new THREE.Mesh(eggGeo, eggMat);
        
        // Ustawienie przed kamerą
        const camDir = new THREE.Vector3();
        this.game.cameraObj.camera.getWorldDirection(camDir);
        eggMesh.position.copy(this.game.cameraObj.camera.position).add(camDir.multiplyScalar(4));
        this.game.scene.add(eggMesh);

        // Animacja CSS-like w JS
        let shake = setInterval(() => {
            eggMesh.rotation.z = (Math.random() - 0.5) * 0.5;
            eggMesh.rotation.y += 0.2;
            eggMesh.scale.setScalar(1 + Math.random()*0.1);
        }, 50);

        setTimeout(() => {
            clearInterval(shake);
            flash.classList.add('flash-active');
            
            setTimeout(() => {
                this.game.scene.remove(eggMesh);
                const result = this.rollPet();
                text.innerText = `Zdobyłeś: ${result}!`;
                this.pets.addPet(`Zwierzak ${result}`, result);
                
                flash.classList.remove('flash-active');
                
                setTimeout(() => {
                    cinematicDiv.classList.add('hidden');
                    this.game.isCinematic = false;
                }, 2000);
            }, 500);
        }, 2500);
    }

    rollPet() {
        const rand = Math.random() * 100;
        let cum = 0;
        for (let p of this.chances) {
            cum += p.c;
            if (rand <= cum) return p.r;
        }
        return 'Common';
    }
}