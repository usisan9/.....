// 玩家模块
const CANVAS_W = 1024;
const CANVAS_H = 640;
const GRAVITY = 0.067;  // 下落速度改为 2/3
const GROUND_Y = 560;

class Player {
    constructor() {
        this.x = 100;
        this.y = GROUND_Y;
        this.width = 38;
        this.height = 96;       // 1.5m
        this.vx = 0;
        this.vy = 0;
        this.speed = 1.07;      // 1m/s = 64px/s
        this.jumpForce = -4.14; // 跳跃高度 2m
        this.onGround = false;
        this.facing = 1;

        // 战斗
        this.maxHp = 100;
        this.hp = 100;
        this.maxMp = 100;
        this.mp = 100;
        this.maxEnergy = 100;
        this.energy = 100;
        this.maxStamina = 100;
        this.stamina = 100;
        this.attackTimer = 0;
        this.attackCooldown = 30;   // 0.5s 总时长
        this.attackRecovery = 0;
        this.attackDamage = 10;
        this.attackRange = 96;      // 长矛 1.5m
        this.invincibleTimer = 0;
        this.invincibleDuration = 90;  // 1.5s

        // 冲刺
        this.dashTimer = 0;
        this.dashCooldown = 60;
        this.dashSpeed = 3.56;    // 2m / 0.6s = 128px / 36帧
        this.dashDuration = 36;   // 0.6s
        this.dashPostTimer = 0;   // 冲刺后冷却 0.2s
        this.isDashing = false;

        // 远程攻击
        this.rangedTimer = 0;
        this.rangedCooldown = 40;
        this.rangedDamage = 5;
        this.projectiles = [];

        // 大招
        this.ultimateTimer = 0;
        this.ultimateCooldown = 300;
        this.ultimatePhase = 0;        // 0=idle, 1=rising, 2=apex, 3=burst
        this.ultimatePhaseTimer = 0;
        this.ultimateBurst = false;

        // 动画
        this.animFrame = 0;
        this.animTimer = 0;
        this.state = 'idle';
    }

    reset() {
        this.x = 100;
        this.y = GROUND_Y;
        this.vx = 0;
        this.vy = 0;
        this.hp = this.maxHp;
        this.mp = this.maxMp;
        this.energy = this.maxEnergy;
        this.stamina = this.maxStamina;
        this.onGround = false;
        this.facing = 1;
        this.attackTimer = 0;
        this.invincibleTimer = 0;
        this.dashTimer = 0;
        this.dashPostTimer = 0;
        this.isDashing = false;
        this.rangedTimer = 0;
        this.ultimateTimer = 0;
        this.ultimatePhase = 0;
        this.ultimatePhaseTimer = 0;
        this.ultimateBurst = false;
        this.attackRecovery = 0;
        this.projectiles = [];
        this.state = 'idle';
    }

    update() {
        // 计时器
        if (this.attackTimer > 0) { this.attackTimer--; if (this.attackTimer === 0) this.attackRecovery = 18; }
        if (this.attackRecovery > 0) this.attackRecovery--;
        if (this.invincibleTimer > 0) this.invincibleTimer--;
        if (this.dashTimer > 0) this.dashTimer--;
        if (this.dashPostTimer > 0) this.dashPostTimer--;
        if (this.rangedTimer > 0) this.rangedTimer--;
        if (this.ultimateTimer > 0) this.ultimateTimer--;

        // 精力回复：高于 50 时 5/s，低于 50 时 2/s（动作期间不回复）
        const isActing = this.attackTimer > 0 || this.attackRecovery > 0 || this.isDashing || this.dashPostTimer > 0 || !this.onGround;
        if (!isActing) {
            const rate = this.stamina >= 50 ? 5 : 2;
            this.stamina = Math.min(this.maxStamina, this.stamina + rate / 60);
        }

        // 冲刺中
        if (this.isDashing) {
            this.dashTimer--;
            this.vx = this.facing * this.dashSpeed;
            this.x += this.vx;
            if (this.dashTimer <= 0) {
                this.isDashing = false;
                this.vx = 0;
                this.dashPostTimer = 12;  // 冲刺后 0.2s 冷却
            }
            this.updateProjectiles();
            this.updateAnimation();
            return;
        }

        // 大招阶段处理
        if (this.ultimatePhase > 0) {
            this.vx = 0;
            if (this.ultimatePhase === 1) {
                // 上升：0.5s 内浮空 2m
                this.ultimatePhaseTimer--;
                const progress = 1 - this.ultimatePhaseTimer / 30;
                this.y = this.ultimateFloatOrigin - 128 * progress;
                if (this.ultimatePhaseTimer <= 0) {
                    this.ultimatePhase = 2;
                    this.ultimatePhaseTimer = 90; // 1.5s 停留
                }
            } else if (this.ultimatePhase === 2) {
                // 最高点停留
                this.y = this.ultimateFloatOrigin - 128;
                this.ultimatePhaseTimer--;
                if (this.ultimatePhaseTimer <= 0) {
                    this.ultimatePhase = 3;
                    this.ultimatePhaseTimer = 10;
                    this.ultimateBurst = true;
                }
            } else if (this.ultimatePhase === 3) {
                // 爆发
                this.ultimatePhaseTimer--;
                if (this.ultimatePhaseTimer <= 0) {
                    this.ultimatePhase = 0;
                    this.vy = 0;
                    this.y = this.ultimateFloatOrigin - 128;
                }
            }
            this.updateProjectiles();
            this.updateAnimation();
            return;
        }

        // 水平移动
        this.vx = 0;
        const speedMultiplier = (window.testMode || window.debugMode) ? 3 : 1;
        const canMove = this.attackTimer <= 0 && this.attackRecovery <= 0 && this.ultimatePhase === 0;
        if (canMove) {
            if (Input.isActionDown('left')) {
                this.vx = -this.speed * speedMultiplier;
                this.facing = -1;
            }
            if (Input.isActionDown('right')) {
                this.vx = this.speed * speedMultiplier;
                this.facing = 1;
            }
        }

        // 跳跃（消耗 10 精力）
        if (Input.wasActionPressed('jump') && this.onGround && this.stamina >= 10) {
            this.vy = this.jumpForce;
            this.onGround = false;
            this.stamina -= 10;
        }

        // 攻击（消耗 10 精力）
        if (Input.wasActionPressed('attack') && this.attackTimer <= 0 && this.attackRecovery <= 0 && this.stamina >= 10) {
            this.attackTimer = this.attackCooldown;
            this.stamina -= 10;
        }

        // 冲刺（消耗 10 精力）
        if (Input.wasActionPressed('dash') && this.dashTimer <= 0 && this.dashPostTimer <= 0 && this.stamina >= 10) {
            this.isDashing = true;
            this.dashTimer = this.dashDuration;
            this.stamina -= 10;
        }

        // 远程攻击（消耗 5 魔力 + 10 精力）
        if (Input.wasActionPressed('ranged') && this.rangedTimer <= 0 && this.mp >= 5 && this.stamina >= 10) {
            this.rangedTimer = this.rangedCooldown;
            this.mp -= 5;
            this.stamina -= 10;
            this.projectiles.push({
                x: this.x + this.width / 2,
                y: this.y + this.height / 2 - 4,
                vx: this.facing * 7,
                vy: 0,
                life: 73
            });
        }

        // 大招（消耗 100 能量值）
        if (Input.wasActionPressed('ultimate') && this.ultimateTimer <= 0 && this.energy >= 100) {
            this.ultimateTimer = this.ultimateCooldown;
            this.energy -= 100;
            this.ultimatePhase = 1;
            this.ultimatePhaseTimer = 30;
            this.ultimateFloatOrigin = this.y;
        }

        // 治疗（消耗 20 魔力回复 10 生命值）
        if (Input.wasActionPressed('heal') && this.mp >= 20 && this.hp < this.maxHp) {
            this.mp -= 20;
            this.hp = Math.min(this.maxHp, this.hp + 10);
        }

        // 重力
        this.vy += GRAVITY;
        this.x += this.vx;
        this.y += this.vy;

        // 坟墓水平碰撞
        if (window.levelManager) {
            const tomb = levelManager.collidesWithTomb(this);
            if (tomb) {
                if (this.vx > 0) {
                    this.x = tomb.x - this.width;
                } else if (this.vx < 0) {
                    this.x = tomb.x + tomb.w;
                }
                this.vx = 0;
            }
        }

        // 地面碰撞（平台 + 主地面）
        const surfaceY = window.levelManager ? levelManager.resolveGround(this) : GROUND_Y;
        if (surfaceY === null) {
            this.onGround = false;
        } else if (this.y + this.height >= surfaceY) {
            this.y = surfaceY - this.height;
            this.vy = 0;
            this.onGround = true;
        } else {
            this.onGround = false;
        }

        // 边界
        if (this.x < 0) this.x = 0;
        // 空气墙（boss 关卡）
        if (window.levelManager && levelManager.data && levelManager.data.clampToLevel) {
            if (this.x + this.width > levelManager.data.width) {
                this.x = levelManager.data.width - this.width;
            }
        }

        this.updateProjectiles();
        this.updateAnimation();
    }

    updateProjectiles() {
        for (const p of this.projectiles) {
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
        }
        this.projectiles = this.projectiles.filter(p => p.life > 0 && p.x > -50);
    }

    updateAnimation() {
        if (this.isDashing) {
            this.state = 'dash';
        } else if (this.ultimatePhase > 0) {
            this.state = 'ultimate';
        } else if (this.attackTimer > 0) {
            this.state = 'attack';
        } else if (!this.onGround) {
            this.state = 'jump';
        } else if (Math.abs(this.vx) > 0) {
            this.state = 'run';
        } else {
            this.state = 'idle';
        }

        this.animTimer++;
        const frameSpeed = this.state === 'run' ? 6 : 10;
        if (this.animTimer >= frameSpeed) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 4;
        }
    }

    getAttackHitbox() {
        // 仅在第 12 帧（0.2s 时）造成伤害
        if (this.attackTimer !== 18) return null;
        const spearY = this.y + 64;
        return {
            x: this.x + (this.facing === 1 ? this.width : -this.attackRange),
            y: spearY - 6,
            width: this.attackRange,
            height: 12
        };
    }

    consumeUltimateBurst() {
        if (this.ultimateBurst) {
            this.ultimateBurst = false;
            return true;
        }
        return false;
    }

    getProjectileHitboxes() {
        return this.projectiles.map(p => ({
            x: p.x - 6, y: p.y - 6,
            width: 12, height: 12
        }));
    }

    takeDamage(amount, attackerX) {
        if (window.debugMode) return false;  // 调试模式无敌
        if (this.invincibleTimer > 0) return false;
        this.hp = Math.max(0, this.hp - amount);
        this.invincibleTimer = this.invincibleDuration;
        // 横轴击退 0.5m，远离伤害来源
        if (attackerX !== undefined) {
            const knockDir = this.x + this.width / 2 > attackerX ? 1 : -1;
            this.x += knockDir * 51;
        }
        return true;
    }

    isDead() {
        return this.hp <= 0;
    }

    // 冷却进度 (0~1, 0=就绪)
    getCooldown(type) {
        switch (type) {
            case 'dash': return this.dashPostTimer > 0 ? this.dashPostTimer / 12 : 0;
            case 'ranged': return this.rangedTimer > 0 ? this.rangedTimer / this.rangedCooldown : 0;
            case 'ultimate': return this.ultimateTimer > 0 ? this.ultimateTimer / this.ultimateCooldown : 0;
            default: return 0;
        }
    }
}
