import { EggSystem } from './eggs.js';

export class UIManager {
    constructor(game) {
        this.game = game;
        this.stats = game.player.stats;
        this.eggSystem = new EggSystem(game);
        
        this.coinUI = document.getElementById('coin-count');
        this.xpFill = document.getElementById('xp-bar-fill');
        this.lvlBadge = document.getElementById('level-badge');
        this.powerUI = document.getElementById('power-count');

        document.getElementById('buy-egg-btn').addEventListener('click', () => this.eggSystem.buyEgg());

        // System Teleportów z wymogami poziomu
        document.querySelectorAll('.world-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const world = e.target.getAttribute('data-world');
                const reqLvl = parseInt(e.target.innerText.match(/\d+/)[0]);
                
                if (this.stats.level >= reqLvl) {
                    this.game.world.loadWorld(world);
                    // Odsunięcie gracza na środek
                    this.game.player.mesh.position.set(0,1,0);
                } else {
                    alert(`Wymagany poziom: ${reqLvl}`);
                }
            });
        });
    }

    updatePower(mult) {
        this.powerUI.innerText = `${mult.toFixed(1)}x`;
    }

    addCoins(amount) {
        this.stats.coins += amount;
        this.coinUI.innerText = this.stats.coins;
        this.coinUI.parentElement.style.transform = 'scale(1.15)';
        setTimeout(() => this.coinUI.parentElement.style.transform = 'scale(1)', 150);
        this.addXP(Math.max(10, amount / 5)); 
    }

    removeCoins(amount) {
        this.stats.coins -= amount;
        this.coinUI.innerText = this.stats.coins;
    }

    addXP(amount) {
        this.stats.xp += amount;
        const requiredXP = this.stats.level * 100 * (this.stats.level * 0.5); // Skalowanie RPG
        if (this.stats.xp >= requiredXP) {
            this.stats.level++;
            this.stats.xp = 0;
            this.lvlBadge.innerText = this.stats.level;
            this.lvlBadge.style.transform = 'scale(1.5) rotate(360deg)';
            this.lvlBadge.style.transition = '0.5s';
            setTimeout(() => this.lvlBadge.style.transform = 'scale(1) rotate(0deg)', 500);
        }
        this.xpFill.style.width = `${Math.min(100, (this.stats.xp / requiredXP) * 100)}%`;
    }

    createFloatingText(text, pos3D) {
        const vec = pos3D.clone();
        vec.project(this.game.cameraObj.camera);
        
        const x = (vec.x * .5 + .5) * window.innerWidth;
        const y = (vec.y * -.5 + .5) * window.innerHeight;

        const el = document.createElement('div');
        el.className = 'floating-text';
        el.innerText = text;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        
        document.getElementById('ui-layer').appendChild(el);
        setTimeout(() => el.remove(), 800);
    }
}