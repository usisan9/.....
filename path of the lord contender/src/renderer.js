// 渲染器模块
class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.canvas.width = CANVAS_W;
        this.canvas.height = CANVAS_H;
        this.particles = [];
        this.bgParticles = [];
        this.overlayEffects = [];  // { x, y, type, life, maxLife, facing }
        this.images = window.gameImages || {};
        this.initBgParticles();
    }

    initBgParticles() {
        for (let i = 0; i < 50; i++) {
            this.bgParticles.push({
                x: Math.random() * CANVAS_W,
                y: Math.random() * CANVAS_H,
                vx: (Math.random() - 0.5) * 0.4,
                vy: (Math.random() - 0.5) * 0.3 - 0.2,
                size: Math.random() * 2 + 0.5,
                alpha: Math.random() * 0.5 + 0.2,
                flicker: Math.random() * Math.PI * 2
            });
        }
    }

    clear() {
        this.ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    }

    // ---- 标题背景 ----
    drawTitleBackground(time) {
        // 深色渐变
        const grad = this.ctx.createRadialGradient(CANVAS_W / 2, CANVAS_H / 2, 100, CANVAS_W / 2, CANVAS_H / 2, 600);
        grad.addColorStop(0, '#1a0a0a');
        grad.addColorStop(1, '#000');
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // 浮动粒子
        for (const p of this.bgParticles) {
            p.x += p.vx;
            p.y += p.vy;
            p.flicker += 0.01;
            if (p.x < 0) p.x = CANVAS_W;
            if (p.x > CANVAS_W) p.x = 0;
            if (p.y < 0) p.y = CANVAS_H;
            if (p.y > CANVAS_H) p.y = 0;

            const alpha = p.alpha + Math.sin(p.flicker) * 0.15;
            this.ctx.fillStyle = `rgba(180,120,80,${Math.max(0.05, alpha)})`;
            this.ctx.fillRect(p.x, p.y, p.size, p.size);
        }
    }

    // ---- 粒子效果 ----
    spawnParticles(x, y, count, color, spread) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * spread,
                vy: (Math.random() - 0.8) * spread - 3,
                life: 20 + Math.random() * 15,
                maxLife: 35,
                color,
                size: 2 + Math.random() * 3
            });
        }
    }

    updateParticles() {
        for (const p of this.particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.2;
            p.life--;
        }
        this.particles = this.particles.filter(p => p.life > 0);
    }

    drawParticles(camX) {
        for (const p of this.particles) {
            const alpha = p.life / p.maxLife;
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = p.color;
            this.ctx.fillRect(p.x - camX - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        this.ctx.globalAlpha = 1;
    }

    spawnOverlayEffect(x, y, type, facing) {
        this.overlayEffects.push({
            x, y, type, facing,
            life: 150,  // 2.5s
            maxLife: 150
        });
    }

    updateOverlayEffects() {
        for (const fx of this.overlayEffects) fx.life--;
        this.overlayEffects = this.overlayEffects.filter(fx => fx.life > 0);
    }

    drawOverlayEffects(camX) {
        for (const fx of this.overlayEffects) {
            const progress = fx.life / fx.maxLife; // 1→0
            const sx = fx.x - camX;
            const sy = fx.y;
            const alpha = Math.min(1, progress * 2); // 前0.5s淡入

            if (fx.type === 'breath') {
                // "哈！" 文字
                const shakeX = (Math.random() - 0.5) * 4 * progress;
                const shakeY = (Math.random() - 0.5) * 4 * progress;
                const scale = 1 + (1 - progress) * 0.4; // 逐渐变大
                this.ctx.save();
                this.ctx.globalAlpha = alpha;
                this.ctx.translate(sx + shakeX, sy + shakeY);
                this.ctx.scale(scale, scale);
                this.ctx.fillStyle = '#ff4422';
                this.ctx.font = 'bold 48px "Microsoft YaHei", sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('哈！', 0, 0);
                this.ctx.fillStyle = '#ffaa44';
                this.ctx.font = 'bold 46px "Microsoft YaHei", sans-serif';
                this.ctx.fillText('哈！', 0, 0);
                this.ctx.restore();
            } else if (fx.type === 'claw') {
                // 三道爪痕
                const dir = fx.facing || 1;
                this.ctx.save();
                this.ctx.globalAlpha = alpha;
                this.ctx.translate(sx, sy);
                this.ctx.scale(dir, 1);
                const offsets = [-14, 0, 14];
                for (const off of offsets) {
                    const len = 50 + (1 - progress) * 20;
                    this.ctx.strokeStyle = '#ff3333';
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, off - 30);
                    this.ctx.lineTo(len, off - 10);
                    this.ctx.stroke();
                    this.ctx.strokeStyle = '#ff8888';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(0, off - 30);
                    this.ctx.lineTo(len, off - 10);
                    this.ctx.stroke();
                    // 爪尖
                    this.ctx.fillStyle = '#fff';
                    this.ctx.beginPath();
                    this.ctx.arc(len, off - 10, 2.5, 0, Math.PI * 2);
                    this.ctx.fill();
                }
                this.ctx.restore();
            }
        }
    }

    // ---- 背景 ----
    drawBackground(level, camX) {
        const grad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        grad.addColorStop(0, level.bgColor);
        grad.addColorStop(0.6, '#1a1e2a');
        grad.addColorStop(1, '#1e2233');
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // 星星
        const seed = 42;
        for (let i = 0; i < 80; i++) {
            const sx = ((i * 137 + seed) % level.width);
            const sy = ((i * 89 + seed * 3) % 300);
            const screenX = sx - camX * 0.2;
            if (screenX > -10 && screenX < CANVAS_W + 10) {
                const flicker = 0.4 + 0.6 * Math.sin(Date.now() * 0.003 + i);
                this.ctx.globalAlpha = flicker * 0.8;
                this.ctx.fillStyle = '#fff';
                this.ctx.fillRect(screenX, sy, 1.5, 1.5);
            }
        }
        this.ctx.globalAlpha = 1;

        // 先绘制月亮和树
        for (const elem of level.bgElements) {
            if (elem.type === 'moon') {
                this.drawMoon(elem.x - camX * 0.1, elem.y);
            } else if (elem.type === 'tree') {
                this.drawTree(elem.x - camX * 0.4, elem.y, elem.scale || 1);
            }
        }
        // 圆桌绘制在树上面
        for (const elem of level.bgElements) {
            if (elem.type === 'roundTable') {
                this.drawRoundTable(elem.x - camX * 0.6, elem.y);
            }
        }
    }

    drawMoon(x, y) {
        const glow = this.ctx.createRadialGradient(x, y, 15, x, y, 60);
        glow.addColorStop(0, 'rgba(200,200,220,0.15)');
        glow.addColorStop(1, 'rgba(200,200,220,0)');
        this.ctx.fillStyle = glow;
        this.ctx.fillRect(x - 60, y - 60, 120, 120);
        this.ctx.fillStyle = '#c8c8dc';
        this.ctx.beginPath();
        this.ctx.arc(x, y, 22, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#ddddf0';
        this.ctx.beginPath();
        this.ctx.arc(x + 4, y - 4, 16, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawTower(x, baseY, height) {
        this.ctx.fillStyle = '#111';
        const w = 50;
        this.ctx.fillRect(x - w / 2, baseY - height, w, height);
        this.ctx.beginPath();
        this.ctx.moveTo(x - w / 2 - 6, baseY - height);
        this.ctx.lineTo(x, baseY - height - 30);
        this.ctx.lineTo(x + w / 2 + 6, baseY - height);
        this.ctx.fill();
        this.ctx.fillStyle = '#331111';
        this.ctx.fillRect(x - 8, baseY - height + 30, 6, 10);
        this.ctx.fillRect(x + 2, baseY - height + 30, 6, 10);
        this.ctx.fillRect(x - 8, baseY - height + 60, 6, 10);
        this.ctx.fillRect(x + 2, baseY - height + 60, 6, 10);
    }

    drawTree(x, baseY, scale) {
        this.ctx.save();
        this.ctx.translate(x, baseY);
        this.ctx.scale(scale, scale);

        // 树干
        this.ctx.fillStyle = '#1a1520';
        this.ctx.fillRect(-6, -80, 12, 80);

        // 树冠（三层三角叠加）
        this.ctx.fillStyle = '#151a20';
        this.ctx.beginPath();
        this.ctx.moveTo(0, -130);
        this.ctx.lineTo(-35, -45);
        this.ctx.lineTo(35, -45);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(0, -115);
        this.ctx.lineTo(-30, -30);
        this.ctx.lineTo(30, -30);
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(0, -95);
        this.ctx.lineTo(-25, -20);
        this.ctx.lineTo(25, -20);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawRoundTable(x, baseY) {
        // 直径 3m = 192px
        const cx = x;
        const cy = baseY - 56; // 桌面高度约 0.875m
        const r = 96; // 半径 1.5m

        // 桌腿
        this.ctx.fillStyle = '#3a2820';
        this.ctx.fillRect(cx - 60, cy + 4, 8, 56);
        this.ctx.fillRect(cx + 52, cy + 4, 8, 56);
        this.ctx.fillRect(cx - 4, cy + 8, 8, 52);

        // 桌面阴影
        this.ctx.fillStyle = 'rgba(0,0,0,0.2)';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy + 4, r, 18, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 桌面（椭圆，透视效果）
        this.ctx.fillStyle = '#5a3a20';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy, r, 16, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 桌面木纹
        this.ctx.strokeStyle = '#6a4a30';
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy, r - 16, 11, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy, r - 40, 7, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.lineWidth = 1;

        // 桌面高光
        this.ctx.fillStyle = 'rgba(255,255,255,0.06)';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy - 3, r - 20, 8, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 桌面边缘
        this.ctx.strokeStyle = '#4a2a10';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy, r, 16, 0, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.lineWidth = 1;
    }

    // ---- 地面 ----
    drawGround(level, camX) {
        for (const seg of level.groundSegments) {
            const sx = seg.x - camX;
            const sw = seg.w;
            if (sx + sw < 0 || sx > CANVAS_W) continue;
            this.ctx.fillStyle = '#2a2018';
            this.ctx.fillRect(sx, GROUND_Y, sw, CANVAS_H - GROUND_Y);
            this.ctx.fillStyle = '#3a3028';
            this.ctx.fillRect(sx, GROUND_Y, sw, 6);
            this.ctx.fillStyle = '#1a3010';
            this.ctx.fillRect(sx, GROUND_Y - 4, sw, 8);
            this.ctx.fillStyle = '#2a2818';
            for (let i = 0; i < sw; i += 30) {
                this.ctx.fillRect(sx + i, GROUND_Y - 2, 20, 2);
            }
        }
        for (const plat of level.platforms) {
            const px = plat.x - camX;
            if (px + plat.w < 0 || px > CANVAS_W) continue;
            this.ctx.fillStyle = '#3a3025';
            this.ctx.fillRect(px, plat.y, plat.w, 16);
            this.ctx.fillStyle = '#4a4035';
            this.ctx.fillRect(px, plat.y, plat.w, 4);
            this.ctx.fillStyle = '#2a2518';
            for (let i = 0; i < plat.w; i += 25) {
                this.ctx.fillRect(px + i, plat.y + 6, 12, 2);
            }
        }

        // 坟墓
        if (window.levelManager && levelManager.tombData) {
            for (const t of levelManager.tombData) {
                const tx = t.x - camX;
                if (tx + t.w < 0 || tx > CANVAS_W) continue;
                // 石碑主体
                this.ctx.fillStyle = '#4a4a4a';
                this.ctx.fillRect(tx, t.y, t.w, t.h);
                // 顶部圆角
                this.ctx.fillStyle = '#5a5a5a';
                this.ctx.beginPath();
                this.ctx.arc(tx + t.w / 2, t.y, t.w / 2, Math.PI, 0);
                this.ctx.fill();
                // 十字
                this.ctx.fillStyle = '#8a8a8a';
                this.ctx.fillRect(tx + t.w / 2 - 2, t.y + 8, 4, 20);
                this.ctx.fillRect(tx + t.w / 2 - 8, t.y + 14, 16, 4);
                // RIP
                this.ctx.fillStyle = '#aaa';
                this.ctx.font = '7px serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText('RIP', tx + t.w / 2, t.y + 40);
            }
        }
    }

    // ---- 玩家 ----
    drawPlayer(player, camX) {
        const sx = player.x - camX;
        const sy = player.y;

        if (player.invincibleTimer > 0 && Math.floor(player.invincibleTimer / 4) % 2 === 0) return;

        // 冲刺拖影
        if (player.isDashing) {
            for (let i = 1; i <= 3; i++) {
                const trailX = sx - player.facing * i * 12;
                this.ctx.globalAlpha = 0.3 - i * 0.08;
                this.drawPlayerSprite(trailX, sy, player, 'dash');
            }
            this.ctx.globalAlpha = 1;
        }

        this.drawPlayerSprite(sx, sy, player, player.state);

        // 大招特效
        if (player.state === 'ultimate') {
            if (player.ultimatePhase === 1) {
                // 上升阶段：粒子聚拢
                const riseProgress = 1 - player.ultimatePhaseTimer / 30;
                const alpha = 0.2 + riseProgress * 0.4;
                this.ctx.fillStyle = `rgba(200, 180, 50, ${alpha})`;
                this.ctx.beginPath();
                this.ctx.arc(sx + player.width / 2, sy + player.height / 2, 40 + riseProgress * 60, 0, Math.PI * 2);
                this.ctx.fill();
            } else if (player.ultimatePhase === 2) {
                // 停留阶段：能量蓄力光晕
                const pulse = 1 + 0.2 * Math.sin(Date.now() * 0.015);
                const alpha = 0.5;
                const grad = this.ctx.createRadialGradient(sx + player.width / 2, sy + player.height / 2, 20, sx + player.width / 2, sy + player.height / 2, 100 * pulse);
                grad.addColorStop(0, 'rgba(255, 220, 80, 0.7)');
                grad.addColorStop(0.5, 'rgba(255, 150, 30, 0.3)');
                grad.addColorStop(1, 'rgba(255, 50, 20, 0)');
                this.ctx.fillStyle = grad;
                this.ctx.beginPath();
                this.ctx.arc(sx + player.width / 2, sy + player.height / 2, 100 * pulse, 0, Math.PI * 2);
                this.ctx.fill();
            } else if (player.ultimatePhase === 3) {
                // 爆发阶段：全屏闪光
                const burstProgress = 1 - player.ultimatePhaseTimer / 10;
                const alpha = 0.8 - burstProgress * 0.7;
                this.ctx.fillStyle = `rgba(255, 200, 50, ${alpha})`;
                this.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
            }
        }

        // 飞行道具
        for (const p of player.projectiles) {
            this.drawProjectile(p, camX);
        }
    }

    drawPlayerSprite(sx, sy, player, state) {
        const hw = player.width / 2;   // 19
        const hh = player.height / 2;  // 48

        this.ctx.save();
        this.ctx.translate(sx + hw, sy + hh);
        if (player.facing === -1) this.ctx.scale(-1, 1);

        // ---- 阴影 ----
        this.ctx.fillStyle = 'rgba(0,0,0,0.3)';
        this.ctx.fillRect(-hw + 2, hh - 6, player.width, 8);

        // ==== 腿部（铠甲护胫） ====
        // 大腿甲
        this.ctx.fillStyle = '#4a4a52';
        this.ctx.fillRect(-9, 6, 8, 18);
        this.ctx.fillRect(1, 6, 8, 18);
        // 膝盖甲
        this.ctx.fillStyle = '#5a5a62';
        this.ctx.beginPath();
        this.ctx.arc(-5, 24, 5, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(5, 24, 5, 0, Math.PI * 2); this.ctx.fill();
        // 小腿甲
        this.ctx.fillStyle = '#3e3e46';
        this.ctx.fillRect(-9, 28, 8, 16);
        this.ctx.fillRect(1, 28, 8, 16);

        // 靴子
        this.ctx.fillStyle = '#2e2e34';
        if (state === 'run') {
            const legOff = Math.sin(Date.now() * 0.015) * 5;
            this.ctx.fillRect(-10, 40 + legOff, 10, 8);
            this.ctx.fillRect(0, 40 - legOff, 10, 8);
        } else {
            this.ctx.fillRect(-10, 40, 10, 8);
            this.ctx.fillRect(0, 40, 10, 8);
        }

        // ==== 躯干（胸甲） ====
        // 底衬
        this.ctx.fillStyle = state === 'dash' ? '#3a2025' : '#1a1a20';
        this.ctx.fillRect(-13, -14, 26, 36);
        // 胸甲主体
        this.ctx.fillStyle = state === 'dash' ? '#5a5a65' : '#4a4a55';
        this.ctx.fillRect(-12, -12, 24, 30);
        // 胸甲中线
        this.ctx.fillStyle = '#3a3a44';
        this.ctx.fillRect(-1, -10, 2, 26);
        // 胸甲纹理横带
        this.ctx.fillStyle = '#555560';
        this.ctx.fillRect(-10, -2, 20, 3);
        this.ctx.fillRect(-10, 10, 20, 3);

        // ==== 肩甲（大 pauldrons） ====
        this.ctx.fillStyle = '#50505a';
        this.ctx.beginPath();
        this.ctx.arc(-15, -18, 8, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(15, -18, 8, 0, Math.PI * 2); this.ctx.fill();
        // 肩甲层叠
        this.ctx.fillStyle = '#585862';
        this.ctx.fillRect(-15, -16, 7, 12);
        this.ctx.fillRect(8, -16, 7, 12);

        // ==== 手臂甲 ====
        // 上臂
        this.ctx.fillStyle = '#484852';
        this.ctx.fillRect(-16, -10, 6, 12);
        this.ctx.fillRect(10, -10, 6, 12);
        // 肘甲
        this.ctx.fillStyle = '#52525c';
        this.ctx.beginPath();
        this.ctx.arc(-13, 2, 4, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(13, 2, 4, 0, Math.PI * 2); this.ctx.fill();
        // 前臂甲
        this.ctx.fillStyle = '#44444e';
        if (state === 'attack' || state === 'ultimate') {
            this.ctx.fillRect(-16, 4, 6, 10);
            this.ctx.fillRect(10, 4, 6, 10);
        } else {
            this.ctx.fillRect(-14, 4, 6, 10);
            this.ctx.fillRect(8, 4, 6, 10);
        }

        // ==== 头盔 ====
        // 头盔主体
        this.ctx.fillStyle = '#4a4a55';
        this.ctx.beginPath();
        this.ctx.arc(0, -36, 13, 0, Math.PI * 2);
        this.ctx.fill();
        // 头盔顶饰
        this.ctx.fillStyle = '#585862';
        this.ctx.fillRect(-3, -50, 6, 8);
        this.ctx.beginPath();
        this.ctx.arc(0, -50, 5, 0, Math.PI); this.ctx.fill();
        // 面罩
        this.ctx.fillStyle = '#3a3a44';
        this.ctx.fillRect(-7, -40, 14, 14);
        // 目缝（T 形 visor）
        this.ctx.fillStyle = '#111';
        this.ctx.fillRect(-8, -41, 16, 3);
        this.ctx.fillRect(0, -40, 3, 10);
        // 目缝红光
        this.ctx.fillStyle = '#c02020';
        this.ctx.fillRect(-7, -41, 6, 2);
        this.ctx.fillRect(1, -41, 6, 2);

        // ==== 长矛（攻击时，前 0.2s 蓄力后出现 0.3s） ====
        if (state === 'attack' && player.attackTimer <= 18) {
            const spearY = 16;            // 1m from top
            const spearLen = 96;          // 1.5m spear
            // 矛杆
            this.ctx.fillStyle = '#6b4a2a';
            this.ctx.fillRect(6, spearY - 2, spearLen, 4);
            // 矛杆纹理
            this.ctx.fillStyle = '#7a5a3a';
            this.ctx.fillRect(6, spearY - 1, spearLen, 2);
            // 矛头
            this.ctx.fillStyle = '#c0c0d0';
            this.ctx.beginPath();
            this.ctx.moveTo(6 + spearLen, spearY - 6);
            this.ctx.lineTo(6 + spearLen + 14, spearY);
            this.ctx.lineTo(6 + spearLen, spearY + 6);
            this.ctx.closePath();
            this.ctx.fill();
            // 矛头高光
            this.ctx.fillStyle = '#e8e8f0';
            this.ctx.beginPath();
            this.ctx.moveTo(6 + spearLen + 2, spearY - 3);
            this.ctx.lineTo(6 + spearLen + 8, spearY);
            this.ctx.lineTo(6 + spearLen + 2, spearY + 3);
            this.ctx.closePath();
            this.ctx.fill();
            // 矛尾配重
            this.ctx.fillStyle = '#888';
            this.ctx.fillRect(2, spearY - 3, 6, 6);
        }

        // ==== 技能特效 ====
        if (state === 'ultimate') {
            this.ctx.fillStyle = '#ff4444';
            this.ctx.beginPath();
            this.ctx.arc(18, 4, 12, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(18, 4, 6, 0, Math.PI * 2);
            this.ctx.fill();
        }

        this.ctx.restore();

        // ---- 攻击轨迹（矛锋闪光） ----
        if (state === 'attack' && player.attackTimer <= 18 && player.attackTimer >= 16) {
            const spearY = sy + player.height / 2 + 16;
            const ax = sx + player.width / 2 + player.facing * 20;
            this.ctx.strokeStyle = 'rgba(255,255,255,0.4)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(ax, spearY - 8);
            this.ctx.lineTo(ax + player.facing * player.attackRange, spearY);
            this.ctx.lineTo(ax, spearY + 8);
            this.ctx.stroke();
            this.ctx.lineWidth = 1;
        }
    }

    drawProjectile(p, camX) {
        const px = p.x - camX;
        const glow = this.ctx.createRadialGradient(px, p.y, 2, px, p.y, 8);
        glow.addColorStop(0, 'rgba(200, 180, 255, 0.9)');
        glow.addColorStop(0.5, 'rgba(150, 100, 220, 0.5)');
        glow.addColorStop(1, 'rgba(100, 50, 180, 0)');
        this.ctx.fillStyle = glow;
        this.ctx.fillRect(px - 8, p.y - 8, 16, 16);

        this.ctx.fillStyle = '#c8b8ff';
        this.ctx.beginPath();
        this.ctx.arc(px, p.y, 4, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawBone(bone, camX) {
        const bx = bone.x - camX;
        const by = bone.y;
        // 骨头本体
        this.ctx.fillStyle = '#e8dcc8';
        this.ctx.fillRect(bx - 8, by - 3, 16, 6);
        // 骨头两端圆形
        this.ctx.beginPath();
        this.ctx.arc(bx - 8, by, 4, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(bx + 8, by, 4, 0, Math.PI * 2); this.ctx.fill();
        // 骨节纹理
        this.ctx.fillStyle = '#d4c8b0';
        this.ctx.fillRect(bx - 3, by - 2, 6, 4);
    }

    // ---- 敌人 ----
    drawEnemy(enemy, camX) {
        if (!enemy.alive) return;
        const sx = enemy.x - camX;
        const sy = enemy.y;

        let tint = 1;
        if (enemy.hitFlash > 0 && enemy.hitFlash % 2 === 0) tint = 2;

        this.ctx.save();
        this.ctx.translate(sx + enemy.width / 2, sy + enemy.height / 2);
        if (enemy.facing === -1) this.ctx.scale(-1, 1);

        switch (enemy.type) {
            case 'bat': this.drawBat(enemy, tint); break;
            case 'kitten': this.drawKitten(enemy, tint); break;
            case 'skeleton': this.drawSkeleton(enemy, tint); break;
            case 'thrower': this.drawThrower(enemy, tint); break;
            case 'dog': this.drawDog(enemy, tint); break;
            case 'archer': this.drawArcher(enemy, tint); break;
            case 'boss': this.ctx.scale(4, 4); this.drawBoss(enemy, tint); break;
        }

        this.ctx.restore();

        // 绘制飞行骨头
        for (const bone of enemy.getBones()) {
            this.drawBone(bone, camX);
        }

        // 绘制箭矢
        for (const arrow of enemy.getArrows()) {
            this.drawArrow(arrow, camX);
        }

        // Boss 火雨（二阶段为小猫）
        if (enemy.isBoss && enemy.isBoss() && enemy.getFireRains) {
            for (const fire of enemy.getFireRains()) {
                const fx = fire.x - camX;
                const fy = fire.y;
                if (fire.isKitten) {
                    const img = this.images['kitten'];
                    if (img && img.complete) {
                        this.ctx.drawImage(img, fx, fy, fire.width, fire.height);
                    }
                } else {
                    const flicker = 0.6 + 0.4 * Math.sin(Date.now() * 0.02 + fire.x);
                    this.ctx.fillStyle = `rgba(255,100,20,${flicker})`;
                    this.ctx.fillRect(fx, fy, fire.width, fire.height);
                    this.ctx.fillStyle = `rgba(255,200,60,${flicker * 0.7})`;
                    this.ctx.fillRect(fx + 4, fy + 2, fire.width - 8, fire.height - 4);
                    this.ctx.fillStyle = `rgba(255,60,0,${flicker * 0.2})`;
                    this.ctx.fillRect(fx - 4, fy - 2, fire.width + 8, fire.height + 4);
                }
            }
        }

        if ((enemy.type === 'skeleton' || enemy.type === 'thrower' || enemy.type === 'dog') && enemy.hp < enemy.maxHp) {
            const bw = enemy.width;
            const bh = 5;
            this.ctx.fillStyle = '#300';
            this.ctx.fillRect(sx, sy - 8, bw, bh);
            this.ctx.fillStyle = '#c00';
            this.ctx.fillRect(sx, sy - 8, bw * (enemy.hp / enemy.maxHp), bh);
        }
    }

    drawBat(enemy, tint) {
        const img = this.images['bat'];
        if (!img || !img.complete) return;
        if (tint === 2) this.ctx.globalAlpha = 0.8;
        this.ctx.drawImage(img, -27, -20, 53, 40);
        this.ctx.globalAlpha = 1;
    }

    drawKitten(enemy, tint) {
        const img = this.images['kitten'];
        if (!img || !img.complete) return;
        if (tint === 2) this.ctx.globalAlpha = 0.8;
        this.ctx.drawImage(img, -22, -17, 44, 34);
        this.ctx.globalAlpha = 1;
    }

    drawSkeleton(enemy, tint) {
        // 1.6m 剑骷髅兵
        // 身体（骨架）
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#d4c8b0';
        this.ctx.fillRect(-12, -20, 24, 38);
        // 肋骨
        this.ctx.fillStyle = tint === 2 ? '#ddd' : '#b8a890';
        for (let i = 0; i < 5; i++) this.ctx.fillRect(-10, -14 + i * 7, 20, 2);
        // 脊柱
        this.ctx.fillStyle = tint === 2 ? '#eee' : '#c8b898';
        this.ctx.fillRect(-2, -24, 4, 44);
        // 骨盆
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#d4c8b0';
        this.ctx.fillRect(-10, 18, 20, 8);
        // 腿
        this.ctx.fillStyle = tint === 2 ? '#eee' : '#c8b898';
        if (enemy.onGround && Math.abs(enemy.vx) > 0) {
            const legOff = Math.sin(Date.now() * 0.01 + enemy.x) * 5;
            this.ctx.fillRect(-8, 26, 7, 20 + legOff);
            this.ctx.fillRect(1, 26, 7, 20 - legOff);
        } else {
            this.ctx.fillRect(-8, 26, 7, 22);
            this.ctx.fillRect(1, 26, 7, 22);
        }
        // 脚
        this.ctx.fillStyle = '#b8a080';
        this.ctx.fillRect(-9, 46, 9, 5);
        this.ctx.fillRect(0, 46, 9, 5);
        // 头骨
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#d4c8b0';
        this.ctx.beginPath(); this.ctx.arc(0, -30, 11, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.fillRect(-4, -21, 8, 4);
        // 眼睛红光
        this.ctx.fillStyle = '#f00';
        this.ctx.fillRect(-6, -34, 4, 5); this.ctx.fillRect(2, -34, 4, 5);
        // 剑
        if (enemy.isAttacking) {
            // 挥砍动画
            const swing = (10 - enemy.attackAnimTimer) / 10 * 1.2;
            this.ctx.save();
            this.ctx.translate(10, -10);
            this.ctx.rotate(-0.5 + swing);
            this.ctx.fillStyle = '#8b6914';
            this.ctx.fillRect(0, -2, 12, 4);
            this.ctx.fillStyle = '#a0a0a0';
            this.ctx.fillRect(10, -6, 4, 12);
            this.ctx.fillStyle = '#c0c0d0';
            this.ctx.fillRect(14, -3, 28, 6);
            this.ctx.fillStyle = '#e8e8f0';
            this.ctx.beginPath();
            this.ctx.moveTo(42, -3);
            this.ctx.lineTo(50, 0);
            this.ctx.lineTo(42, 3);
            this.ctx.fill();
            this.ctx.restore();
        } else {
            // 待机 - 剑向下持握
            this.ctx.fillStyle = '#8b6914';
            this.ctx.fillRect(10, -12, 3, 16);
            this.ctx.fillStyle = '#a0a0a0';
            this.ctx.fillRect(8, -14, 8, 3);
            this.ctx.fillStyle = '#c0c0d0';
            this.ctx.fillRect(11, 4, 2, 22);
            this.ctx.fillStyle = '#d4c8b0';
            this.ctx.fillRect(8, -10, 6, 16);
        }
        // 左臂
        if (!enemy.isAttacking) {
            this.ctx.fillStyle = '#d4c8b0';
            this.ctx.fillRect(-14, -8, 5, 16);
        }
    }

    drawThrower(enemy, tint) {
        // 骷髅投掷手 - 与剑骷髅相似，但持有骨头且颜色略微偏绿
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#c8c0a8';
        this.ctx.fillRect(-12, -20, 24, 38);
        this.ctx.fillStyle = tint === 2 ? '#ddd' : '#a89880';
        for (let i = 0; i < 5; i++) this.ctx.fillRect(-10, -14 + i * 7, 20, 2);
        this.ctx.fillStyle = tint === 2 ? '#eee' : '#b8a888';
        this.ctx.fillRect(-2, -24, 4, 44);
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#c8c0a8';
        this.ctx.fillRect(-10, 18, 20, 8);
        this.ctx.fillStyle = tint === 2 ? '#eee' : '#b8a888';
        if (enemy.onGround && Math.abs(enemy.vx) > 0) {
            const legOff = Math.sin(Date.now() * 0.01 + enemy.x) * 5;
            this.ctx.fillRect(-8, 26, 7, 20 + legOff);
            this.ctx.fillRect(1, 26, 7, 20 - legOff);
        } else {
            this.ctx.fillRect(-8, 26, 7, 22);
            this.ctx.fillRect(1, 26, 7, 22);
        }
        this.ctx.fillStyle = '#a89070';
        this.ctx.fillRect(-9, 46, 9, 5);
        this.ctx.fillRect(0, 46, 9, 5);
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#c8c0a8';
        this.ctx.beginPath(); this.ctx.arc(0, -30, 11, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.fillRect(-4, -21, 8, 4);
        // 眼睛绿光
        this.ctx.fillStyle = '#0f0';
        this.ctx.fillRect(-6, -34, 4, 5); this.ctx.fillRect(2, -34, 4, 5);
        // 右手持骨（投掷物）
        if (enemy.isThrowing) {
            const swing = (10 - enemy.throwAnimTimer) / 10 * 1.2;
            this.ctx.save();
            this.ctx.translate(10, -10);
            this.ctx.rotate(-0.5 + swing);
            // 骨头
            this.ctx.fillStyle = '#e8dcc8';
            this.ctx.fillRect(0, -3, 20, 6);
            this.ctx.beginPath();
            this.ctx.arc(0, 0, 4, 0, Math.PI * 2); this.ctx.fill();
            this.ctx.beginPath();
            this.ctx.arc(20, 0, 4, 0, Math.PI * 2); this.ctx.fill();
            this.ctx.restore();
        } else {
            // 待机 - 手持骨头
            this.ctx.fillStyle = '#e8dcc8';
            this.ctx.fillRect(12, -6, 14, 5);
            this.ctx.beginPath();
            this.ctx.arc(12, -4, 3.5, 0, Math.PI * 2); this.ctx.fill();
            this.ctx.beginPath();
            this.ctx.arc(26, -4, 3.5, 0, Math.PI * 2); this.ctx.fill();
            this.ctx.fillStyle = '#c8c0a8';
            this.ctx.fillRect(8, -10, 6, 16);
        }
        // 左臂
        this.ctx.fillStyle = '#c8c0a8';
        this.ctx.fillRect(-14, -8, 5, 16);

        // 身上尖刺
        this.ctx.fillStyle = '#e0d8c0';
        const spikes = [
            [-10, -15], [10, -15], [-8, -5], [8, -5], [-10, 5], [10, 5]
        ];
        for (const [sx, sy] of spikes) {
            this.ctx.beginPath();
            this.ctx.moveTo(sx - 4, sy);
            this.ctx.lineTo(sx, sy - 6);
            this.ctx.lineTo(sx + 4, sy);
            this.ctx.fill();
        }
    }

    drawDog(enemy, tint) {
        const legPhase = Date.now() * 0.012;
        // 身体
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#3a2a1a';
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2);
        this.ctx.fill();
        // 胸腔
        this.ctx.fillStyle = tint === 2 ? '#ddd' : '#4a3828';
        this.ctx.beginPath();
        this.ctx.ellipse(6, -2, 9, 7, 0, 0, Math.PI * 2);
        this.ctx.fill();
        // 头
        this.ctx.fillStyle = tint === 2 ? '#eee' : '#3a2a1a';
        this.ctx.beginPath();
        this.ctx.ellipse(12, -6, 8, 7, 0, 0, Math.PI * 2);
        this.ctx.fill();
        // 耳朵
        this.ctx.fillStyle = tint === 2 ? '#fff' : '#2a1a0a';
        this.ctx.beginPath();
        this.ctx.moveTo(8, -12); this.ctx.lineTo(6, -22); this.ctx.lineTo(14, -12); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.moveTo(14, -12); this.ctx.lineTo(16, -22); this.ctx.lineTo(20, -10); this.ctx.fill();
        // 眼睛红光
        this.ctx.fillStyle = '#f00';
        this.ctx.fillRect(14, -9, 3, 3);
        this.ctx.fillRect(18, -9, 3, 3);
        // 嘴
        this.ctx.fillStyle = '#600';
        this.ctx.fillRect(15, -3, 6, 2);
        // 前腿
        this.ctx.fillStyle = tint === 2 ? '#ddd' : '#2a1a0a';
        const frontLeg = Math.sin(legPhase) * 4;
        this.ctx.fillRect(4, 6 + frontLeg, 5, 10);
        this.ctx.fillRect(12, 6 - frontLeg, 5, 10);
        // 后腿
        const rearLeg = Math.sin(legPhase + Math.PI) * 4;
        this.ctx.fillRect(-10, 6 + rearLeg, 5, 10);
        this.ctx.fillRect(-2, 6 - rearLeg, 5, 10);
        // 尾巴
        this.ctx.strokeStyle = tint === 2 ? '#ddd' : '#2a1a0a';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.moveTo(-12, 0);
        this.ctx.quadraticCurveTo(-20, -6 + Math.sin(legPhase * 0.7) * 4, -18, -12 + Math.sin(legPhase * 0.7) * 6);
        this.ctx.stroke();
        this.ctx.lineWidth = 1;
    }

    drawArcher(enemy, tint) {
        // 斗篷身体
        this.ctx.fillStyle = tint === 2 ? '#888' : '#3a3a3a';
        this.ctx.fillRect(-12, -20, 24, 44);
        // 头部
        this.ctx.fillStyle = tint === 2 ? '#aaa' : '#4a4a4a';
        this.ctx.beginPath();
        this.ctx.arc(0, -22, 9, 0, Math.PI * 2);
        this.ctx.fill();
        // 眼睛
        this.ctx.fillStyle = '#0f0';
        this.ctx.fillRect(-5, -24, 3, 3);
        this.ctx.fillRect(2, -24, 3, 3);
        // 弓
        this.ctx.strokeStyle = '#8b6914';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(enemy.facing > 0 ? 4 : -4, -6, 14, -Math.PI * 0.7, Math.PI * 0.7);
        this.ctx.stroke();
    }

    drawArrow(arrow, camX) {
        const ax = arrow.x - camX;
        const ay = arrow.y;
        const dir = arrow.vx > 0 ? 1 : -1;
        this.ctx.fillStyle = '#d4c8b0';
        this.ctx.fillRect(ax - 10, ay - 2, 20, 4);
        // 箭头
        this.ctx.fillStyle = '#888';
        this.ctx.beginPath();
        this.ctx.moveTo(ax + dir * 10, ay - 4);
        this.ctx.lineTo(ax + dir * 16, ay);
        this.ctx.lineTo(ax + dir * 10, ay + 4);
        this.ctx.fill();
    }

    drawBoss(enemy, tint) {
        let imgKey;
        if (!enemy.alive || enemy.defeated) {
            imgKey = 'bossP2Death';
        } else if (enemy.phase === 1) {
            imgKey = enemy.state === 'attacking' ? 'bossP1Attack' : 'bossP1Idle';
        } else {
            imgKey = 'bossP2Idle';
        }

        const img = this.images[imgKey];
        if (!img || !img.complete) return;

        // 绘制在 80×80 的局部坐标空间（4x 缩放后 = 320×320）
        // 召唤技能时 boss 变大 1.2 倍
        const ss = enemy.summonScale || 1;
        if (tint === 2) {
            this.ctx.globalAlpha = 0.8;
        }
        this.ctx.drawImage(img, -40 * ss, -40 * ss, 80 * ss, 80 * ss);
        this.ctx.globalAlpha = 1;
    }

    // ---- 篝火（存档点） ----
    drawBonfires(level, camX) {
        for (const bf of level.bonfires) {
            if (bf.visible === false) continue;
            const bx = bf.x - camX;
            const by = bf.y;
            if (bx < -40 || bx > CANVAS_W + 40) continue;

            const time = Date.now() * 0.003;

            // 石头底座
            this.ctx.fillStyle = '#3a3a3a';
            this.ctx.beginPath();
            this.ctx.ellipse(bx, by - 2, 14, 6, 0, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.fillStyle = '#4a4a4a';
            this.ctx.beginPath();
            this.ctx.ellipse(bx + 2, by - 3, 12, 5, 0, 0, Math.PI * 2);
            this.ctx.fill();

            // 木柴堆
            this.ctx.fillStyle = '#5a3a1a';
            this.ctx.fillRect(bx - 8, by - 14, 16, 14);
            this.ctx.fillStyle = '#4a2a0a';
            this.ctx.fillRect(bx - 6, by - 16, 3, 16);
            this.ctx.fillRect(bx + 3, by - 15, 3, 15);

            // 火焰（多层动画）
            for (let i = 0; i < 3; i++) {
                const fx = bx + Math.sin(time * (2 + i) + i) * 3;
                const fy = by - 16 - i * 6;
                const fh = 8 + i * 5 + Math.sin(time * 3 + i * 1.5) * 3;
                const fw = 4 + i * 2;

                const flameGrad = this.ctx.createLinearGradient(fx, fy, fx, fy - fh);
                flameGrad.addColorStop(0, i === 0 ? '#ff4400' : i === 1 ? '#ff8800' : '#ffcc00');
                flameGrad.addColorStop(0.5, i === 0 ? '#ff6600' : '#ffaa00');
                flameGrad.addColorStop(1, 'rgba(255,200,50,0)');

                this.ctx.fillStyle = flameGrad;
                this.ctx.beginPath();
                this.ctx.moveTo(fx - fw, fy);
                this.ctx.quadraticCurveTo(fx - fw - 2, fy - fh / 2, fx, fy - fh);
                this.ctx.quadraticCurveTo(fx + fw + 2, fy - fh / 2, fx + fw, fy);
                this.ctx.fill();
            }

            // 光晕
            const glow = this.ctx.createRadialGradient(bx, by - 16, 4, bx, by - 14, 30);
            glow.addColorStop(0, 'rgba(255,150,30,0.2)');
            glow.addColorStop(1, 'rgba(255,100,20,0)');
            this.ctx.fillStyle = glow;
            this.ctx.fillRect(bx - 30, by - 44, 60, 44);
        }
    }

    // ---- 传送门 ----
    drawDoor(level, camX) {
        if (level.goalX < 0) return;
        const dx = level.goalX - camX;
        const dy = GROUND_Y - 120;

        // 传送门光晕
        const glow = 0.4 + 0.2 * Math.sin(Date.now() * 0.005);
        const outerGlow = this.ctx.createRadialGradient(dx + 20, dy + 60, 8, dx + 20, dy + 60, 50);
        outerGlow.addColorStop(0, `rgba(140,180,255,${glow})`);
        outerGlow.addColorStop(0.5, `rgba(100,140,255,${glow * 0.4})`);
        outerGlow.addColorStop(1, 'rgba(60,80,200,0)');
        this.ctx.fillStyle = outerGlow;
        this.ctx.fillRect(dx - 30, dy - 10, 100, 140);

        // 传送门椭圆环
        this.ctx.strokeStyle = `rgba(180,210,255,${0.6 + glow * 0.3})`;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.ellipse(dx + 20, dy + 60, 22, 56, 0, 0, Math.PI * 2);
        this.ctx.stroke();

        // 内环
        this.ctx.strokeStyle = `rgba(220,240,255,${0.5 + glow * 0.3})`;
        this.ctx.lineWidth = 1.5;
        this.ctx.beginPath();
        this.ctx.ellipse(dx + 20, dy + 60, 14, 44, 0, 0, Math.PI * 2);
        this.ctx.stroke();

        // 传送门内部涟漪
        this.ctx.fillStyle = `rgba(200,220,255,${glow * 0.5})`;
        this.ctx.beginPath();
        this.ctx.ellipse(dx + 20, dy + 60, 10 + Math.sin(Date.now() * 0.006) * 3, 38 + Math.sin(Date.now() * 0.007) * 4, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 漂浮粒子
        for (let i = 0; i < 6; i++) {
            const angle = Date.now() * 0.002 + i * Math.PI / 3;
            const py = dy + 60 + Math.sin(angle) * 40;
            const px = dx + 20 + Math.cos(angle * 1.3) * 16;
            this.ctx.fillStyle = `rgba(255,255,255,${0.3 + 0.2 * Math.sin(angle)})`;
            this.ctx.beginPath();
            this.ctx.arc(px, py, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }

    drawLevelNameBanner(name, timer) {
        // 在屏幕 2/5 高度处显示 4m 宽横幅
        const bw = 256; // 4m
        const bh = 48;
        const bx = (CANVAS_W - bw) / 2;
        const by = CANVAS_H * 2 / 5 - bh / 2;

        // 淡入淡出
        let alpha = 1;
        if (timer > 270) {
            alpha = (300 - timer) / 30;
        } else if (timer < 30) {
            alpha = timer / 30;
        }
        alpha = Math.min(1, Math.max(0, alpha));

        // 半透明底
        this.ctx.fillStyle = `rgba(0, 0, 0, ${0.6 * alpha})`;
        this.ctx.fillRect(bx, by, bw, bh);

        // 黑色边框
        this.ctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(bx, by, bw, bh);

        // 白色文字
        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        this.ctx.font = 'bold 20px "Microsoft YaHei", sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(name, CANVAS_W / 2, by + bh / 2 + 7);
        this.ctx.textAlign = 'start';
    }

    drawLevelComplete() {
        this.ctx.fillStyle = 'rgba(0,0,0,0.6)';
        this.ctx.fillRect(0, CANVAS_H / 2 - 40, CANVAS_W, 80);
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 36px "MedievalSharp", "Microsoft YaHei"';
        this.ctx.textAlign = 'center';
        const a = 0.5 + 0.5 * Math.sin(Date.now() * 0.004);
        this.ctx.globalAlpha = a;
        this.ctx.fillText('关卡完成！', CANVAS_W / 2, CANVAS_H / 2 + 12);
        this.ctx.globalAlpha = 1;
    }

    // 调试用：绘制碰撞箱
    drawHitboxes(player, enemies, camX) {
        // 玩家碰撞箱（蓝色）
        this.ctx.strokeStyle = '#00aaff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(player.x - camX, player.y, player.width, player.height);

        // 玩家攻击碰撞箱（黄色）
        const atkBox = player.getAttackHitbox();
        if (atkBox) {
            this.ctx.strokeStyle = '#ffdd00';
            this.ctx.strokeRect(atkBox.x - camX, atkBox.y, atkBox.width, atkBox.height);
        }

        // 玩家弹道（青色）
        for (const p of player.projectiles) {
            this.ctx.strokeStyle = '#00ffff';
            this.ctx.strokeRect(p.x - 6 - camX, p.y - 6, 12, 12);
        }

        for (const enemy of enemies) {
            if (!enemy.alive) continue;
            const ex = enemy.x - camX;
            const ey = enemy.y;
            const ew = enemy.width;
            const eh = enemy.height;

            // 敌人碰撞箱（红色）/ Boss（橙色）
            this.ctx.strokeStyle = enemy.isBoss && enemy.isBoss() ? '#ff8800' : '#ff3333';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(ex, ey, ew, eh);

            // 敌人攻击碰撞箱（暗红色）
            if (enemy.getAttackHitbox) {
                const eAtk = enemy.getAttackHitbox();
                if (eAtk) {
                    this.ctx.strokeStyle = '#990000';
                    this.ctx.strokeRect(eAtk.x - camX, eAtk.y, eAtk.width, eAtk.height);
                }
            }
        }

        this.ctx.lineWidth = 1;
    }

    drawDeathShadow(x, y, camX) {
        const sx = x - camX;
        const sy = y;
        const flicker = 0.25 + 0.1 * Math.sin(Date.now() * 0.004);
        this.ctx.globalAlpha = flicker;

        // 地面残影光晕
        this.ctx.fillStyle = 'rgba(255,255,255,0.15)';
        this.ctx.beginPath();
        this.ctx.ellipse(sx + 19, sy + 90, 16, 4, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // 人形剪影（白色半透明）
        this.ctx.fillStyle = 'rgba(255,255,255,0.35)';
        // 腿部
        this.ctx.fillRect(sx + 10, sy + 56, 7, 34);
        this.ctx.fillRect(sx + 21, sy + 56, 7, 34);
        // 躯干
        this.ctx.fillRect(sx + 8, sy + 20, 22, 38);
        // 手臂
        this.ctx.fillRect(sx + 1, sy + 26, 8, 22);
        this.ctx.fillRect(sx + 29, sy + 26, 8, 22);
        // 头部
        this.ctx.beginPath();
        this.ctx.arc(sx + 19, sy + 10, 10, 0, Math.PI * 2);
        this.ctx.fill();

        // 微光核心
        this.ctx.fillStyle = `rgba(255,255,255,${flicker * 0.6})`;
        this.ctx.beginPath();
        this.ctx.arc(sx + 19, sy + 48, 3 + Math.sin(Date.now() * 0.008) * 2, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.globalAlpha = 1;
    }

    drawNPC(npc, camX) {
        const sx = npc.x - camX;
        const sy = npc.y - npc.height + 38;

        this.ctx.save();
        this.ctx.translate(sx + npc.width / 2, sy);

        // 长袍裙摆
        this.ctx.fillStyle = '#e8e8e8';
        this.ctx.beginPath();
        this.ctx.moveTo(-14, 30);
        this.ctx.lineTo(-18, 50);
        this.ctx.quadraticCurveTo(0, 58, 18, 50);
        this.ctx.lineTo(14, 30);
        this.ctx.closePath();
        this.ctx.fill();

        // 身体/长袍
        this.ctx.fillStyle = '#f5f5f5';
        this.ctx.beginPath();
        this.ctx.moveTo(-12, -20);
        this.ctx.lineTo(-14, 30);
        this.ctx.lineTo(14, 30);
        this.ctx.lineTo(12, -20);
        this.ctx.closePath();
        this.ctx.fill();

        // 腰带
        this.ctx.fillStyle = '#d0d0d0';
        this.ctx.fillRect(-13, 14, 26, 5);

        // 头巾/兜帽
        this.ctx.fillStyle = '#fafafa';
        this.ctx.beginPath();
        this.ctx.arc(0, -28, 12, Math.PI, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillRect(-12, -28, 24, 16);

        // 脸部
        this.ctx.fillStyle = '#fce4c8';
        this.ctx.beginPath();
        this.ctx.arc(0, -20, 7, 0, Math.PI * 2);
        this.ctx.fill();

        // 眼睛
        this.ctx.fillStyle = '#4a3320';
        this.ctx.beginPath();
        this.ctx.arc(-3, -22, 1.5, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(3, -22, 1.5, 0, Math.PI * 2); this.ctx.fill();

        // 长袍衣袖
        this.ctx.fillStyle = '#eeeeee';
        this.ctx.fillRect(-18, -10, 8, 26);
        this.ctx.fillRect(10, -10, 8, 26);

        // 手部
        this.ctx.fillStyle = '#fce4c8';
        this.ctx.beginPath();
        this.ctx.arc(-14, 18, 4, 0, Math.PI * 2); this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(14, 18, 4, 0, Math.PI * 2); this.ctx.fill();

        this.ctx.restore();
    }

    drawDialogBox(state) {
        const boxW = 512; // 8m
        const boxH = 384; // 6m
        const boxX = 64;  // 1m from left
        const boxY = CANVAS_H - 64 - boxH; // 1m from bottom

        // 半透明白底
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        this.ctx.fillRect(boxX, boxY, boxW, boxH);

        // 边框
        this.ctx.strokeStyle = '#8b7355';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(boxX, boxY, boxW, boxH);

        // 说话人
        this.ctx.fillStyle = '#4a3020';
        this.ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(state.name + '：', boxX + 20, boxY + 36);

        // 对话内容（支持换行）
        this.ctx.fillStyle = '#3a2820';
        this.ctx.font = '16px "Microsoft YaHei", sans-serif';
        const lines = state.text.split('\n');
        for (let i = 0; i < lines.length; i++) {
            this.ctx.fillText(lines[i], boxX + 24, boxY + 66 + i * 26);
        }

        // 右下角提示
        this.ctx.fillStyle = '#8b7355';
        this.ctx.font = '12px "Microsoft YaHei", sans-serif';
        this.ctx.textAlign = 'right';
        this.ctx.fillText('按空格继续对话', boxX + boxW - 20, boxY + boxH - 16);
    }
}
