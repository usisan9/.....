// Boss模块 - 圆头谷的耄耋
class Boss {
    constructor(x, y) {
        this.x = x;
        this.y = GROUND_Y - 320 + 64;  // 底部着地
        this.width = 320;
        this.height = 320;
        this.name = '圆头谷的耄耋';
        this.hp = 300;
        this.maxHp = 300;
        this.alive = true;
        this.facing = -1;
        this.type = 'boss';
        this.onGround = true;

        // 状态机
        this.phase = 1;
        this.activated = true;
        this.aggro = false;
        this.defeated = false;
        this.state = 'idle';
        this.stateTimer = 60;

        // 一阶段 — 召唤技能
        this.summonStep = -1;
        this.summonTimer = 0;
        this.summonCount = 0;
        this.summonType = null;
        this.summonScale = 1;
        this.pendingSpawns = [];
        this.skillCooldown = 0;
        this.lastSkill = null;
        this.skillStreak = 0;

        // 二阶段
        this.phase2Attack = null;
        this.idlePhase = 0;
        this.idleTimer = 0;
        this.idleMoveDir = 1;
        this.idleStartX = x;

        // 攻击 A - 三连跳砸
        this.jumpPhase = 0;
        this.jumpTimer = 0;
        this.jumpCount = 0;
        this.jumpTargetX = 0;
        this.jumpTargetY = 0;
        this.jumpBaseY = GROUND_Y - this.height + 64;
        this.jumpSlamActive = false;
        this.jumpSlamHit = false;
        this.jumpSlamDamage = 10;
        this.jumpSlamX = 0;
        this.jumpSlamY = 0;

        // 攻击 B - 烈焰吐息 + 火雨
        this.fireRains = [];
        this.fireSubStep = 0;
        this.fireSubTimer = 0;
        this.breathDealt = false;
        this.fireSpawned = false;

        // 哈气（共用）
        this.breathActive = false;
        this.breathDir = -1;
        this.breathHit = false;

        // 强化下砸（一阶段）
        this.slamActive = false;

        // 过场动画
        this.transitionTimer = 0;
        this.deathTimer = 0;

        // 视觉
        this.hitFlash = 0;
        this.invincibleTimer = 0;
        this.eyeGlow = 0;
        this.animTimer = 0;
        this.vx = 0;
        this.vy = 0;
        this._breathFxSpawned = false;
    }

    update(playerX, playerY) {
        if (!this.alive || this.defeated) {
            if (this.deathTimer > 0) this.deathTimer--;
            else this.alive = false;
            return;
        }
        if (this.hitFlash > 0) this.hitFlash--;
        if (this.invincibleTimer > 0) this.invincibleTimer--;
        if (this.eyeGlow > 0) this.eyeGlow--;

        if (this.transitionTimer > 0) {
            this.updateTransition();
            return;
        }

        if (!this.activated) return;

        // 火雨更新
        for (const f of this.fireRains) {
            f.y += f.vy;
            if (f.y >= GROUND_Y && !f.grounded) {
                f.grounded = true;
                f.groundTimer = 180;
            }
            if (f.grounded) f.groundTimer--;
        }
        this.fireRains = this.fireRains.filter(f => f.groundTimer > 0);

        if (this.stateTimer > 0) this.stateTimer--;
        if (this.skillCooldown > 0) this.skillCooldown--;

        switch (this.state) {
            case 'idle':
                this.breathActive = false;
                this.slamActive = false;
                this.jumpSlamActive = false;
                if (this.phase === 2) {
                    this.y = this.jumpBaseY;
                    if (this.idleTimer > 0) {
                        this.idleTimer--;
                        if (this.idlePhase === 0) this.x += this.idleMoveDir * 3.2;
                    } else {
                        if (this.idlePhase === 0) {
                            this.x = this.idleStartX + this.idleMoveDir * 256;
                            this.idlePhase = 1;
                            this.idleTimer = 120;
                        } else {
                            this.idleMoveDir = Math.random() < 0.5 ? -1 : 1;
                            this.idleStartX = this.x;
                            this.idlePhase = 0;
                            this.idleTimer = 80;
                        }
                    }
                    const lvlWidth = (window.levelManager && levelManager.data) ? levelManager.data.width : 1024;
                    if (this.x < 0) this.x = 0;
                    if (this.x + this.width > lvlWidth) this.x = lvlWidth - this.width;
                } else {
                    this.y = this.jumpBaseY;
                }
                if (this.phase === 1) {
                    const dx = Math.abs((playerX + 19) - (this.x + this.width / 2));
                    const dy = Math.abs((playerY + 48) - (this.y + this.height / 2));
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist > this.width / 2 + 192) break;
                }
                if (this.stateTimer <= 0 && this.aggro && this.skillCooldown <= 0) {
                    this.state = 'warning';
                    this.stateTimer = 30;
                    this.eyeGlow = 30;
                }
                break;

            case 'warning':
                if (this.stateTimer <= 0) {
                    this.state = 'attacking';
                    this.startAttack(playerX, playerY);
                }
                break;

            case 'attacking':
                this.updateAttack(playerX, playerY);
                break;

            case 'recovery':
                this.breathActive = false;
                this.slamActive = false;
                this.jumpSlamActive = false;
                if (this.stateTimer <= 0) {
                    this.state = 'idle';
                    this.stateTimer = 0;
                }
                break;
        }

        this.animTimer++;
    }

    startAttack(playerX, playerY) {
        this.idlePhase = 0;
        this.idleTimer = 0;
        this.facing = playerX < this.x ? -1 : 1;

        if (this.phase === 1) {
            const options = ['kitten', 'kitten', 'bat'];
            let type = options[Math.floor(Math.random() * options.length)];
            if (this.skillStreak >= 2 && type === this.lastSkill) {
                type = (type === 'kitten') ? 'bat' : 'kitten';
            }
            if (type === this.lastSkill) {
                this.skillStreak++;
            } else {
                this.lastSkill = type;
                this.skillStreak = 1;
            }
            this.summonType = type;
            this.summonStep = 0;
            this.summonTimer = 12;
            this.summonCount = 0;
            this.summonScale = 1.2;
        } else {
            const skills = [
                { id: 'jump', weight: 40 },
                { id: 'summon', weight: 20 },
                { id: 'fire', weight: 40 }
            ];
            const available = this.skillStreak >= 2
                ? skills.filter(s => s.id !== this.lastSkill)
                : skills;
            const totalW = available.reduce((sum, s) => sum + s.weight, 0);
            let r = Math.random() * totalW;
            let chosen = available[0].id;
            for (const s of available) {
                r -= s.weight;
                if (r <= 0) { chosen = s.id; break; }
            }
            if (chosen === this.lastSkill) {
                this.skillStreak++;
            } else {
                this.lastSkill = chosen;
                this.skillStreak = 1;
            }

            if (chosen === 'jump') {
                this.phase2Attack = 'jump';
                this.jumpCount = 0;
                this.startJumpAttack(playerX, playerY);
            } else if (chosen === 'summon') {
                this.phase2Attack = 'summon';
                this.summonType = 'bat';
                this.summonStep = 0;
                this.summonTimer = 12;
                this.summonCount = 0;
                this.summonScale = 1.2;
            } else {
                this.phase2Attack = 'fire';
                this.fireSubStep = 0;
                this.fireSubTimer = 0;
                this.breathDealt = false;
                this.fireSpawned = false;
            }
        }
    }

    startJumpAttack(playerX, playerY) {
        this.jumpTargetX = playerX;
        this.jumpTargetY = playerY - 320;
        this.jumpBaseY = GROUND_Y - this.height + 64;
        this.jumpPhase = 0;
        this.jumpTimer = 30;
        this.jumpCount++;
        this.jumpSlamHit = false;
    }

    updateAttack(playerX, playerY) {
        if (this.phase === 1) {
            if (this.summonTimer > 0) this.summonTimer--;
            if (this.summonTimer <= 0) {
                if (this.summonStep === 0 || this.summonStep === 2 || this.summonStep === 4) {
                    this.summonScale = 1;
                    const spawnX = this.x + this.width / 2 - 22;
                    const spawnY = this.y + this.height - 34;
                    this.pendingSpawns.push({ x: spawnX, y: spawnY, type: this.summonType });
                    this.summonCount++;
                    this.summonStep++;
                    this.summonTimer = 42;
                } else if (this.summonStep === 1 || this.summonStep === 3) {
                    if (this.summonCount < 3) {
                        this.summonStep++;
                        this.summonTimer = 12;
                        this.summonScale = 1.2;
                    } else {
                        this.finishAttack();
                    }
                } else if (this.summonStep === 5) {
                    this.finishAttack();
                }
            }
        } else if (this.phase2Attack === 'jump') {
            this.updateJumpAttack(playerX, playerY);
        } else if (this.phase2Attack === 'fire') {
            this.updateFireAttack(playerX);
        } else if (this.phase2Attack === 'summon') {
            if (this.summonTimer > 0) this.summonTimer--;
            if (this.summonTimer <= 0) {
                if (this.summonStep === 0 || this.summonStep === 2 || this.summonStep === 4) {
                    this.summonScale = 1;
                    const spawnX = this.x + this.width / 2 - 22;
                    const spawnY = this.y + this.height - 34;
                    this.pendingSpawns.push({ x: spawnX, y: spawnY, type: this.summonType });
                    this.summonCount++;
                    this.summonStep++;
                    this.summonTimer = 42;
                } else if (this.summonStep === 1 || this.summonStep === 3) {
                    if (this.summonCount < 3) {
                        this.summonStep++;
                        this.summonTimer = 12;
                        this.summonScale = 1.2;
                    } else {
                        this.finishAttack();
                    }
                } else if (this.summonStep === 5) {
                    this.finishAttack();
                }
            }
        }
    }

    updateJumpAttack(playerX, playerY) {
        if (this.jumpTimer > 0) this.jumpTimer--;

        switch (this.jumpPhase) {
            case 0:
                this.x += (this.jumpTargetX - this.x) * 0.15;
                this.y += (this.jumpTargetY - this.y) * 0.15;
                if (this.jumpTimer <= 0) {
                    this.jumpPhase = 1;
                    this.jumpTimer = 60;
                }
                break;

            case 1:
                if (this.jumpTimer <= 0) {
                    this.jumpPhase = 2;
                }
                break;

            case 2:
                this.y += 2.556;
                this.jumpSlamActive = true;
                this.jumpSlamX = this.x + this.width / 2;
                this.jumpSlamY = this.y + this.height;
                this.jumpSlamDamage = this.jumpCount >= 3 ? 15 : 10;
                if (this.y >= this.jumpBaseY) {
                    this.y = this.jumpBaseY;
                    this.jumpSlamActive = false;
                    this.jumpPhase = 3;
                    this.jumpTimer = 18;
                }
                break;

            case 3:
                if (this.jumpTimer <= 0) {
                    this.jumpSlamHit = false;
                    if (this.jumpCount < 3) {
                        this.startJumpAttack(playerX, playerY);
                    } else {
                        this.finishAttack();
                    }
                }
                break;
        }
    }

    updateFireAttack(playerX) {
        if (this.fireSubTimer > 0) this.fireSubTimer--;

        switch (this.fireSubStep) {
            case 0:
                if (!this.breathDealt) {
                    this.breathActive = true;
                    this.breathDir = this.facing;
                    this.breathHit = true;
                    this.breathDealt = true;
                    this.fireSubTimer = 10;
                }
                if (this.fireSubTimer <= 0) {
                    this.breathActive = false;
                    this.fireSubStep = 1;
                    this.fireSubTimer = 30;
                }
                break;

            case 1:
                if (this.fireSubTimer <= 0) {
                    this.fireSubStep = 2;
                    if (!this.fireSpawned) {
                        this.spawnFireRain();
                        this.fireSpawned = true;
                    }
                    this.fireSubTimer = 0;
                }
                break;

            case 2:
                if (this.fireRains.length === 0) {
                    this.finishAttack();
                }
                break;
        }
    }

    spawnFireRain() {
        const bossCenterX = this.x + this.width / 2;
        for (let dx = -640; dx <= 640; dx += 128) {
            this.fireRains.push({
                x: bossCenterX + dx - 16,
                y: GROUND_Y - 640,
                vy: 2.13,
                width: 44,
                height: 34,
                grounded: false,
                groundTimer: 180,
                isKitten: true
            });
        }
    }

    finishAttack() {
        if (this.phase === 1) {
            this.skillCooldown = 300;
        } else {
            this.skillCooldown = 180;
        }
        this.summonScale = 1;
        this.summonStep = -1;
        this.state = 'recovery';
        this.stateTimer = 240;
        this.breathActive = false;
        this.slamActive = false;
        this.idlePhase = 0;
        this.idleTimer = 0;
    }

    startTransition() {
        this.transitionTimer = 480;  // 300 冻结 + 90 红屏 + 90 切换后停顿
        this.state = 'idle';
        this.breathActive = false;
        this.slamActive = false;
        this.jumpSlamActive = false;
    }

    updateTransition() {
        this.transitionTimer--;
        if (this.transitionTimer === 90) {
            this.phase = 2;
            this.hp = 200;
            this.maxHp = 200;
            this.y = this.jumpBaseY;
            this.phase2Attack = null;
        }
        if (this.transitionTimer <= 0) {
            this.transitionTimer = 0;
        }
    }

    getRedFlashAlpha() {
        if (this.transitionTimer <= 90 || this.transitionTimer > 180) return 0;
        const elapsed = 180 - this.transitionTimer;
        return Math.min(1, elapsed / 90);
    }

    isInFreezePhase() {
        return this.transitionTimer > 180;
    }

    isInPostTransitionPause() {
        return this.transitionTimer > 0 && this.transitionTimer < 90;
    }

    takeDamage(amount) {
        if (this.transitionTimer > 0 || this.deathTimer > 0 || this.invincibleTimer > 0) return false;
        this.aggro = true;
        this.hp -= amount;
        this.hitFlash = 6;
        this.invincibleTimer = 72;
        if (this.hp <= 0) {
            if (this.phase === 1 && this.transitionTimer <= 0) {
                this.hp = 0;
                this.startTransition();
                return 'transition';
            }
            this.hp = 0;
            this.defeated = true;
            this.deathTimer = 90;
            return true;
        }
        return false;
    }

    getBreathKnockback() {
        if (!this.breathActive) return null;
        return { dir: this.breathDir, damage: 5, range: 320 };
    }

    getSlamHitbox() {
        if (!this.slamActive) return null;
        return {
            x: this.x + (this.facing === 1 ? this.width : -128),
            y: this.y + this.height - 128,
            width: 128,
            height: 128
        };
    }

    getJumpSlamDamage() {
        if (!this.jumpSlamActive || this.jumpSlamHit) return null;
        return { x: this.jumpSlamX, y: this.jumpSlamY, damage: this.jumpSlamDamage, radius: 96 };
    }

    getFireRains() {
        return this.fireRains.filter(f => !f.grounded);
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    getAttackHitbox() { return null; }
    getBones() { return []; }
    getArrows() { return []; }
    canContactDamage() { return false; }
    triggerContactDamage() {}
    isBoss() { return true; }
}
