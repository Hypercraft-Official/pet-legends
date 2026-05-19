import * as THREE from 'three';

export class WorldManager {
    constructor(scene) {
        this.scene = scene;
        this.chests = [];
        this.particles = [];
        
        // Epickie Oświetlenie
        this.hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
        this.scene.add(this.hemiLight);
        
        this.dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
        this.dirLight.position.set(20, 40, 20);
        this.dirLight.castShadow = true;
        this.dirLight.shadow.mapSize.width = 2048;
        this.dirLight.shadow.mapSize.height = 2048;
        this.scene.add(this.dirLight);

        // Balans Światów
        this.worlds = {
            'Spawn Hub': { color: '#4caf50', bg: 0x87CEEB, hp: 10, coins: 5 },
            'Forest':    { color: '#1b5e20', bg: 0x4db6ac, hp: 50, coins: 30 },
            'Desert':    { color: '#edc9af', bg: 0xffb74d, hp: 250, coins: 150 },
            'Snow':      { color: '#e0f7fa', bg: 0xb2ebf2, hp: 1000, coins: 700 },
            'Space':     { color: '#111122', bg: 0x000000, hp: 25000, coins: 20000 }
        };

        this.woodTexture = this.createWoodTexture();
    }

    createWoodTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 256; canvas.height = 256;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#8B4513'; ctx.fillRect(0,0,256,256);
        ctx.fillStyle = '#A0522D';
        for(let i=0; i<15; i++) {
            ctx.fillRect(0, Math.random()*256, 256, Math.random()*20);
        }
        return new THREE.CanvasTexture(canvas);
    }

    loadWorld(worldName) {
        const config = this.worlds[worldName];
        this.scene.background = new THREE.Color(config.bg);
        this.scene.fog.color.setHex(config.bg);

        this.chests.forEach(c => this.scene.remove(c));
        this.chests = [];
        if(this.floor) this.scene.remove(this.floor);

        // Generowanie proceduralnej podłogi
        const canvas = document.createElement('canvas');
        canvas.width = 512; canvas.height = 512;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = config.color; ctx.fillRect(0,0,512,512);
        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        for(let i=0; i<2000; i++) ctx.fillRect(Math.random()*512, Math.random()*512, 2, 2);
        
        const floorTex = new THREE.CanvasTexture(canvas);
        floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
        floorTex.repeat.set(20, 20);

        const geo = new THREE.PlaneGeometry(200, 200);
        const mat = new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 });
        this.floor = new THREE.Mesh(geo, mat);
        this.floor.rotation.x = -Math.PI / 2;
        this.floor.receiveShadow = true;
        this.scene.add(this.floor);

        this.spawnChests(20, config);
    }

    spawnChests(count, config) {
        const geo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
        // Premium materiał skrzyni
        const mat = new THREE.MeshStandardMaterial({ 
            map: this.woodTexture, roughness: 0.4, metalness: 0.1 
        });
        
        for (let i = 0; i < count; i++) {
            const chest = new THREE.Mesh(geo, mat);
            chest.position.set((Math.random() - 0.5) * 60, 0.75, (Math.random() - 0.5) * 60);
            chest.userData = { hp: config.hp, maxHp: config.hp, value: config.coins };
            chest.castShadow = true; chest.receiveShadow = true;
            this.scene.add(chest);
            this.chests.push(chest);
        }
    }

    createExplosion(position) {
        const geo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
        const mat = new THREE.MeshStandardMaterial({ color: 0xffd700, emissive: 0xffaa00 });
        for(let i=0; i<8; i++) {
            const p = new THREE.Mesh(geo, mat);
            p.position.copy(position);
            p.velocity = new THREE.Vector3((Math.random()-0.5)*10, Math.random()*10, (Math.random()-0.5)*10);
            p.life = 1.0;
            this.scene.add(p);
            this.particles.push(p);
        }
    }

    damageChest(chest, amount, ui) {
        chest.userData.hp -= amount;
        ui.createFloatingText(`-${Math.floor(amount)}`, chest.position);

        chest.scale.set(0.8, 0.8, 0.8);
        setTimeout(() => { if(chest) chest.scale.set(1, 1, 1); }, 100);

        if (chest.userData.hp <= 0) {
            ui.addCoins(chest.userData.value);
            this.createExplosion(chest.position);
            this.scene.remove(chest);
            const index = this.chests.indexOf(chest);
            if (index > -1) this.chests.splice(index, 1);
            
            // Respawn
            setTimeout(() => this.spawnChests(1, { hp: chest.userData.maxHp, coins: chest.userData.value }), 2000);
        }
    }

    update(dt) {
        // Fizyka cząsteczek
        for(let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.life -= dt;
            if(p.life <= 0) {
                this.scene.remove(p);
                this.particles.splice(i, 1);
                continue;
            }
            p.velocity.y -= 20 * dt; // Grawitacja
            p.position.addScaledVector(p.velocity, dt);
            p.rotation.x += dt * 5; p.rotation.y += dt * 5;
            p.scale.setScalar(p.life);
        }
    }
}