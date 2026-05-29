// 敌人模块
class Enemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.vx = 0;
        this.vy = 0;
        this.facing = -1;
        this.onGround = false;
        this.alive = true;
        this.animFrame = 0;
        this.animTimer = 0;
        this.hitFlash = 0;

        switch (type) {
            case 'bat':
                this.width = 53;
                this.height = 40;
                this.hp = 10;
                this.maxHp = 10;
                this.damage = 5;
                this.speed = 1.067;       // 1m/s
                this.flyHeight = GROUND_Y - 64;  // 中心在最低点上方 1m
                this.flyTimer = Math.random() * Math.PI * 2;
                this.flySpeed = 0.01309;  // 竖速减半（周期翻倍）
                this.flyAmp = 64;         // ±1m, 最低 GROUND_Y, 最高 GROUND_Y-128
                this.contactDmgTimer = 0;
                this.contactDmgCooldown = 180; // 3s
                this.moveDir = 0;          // 锁定方向，开始时设定
                this.travelDist = 0;
                this.maxTravel = 1280;     // 20m 后消失
                break;
            case 'skeleton':
                this.width = 34;
                this.height = 102;      // 1.6m
                this.hp = 30;
                this.maxHp = 30;
                this.damage = 15;
                this.speed = 0.747;     // 0.7m/s
                this.attackRange = 64;  // 1m
                this.chargeTimer = 0;     // 玩家在攻击范围内计时
                this.chargeThreshold = 30; // 0.5s 后发动攻击
                this.preAttackTimer = 0;   // 攻击前停顿 0.1s
                this.attackCooldownTimer = 0;
                this.attackCooldownMax = 120; // 2s 冷却
                this.isAttacking = false;
                this.attackAnimTimer = 0;
                this.spawnX = x;
                this.patrolLeft = x - 80;
                this.patrolRight = x + 80;
                break;
            case 'dog':
                this.width = 44;
                this.height = 34;
                this.hp = 10;
                this.maxHp = 10;
                this.damage = 10;
                this.speed = 1.28;        // 1.2m/s
                this.patrolLeft = x - 512;  // 向左 8m
                this.patrolRight = x + 512; // 向右 8m
                this.contactDmgTimer = 0;
                this.contactDmgCooldown = 180; // 3s
                break;
            case 'kitten':
                this.width = 44;
                this.height = 34;
                this.hp = 10;
                this.maxHp = 10;
                this.damage = 10;
                this.speed = 1.28;
                this.spawnX = x;
                this.spawnY = y;
                this.moveDir = 0;          // 锁定方向，开始时设定
                this.travelDist = 0;       // 已移动距离
                this.maxTravel = 1280;     // 20m 后消失
                this.contactDmgTimer = 0;
                this.contactDmgCooldown = 180;
                break;
            case 'thrower':
                this.width = 34;
                this.height = 102;
                this.hp = 30;
                this.maxHp = 30;
                this.damage = 15;
                this.speed = 0.747;
                this.throwRange = 320;      // 5m 投掷范围
                this.throwCooldownTimer = 0;
                this.throwCooldownMax = 150; // 2.5s 冷却
                this.contactDamage = 5;
                this.contactDmgTimer = 0;
                this.contactDmgCooldown = 180; // 3s
                this.preThrowTimer = 0;      // 投掷前摇
                this.isThrowing = false;
                this.throwAnimTimer = 0;
                this.patrolLeft = x - 80;
                this.patrolRight = x + 80;
                this.bones = [];
                break;
            case 'archer':
                this.width = 34;
                this.height = 64;        // 1m
                this.hp = 1;
                this.maxHp = 1;
                this.damage = 50;
                this.speed = 0;          // 静止
                this.shootTimer = 20;    // 首次发射前短暂延迟
                this.shotsLeft = 3;
                this.shotInterval = 30;  // 0.5s
                this.arrows = [];
                this.tombPairX = 0;      // 关联坟墓对，由 level 设置
                break;
            case 'boss':
                this.width = 60;
                this.height = 72;
                this.hp = 300;
                this.maxHp = 300;
                this.damage = 30;
                this.speed = 0.96;     // 0.9m/s
                this.phase = 0;
                this.phaseTimer = 0;
                this.attackTimer = 0;
                break;
        }
    }

    update(playerX, playerY) {
        // 更新骨头（即使死亡也继续飞行）
        if (this.bones) {
            for (const bone of this.bones) {
                bone.vy += GRAVITY;
                bone.x += bone.vx;
                bone.y += bone.vy;
                if (bone.y > GROUND_Y || bone.x < -640 || bone.x > 10000) {
                    bone.alive = false;
                }
            }
            this.bones = this.bones.filter(b => b.alive);
        }

        // 更新箭矢（水平飞行，不受重力）
        if (this.arrows) {
            for (const arrow of this.arrows) {
                arrow.x += arrow.vx;
                if (arrow.x < -640 || arrow.x > 12000) {
                    arrow.alive = false;
                }
            }
            this.arrows = this.arrows.filter(a => a.alive);
        }

        if (!this.alive) return;
        if (this.hitFlash > 0) this.hitFlash--;

        this.vy += GRAVITY;

        // 关卡测试时冻结 AI，怪物测试正常行动
        const freezeAI = window.testMode && window.levelManager && levelManager.currentLevel >= 0;
        if (!freezeAI) {
            switch (this.type) {
            case 'bat':
                if (this.contactDmgTimer > 0) this.contactDmgTimer--;
                this.flyTimer += this.flySpeed;
                this.y = this.flyHeight + Math.sin(this.flyTimer) * this.flyAmp;
                // 首次移动时锁定方向朝向玩家
                if (this.moveDir === 0) {
                    this.moveDir = playerX < this.x ? -1 : 1;
                    this.facing = this.moveDir;
                }
                this.x += this.moveDir * this.speed;
                this.travelDist += Math.abs(this.speed);
                if (this.travelDist >= this.maxTravel) this.alive = false;
                break;
            case 'skeleton':
                // 攻击冷却递减
                if (this.attackCooldownTimer > 0) this.attackCooldownTimer--;
                if (this.attackAnimTimer > 0) this.attackAnimTimer--;
                if (this.preAttackTimer > 0) { this.preAttackTimer--; if (this.preAttackTimer <= 0) { this.isAttacking = true; this.attackAnimTimer = 15; } }

                const distToPlayer = Math.abs(playerX - this.x);
                const distFromSpawn = Math.abs(this.x - this.spawnX);

                // 距离生成点超过 10m，优先返回
                if (distFromSpawn > 640 && !this.isAttacking && this.preAttackTimer <= 0) {
                    this.chargeTimer = 0;
                    this.facing = this.spawnX < this.x ? -1 : 1;
                    this.vx = this.facing * this.speed * 1.3;
                } else if (this.isAttacking) {
                    // 攻击动画中，不动
                    this.vx = 0;
                    if (this.attackAnimTimer <= 0) {
                        this.isAttacking = false;
                        this.attackCooldownTimer = this.attackCooldownMax;
                    }
                } else if (this.preAttackTimer > 0) {
                    // 攻击前停顿 0.1s，不可转向
                    this.vx = 0;
                } else if (this.attackCooldownTimer > 0) {
                    // 冷却中，不攻击但可以靠近
                    this.facing = playerX < this.x ? -1 : 1;
                    this.vx = this.facing * this.speed;
                } else if (distToPlayer < this.attackRange && Math.abs(playerY - this.y) < this.height) {
                    // 玩家在攻击范围内，蓄力
                    this.vx = 0;
                    this.facing = playerX < this.x ? -1 : 1;
                    this.chargeTimer++;
                    if (this.chargeTimer >= this.chargeThreshold) {
                        // 蓄力完成，进入攻击前停顿
                        this.preAttackTimer = 6;
                        this.chargeTimer = 0;
                    }
                } else {
                    // 玩家不在攻击范围，重置蓄力
                    this.chargeTimer = 0;
                    if (distToPlayer < 448 && Math.abs(playerY - this.y) < 200) {
                        // 追逐玩家
                        this.facing = playerX < this.x ? -1 : 1;
                        this.vx = this.facing * this.speed * 1.3;
                    } else {
                        // 巡逻
                        if (this.x <= this.patrolLeft) this.facing = 1;
                        if (this.x >= this.patrolRight) this.facing = -1;
                        this.vx = this.facing * this.speed;
                    }
                }
                this.x += this.vx;
                break;
            case 'thrower':
                if (this.contactDmgTimer > 0) this.contactDmgTimer--;
                if (this.throwCooldownTimer > 0) this.throwCooldownTimer--;
                if (this.throwAnimTimer > 0) this.throwAnimTimer--;
                if (this.preThrowTimer > 0) { this.preThrowTimer--; if (this.preThrowTimer <= 0) { this.isThrowing = true; this.throwAnimTimer = 15; } }

                if (this.isThrowing) {
                    this.vx = 0;
                    if (this.throwAnimTimer === 10) {
                        const bx = this.x + this.facing * 20;
                        const by = this.y + this.height * 0.3;
                        this.bones.push({
                            x: bx, y: by,
                            vx: this.facing * 1.55,
                            vy: -4.14,
                            alive: true
                        });
                    }
                    if (this.throwAnimTimer <= 0) {
                        this.isThrowing = false;
                        this.throwCooldownTimer = this.throwCooldownMax;
                    }
                } else if (this.preThrowTimer > 0) {
                    this.vx = 0;
                } else if (this.throwCooldownTimer > 0) {
                    if (this.x <= this.patrolLeft) this.facing = 1;
                    if (this.x >= this.patrolRight) this.facing = -1;
                    this.vx = this.facing * this.speed;
                } else {
                    this.vx = 0;
                    this.preThrowTimer = 6;
                }
                this.x += this.vx;
                break;
            case 'dog':
                // 冷却递减
                if (this.contactDmgTimer > 0) this.contactDmgTimer--;
                // 在 8m 范围内左右巡逻
                if (this.x <= this.patrolLeft) this.facing = 1;
                if (this.x >= this.patrolRight) this.facing = -1;
                this.vx = this.facing * this.speed;
                this.x += this.vx;
                break;
            case 'kitten':
                if (this.contactDmgTimer > 0) this.contactDmgTimer--;
                // 首次移动时锁定方向
                if (this.moveDir === 0) {
                    this.moveDir = playerX < this.x ? -1 : 1;
                    this.facing = this.moveDir;
                }
                this.vx = this.moveDir * this.speed;
                this.x += this.vx;
                this.travelDist += Math.abs(this.vx);
                if (this.travelDist >= this.maxTravel) this.alive = false;
                break;
            case 'archer':
                if (this.despawnTimer > 0) {
                    this.despawnTimer--;
                    if (this.despawnTimer <= 0) this.alive = false;
                } else if (this.shootTimer > 0) {
                    this.shootTimer--;
                } else if (this.shotsLeft > 0) {
                    const dir = playerX < this.x ? -1 : 1;
                    this.facing = dir;
                    this.arrows.push({
                        x: this.x + this.width / 2,
                        y: this.y + this.height * 0.4,
                        vx: dir * 5.33,  // 5m/s
                        alive: true,
                        tombPairX: this.tombPairX
                    });
                    this.shotsLeft--;
                    if (this.shotsLeft <= 0) {
                        this.despawnTimer = 60; // 1s 后消失
                    } else {
                        this.shootTimer = this.shotInterval;
                    }
                }
                break;
            case 'boss':
                this.phaseTimer++;
                this.facing = playerX < this.x ? -1 : 1;
                if (this.phaseTimer > 120) {
                    this.phase = (this.phase + 1) % 3;
                    this.phaseTimer = 0;
                }
                if (this.phase === 0) {
                    this.vx = this.facing * this.speed;
                } else if (this.phase === 1) {
                    this.vx = this.facing * this.speed * 2;
                } else {
                    this.vx = 0;
                    this.attackTimer++;
                }
                this.x += this.vx;
                break;
            }
        }

        // 重力与地面（平台 + 主地面）
        if (this.type !== 'bat') {
            this.y += this.vy;
            const eSurfaceY = window.levelManager ? levelManager.resolveGround(this) : GROUND_Y;
            if (eSurfaceY === null) {
                this.onGround = false;
            } else if (this.y + this.height >= eSurfaceY) {
                this.y = eSurfaceY - this.height;
                this.vy = 0;
                this.onGround = true;
            } else {
                this.onGround = false;
            }
            // 掉落死亡
            if (this.y > CANVAS_H + 100) {
                this.alive = false;
            }
        }

        // 动画
        this.animTimer++;
        if (this.animTimer >= 12) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 2;
        }
    }

    takeDamage(amount, attackerX) {
        this.hp -= amount;
        this.hitFlash = 6;
        if (this.hp <= 0) {
            this.alive = false;
            return true;
        }
        // 受伤击退：远离攻击来源 0.2m (13px)
        if (attackerX !== undefined) {
            const knockDir = this.x + this.width / 2 > attackerX ? 1 : -1;
            this.x += knockDir * 13;
        }
        return false;
    }

    getHitbox() {
        return {
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height
        };
    }

    // 骷髅剑攻击判定（攻击动画的第 6~10 帧有伤害）
    getAttackHitbox() {
        if (this.type !== 'skeleton' || !this.isAttacking) return null;
        if (this.attackAnimTimer < 5 || this.attackAnimTimer > 10) return null;
        return {
            x: this.x + (this.facing === 1 ? this.width : -this.attackRange),
            y: this.y + this.height * 0.35,
            width: this.attackRange,
            height: 24
        };
    }

    canContactDamage() {
        if (this.type !== 'dog' && this.type !== 'bat' && this.type !== 'thrower' && this.type !== 'kitten') return false;
        return this.contactDmgTimer <= 0;
    }

    triggerContactDamage() {
        this.contactDmgTimer = this.contactDmgCooldown;
    }

    getBones() {
        return this.bones || [];
    }

    getArrows() {
        return this.arrows || [];
    }

    isBoss() {
        return this.type === 'boss';
    }
}
