// 关卡模块
const LEVELS = [
    // 关卡0 - 圆桌厅堂（教学关）
    {
        name: '圆桌厅堂',
        width: 1280,
        bgColor: '#1a1a2e',
        bgElements: [
            { type: 'moon', x: 400, y: 50 },
            { type: 'roundTable', x: 678, y: GROUND_Y },
            { type: 'tree', x: 180, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 300, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 420, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 500, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 620, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 750, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 950, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 1050, y: GROUND_Y, scale: 0.8 },
        ],
        platforms: [],
        enemies: [],
        groundSegments: [
            { x: 0, w: 1280 },
        ],
        goalX: 1220,
        bonfires: [
            { x: 742, y: GROUND_Y, visible: false },
        ],
        npcs: [
            { x: 640, y: GROUND_Y, name: '维克的女巫', dialogs: [
                '欢迎来到这个世界，冒险者。让我来告诉你一些基本操作：\nA/D 移动，K 跳跃，J 攻击，L 冲刺，\nU 魔法攻击，I 释放大招。\n在篝火旁按 S 可以存档休息。',
                '关于资源消耗，请务必牢记：\n攻击、跳跃、冲刺各消耗 10 点精力；\n远程攻击消耗 5 点魔力 + 10 点精力；\n大招消耗 100 点能量值。\n精力在不行动时会自动回复。',
                '最后，注意死亡并非毫无代价。\n你死亡时会在原地留下白色残影，\n触碰残影可以将其回收，\n但只要残影存在，你的生命上限就会降为 60。\n勇敢前行吧，冒险者！'
            ]}
        ]
    },
    // 关卡1 - 枯骨小径
    {
        name: '枯骨小径',
        width: 11200,
        bgColor: '#1a1a18',
        bgElements: [
            { type: 'moon', x: 1200, y: 60 },
            { type: 'tree', x: 80, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 200, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 350, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 500, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 600, y: GROUND_Y, scale: 1.3 },
            { type: 'tree', x: 750, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 900, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 1000, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 1150, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 1300, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 1450, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 1600, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 1750, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 1900, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 2000, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 2150, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 2300, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 2500, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 2700, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 2800, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 3000, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 3200, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 3400, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 3600, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 3800, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 4000, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 4200, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 4400, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 4600, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 4800, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 5000, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 5200, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 5400, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 5600, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 5800, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 6000, y: GROUND_Y, scale: 0.7 },
        ],
        platforms: [
            // (36.5, 1.2) ~ (38.5, 1.2)
            { x: 2456, y: 483, w: 128 },
            // (38.5, 2.4) ~ (40.5, 2.4)
            { x: 2584, y: 406, w: 128 },
            // (40.5, 3.6) ~ (50.5, 3.6)
            { x: 2712, y: 330, w: 640 },
            // (50.5, 4.8) ~ (65.5, 4.8)
            { x: 3352, y: 253, w: 960 },
            // (65.5, 3.6) ~ (67.5, 3.6)
            { x: 4312, y: 330, w: 128 },
            // (78.0, 1.2) ~ (80, 1.2)
            { x: 5112, y: 483, w: 128 },
            // (80, 2.4) ~ (82, 2.4)
            { x: 5240, y: 406, w: 128 },
            // (82, 3.6) ~ (94, 3.6)
            { x: 5368, y: 330, w: 768 },
            // 新区域: (0, 1.8) ~ (3, 1.8)
            { x: 6136, y: 445, w: 192 },
            // (38, 1.2) ~ (46, 1.2)
            { x: 8568, y: 483, w: 512 },
            // (42, 2.4) ~ (57, 2.4)
            { x: 8824, y: 406, w: 960 },
            // (57, 1.2) ~ (70, 1.2)
            { x: 9784, y: 483, w: 832 },
        ],
        enemies: [
            // 剑骷髅 x12
            { type: 'skeleton', x: 760, y: GROUND_Y },
            { type: 'skeleton', x: 824, y: GROUND_Y },
            { type: 'skeleton', x: 1336, y: GROUND_Y },
            { type: 'skeleton', x: 1528, y: GROUND_Y },
            { type: 'skeleton', x: 1560, y: GROUND_Y },
            { type: 'skeleton', x: 2168, y: GROUND_Y },
            { type: 'skeleton', x: 2168, y: GROUND_Y },
            { type: 'skeleton', x: 2424, y: GROUND_Y },
            { type: 'skeleton', x: 4280, y: GROUND_Y },
            { type: 'skeleton', x: 4792, y: GROUND_Y },
            { type: 'skeleton', x: 5432, y: GROUND_Y },
            { type: 'skeleton', x: 5496, y: GROUND_Y },
            // 蝙蝠 x5
            { type: 'bat', x: 1400, y: 200 },
            { type: 'bat', x: 2232, y: 200 },
            { type: 'bat', x: 4344, y: 200 },
            { type: 'bat', x: 4856, y: 200 },
            { type: 'bat', x: 5560, y: 200 },
            // 狗 x3
            { type: 'dog', x: 2840, y: 296 },
            { type: 'dog', x: 3704, y: 219 },
            { type: 'dog', x: 3704, y: GROUND_Y },
            // 新区域: (13, 0) 投掷骷髅
            { type: 'thrower', x: 6968, y: GROUND_Y },
            // (13.5, 0) 蝙蝠
            { type: 'bat', x: 7000, y: 200 },
            // (35, 0) 投掷骷髅
            { type: 'thrower', x: 8376, y: GROUND_Y },
            // (42, 1.2) 剑骷髅
            { type: 'skeleton', x: 8824, y: 381 },
            // (45, 2.4) 投掷骷髅
            { type: 'thrower', x: 9016, y: 304 },
            // (45, 2.4) 蝙蝠
            { type: 'bat', x: 9016, y: 200 },
            // (63, 1.2) 剑骷髅
            { type: 'skeleton', x: 10168, y: 381 },
            // (70, 1.2) 蝙蝠
            { type: 'bat', x: 10616, y: 200 },
            // (75, 1.2) 蝙蝠
            { type: 'bat', x: 10936, y: 200 },
        ],
        groundSegments: [
            { x: 0, w: 6136 },
            { x: 6328, w: 960 },
            { x: 7352, w: 256 },
            { x: 7672, w: 192 },
            { x: 7928, w: 640 },
            { x: 10616, w: 512 },
        ],
        goalX: 11000,
        bonfires: [
            { x: 120, y: GROUND_Y },
        ]
    },
    // 关卡2 - 迎宾大道
    {
        name: '迎宾大道',
        width: 5120,
        bgColor: '#1a1a2e',
        bgElements: [
            { type: 'moon', x: 600, y: 60 },
            { type: 'tree', x: 100, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 250, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 500, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 700, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 1000, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 1300, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 1500, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 1800, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 2000, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 2300, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 2600, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 2900, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 3100, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 3400, y: GROUND_Y, scale: 1.2 },
            { type: 'tree', x: 3700, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 3900, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 4200, y: GROUND_Y, scale: 0.9 },
            { type: 'tree', x: 4400, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 4700, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 4900, y: GROUND_Y, scale: 1.0 },
        ],
        platforms: [],
        enemies: [],
        groundSegments: [
            { x: 0, w: 5120 },
        ],
        goalX: 5060,
        bonfires: [
            { x: 120, y: GROUND_Y },
            { x: 5000, y: GROUND_Y },
        ],
        tombPairs: [
            { x: 600, y: GROUND_Y },
            { x: 1400, y: GROUND_Y },
            { x: 2400, y: GROUND_Y },
            { x: 3400, y: GROUND_Y },
            { x: 4200, y: GROUND_Y },
        ]
    },
    // 关卡3 - 亡魂祭坛（Boss关）
    {
        name: '亡魂祭坛',
        width: 1024,
        bgColor: '#1a1218',
        bgElements: [
            { type: 'moon', x: 512, y: 50 },
            { type: 'tree', x: 60, y: GROUND_Y, scale: 0.7 },
            { type: 'tree', x: 160, y: GROUND_Y, scale: 1.0 },
            { type: 'tree', x: 300, y: GROUND_Y, scale: 0.8 },
            { type: 'tree', x: 700, y: GROUND_Y, scale: 1.1 },
            { type: 'tree', x: 850, y: GROUND_Y, scale: 0.9 },
        ],
        platforms: [],
        enemies: [],
        groundSegments: [
            { x: 0, w: 1024 },
        ],
        goalX: -1,
        bonfires: [],
        tombPairs: [],
        clampToLevel: true,
        playerStartX: 64,
        bossLevel: true,
        bossSpawn: { type: 'boss', x: 704, y: GROUND_Y }
    }
];

class LevelManager {
    constructor() {
        this.currentLevel = 0;
        this.data = null;
        this.enemies = [];
        this.npcs = [];
        this.cameraX = 0;
        this.goalReached = false;
        this.levelComplete = false;
        this.playerNearDoor = false;
        this.tombData = [];           // 坟墓矩形列表
        this.tombArcherTimers = [];   // 每对坟墓的弓箭手刷新计时器
        this.bossSpawnTimer = 0;      // Boss延迟生成计时器
        this.pendingBoss = null;      // 待生成的Boss数据
    }

    loadLevel(index) {
        this.currentLevel = index;
        this.data = LEVELS[index];
        this.enemies = [];
        this.npcs = [];
        this.cameraX = 0;
        this.goalReached = false;
        this.levelComplete = false;
        this.playerNearDoor = false;
        this.tombData = [];
        this.tombArcherTimers = [];

        // 解析坟墓对
        if (this.data.tombPairs) {
            for (let i = 0; i < this.data.tombPairs.length; i++) {
                const tp = this.data.tombPairs[i];
                const baseY = (tp.y || GROUND_Y) - 64; // 1m 高
                // 左墓
                this.tombData.push({ x: tp.x, y: baseY, w: 32, h: 64, pairIndex: i, side: 'left' });
                // 右墓 (间隔 1.5m = 96px)
                this.tombData.push({ x: tp.x + 128, y: baseY, w: 32, h: 64, pairIndex: i, side: 'right' });
                // 刷新计时器：首次 19s 后刷新
                this.tombArcherTimers.push(1140);
            }
        }
        this.levelComplete = false;
        this.playerNearDoor = false;

        for (const ed of this.data.enemies) {
            // 存档点 5m 内不刷新怪物
            let tooClose = false;
            for (const bf of this.data.bonfires) {
                if (Math.abs(ed.x - bf.x) < 320) {
                    tooClose = true;
                    break;
                }
            }
            if (!tooClose) {
                if (ed.type === 'boss') {
                    this.enemies.push(new Boss(ed.x, ed.y));
                } else {
                    this.enemies.push(new Enemy(ed.x, ed.y, ed.type));
                }
            }
        }

        // NPC
        if (this.data.npcs) {
            for (const nd of this.data.npcs) {
                this.npcs.push(new NPC(nd.x, nd.y, nd.name, nd.dialogs));
            }
        }

        // Boss关卡延迟生成
        this.pendingBoss = null;
        this.bossSpawnTimer = 0;
        if (this.data.bossLevel && this.data.bossSpawn) {
            this.pendingBoss = this.data.bossSpawn;
            this.bossSpawnTimer = 30;  // 0.5s 后生成
        }
    }

    update(player) {
        // Boss延迟生成
        if (this.bossSpawnTimer > 0) {
            this.bossSpawnTimer--;
            if (this.bossSpawnTimer <= 0 && this.pendingBoss) {
                this.enemies.push(new Boss(this.pendingBoss.x, this.pendingBoss.y));
                this.pendingBoss = null;
            }
        }

        // 摄像机跟随
        const targetCamX = player.x - CANVAS_W / 3;
        this.cameraX += (targetCamX - this.cameraX) * 0.1;
        if (this.cameraX < 0) this.cameraX = 0;
        if (this.cameraX > Math.max(0, this.data.width - CANVAS_W)) {
            this.cameraX = Math.max(0, this.data.width - CANVAS_W);
        }

        // 更新敌人
        for (const enemy of this.enemies) {
            enemy.update(player.x, player.y);
        }

        // 坟墓弓箭手刷新
        if (this.data.tombPairs) {
            for (let i = 0; i < this.tombArcherTimers.length; i++) {
                this.tombArcherTimers[i]--;
                if (this.tombArcherTimers[i] <= 0) {
                    this.tombArcherTimers[i] = 1140; // 19s
                    const tp = this.data.tombPairs[i];
                    const baseY = (tp.y || GROUND_Y) - 64;
                    // 每边 3 只，第 1 只距墓 1m，间距 0.5m
                    for (let j = 0; j < 3; j++) {
                        const offset = 64 + j * 32; // 1m + j * 0.5m
                        // 左侧
                        const la = new Enemy(tp.x - offset, baseY, 'archer');
                        la.tombPairX = tp.x;
                        la.facing = 1;
                        this.enemies.push(la);
                        // 右侧
                        const ra = new Enemy(tp.x + 128 + 32 + offset, baseY, 'archer');
                        ra.tombPairX = tp.x;
                        ra.facing = -1;
                        this.enemies.push(ra);
                    }
                }
            }
        }

        // 门检测（近距离）
        const doorDist = Math.abs(player.x + player.width / 2 - this.data.goalX);
        this.playerNearDoor = doorDist < 60;

        // 清理死亡敌人（保留boss）
        this.enemies = this.enemies.filter(e => e.alive || e.type === 'boss');
    }

    getVisibleEnemies() {
        return this.enemies.filter(e =>
            e.x + e.width > this.cameraX &&
            e.x < this.cameraX + CANVAS_W
        );
    }

    // 检测实体是否与坟墓水平碰撞
    collidesWithTomb(entity) {
        const eBox = { x: entity.x, y: entity.y, w: entity.width, h: entity.height };
        for (const t of this.tombData) {
            if (eBox.x + eBox.w > t.x + 4 && eBox.x < t.x + t.w - 4 &&
                eBox.y + eBox.h > t.y + 8 && eBox.y < t.y + t.h) {
                return t;
            }
        }
        return null;
    }

    // 玩家是否在坟墓对的安全区内
    isInTombSafeZone(playerX, tombPairX) {
        if (tombPairX === undefined || tombPairX === 0) return false;
        const cx = playerX + 19; // 玩家中心 x
        return cx > tombPairX + 32 && cx < tombPairX + 128;
    }

    // 检测玩家是否在篝火旁
    getNearbyBonfire(player) {
        const range = 50;
        for (const bf of this.data.bonfires) {
            const bx = bf.x;
            const by = bf.y - 48; // 篝火高度约 0.75m
            if (Math.abs(player.x + player.width / 2 - bx) < range &&
                Math.abs(player.y + player.height - bf.y) < 20) {
                return bf;
            }
        }
        return null;
    }

    // 检测玩家是否在 NPC 旁
    getNearbyNPC(player) {
        const range = 60;
        for (const npc of this.npcs) {
            if (Math.abs(player.x + player.width / 2 - npc.x - npc.width / 2) < range &&
                Math.abs(player.y + player.height - npc.y) < 30) {
                return npc;
            }
        }
        return null;
    }

    isGroundAt(worldX, worldY) {
        // 检查主地面
        for (const seg of this.data.groundSegments) {
            if (worldX >= seg.x && worldX <= seg.x + seg.w) {
                if (worldY >= GROUND_Y) return true;
            }
        }
        // 检查平台
        for (const plat of this.data.platforms) {
            if (worldX >= plat.x && worldX <= plat.x + plat.w) {
                if (worldY >= plat.y && worldY <= plat.y + 16) return true;
            }
        }
        return false;
    }

    // 获取实体脚下最高表面 Y，若无则返回 GROUND_Y
    resolveGround(entity) {
        let surfaceY = null;
        for (const plat of this.data.platforms) {
            if (entity.x + entity.width > plat.x + 4 && entity.x < plat.x + plat.w - 4) {
                const footY = entity.y + entity.height;
                if (footY >= plat.y && footY - Math.max(Math.abs(entity.vy), 1) - 2 < plat.y) {
                    if (surfaceY === null || plat.y < surfaceY) surfaceY = plat.y;
                }
            }
        }
        // 坟墓顶部碰撞
        for (const t of this.tombData) {
            if (entity.x + entity.width > t.x + 4 && entity.x < t.x + t.w - 4) {
                const footY = entity.y + entity.height;
                if (footY >= t.y && footY - Math.max(Math.abs(entity.vy), 1) - 2 < t.y) {
                    if (surfaceY === null || t.y < surfaceY) surfaceY = t.y;
                }
            }
        }
        for (const seg of this.data.groundSegments) {
            if (entity.x + entity.width > seg.x && entity.x < seg.x + seg.w) {
                if (entity.y + entity.height >= GROUND_Y) {
                    if (surfaceY === null || GROUND_Y <= surfaceY) surfaceY = GROUND_Y;
                }
            }
        }
        return surfaceY;
    }

    // 找到 x 左侧最近的地面/平台边缘
    findGroundLeftOf(x) {
        let nearest = 0;
        for (const seg of this.data.groundSegments) {
            const edge = seg.x + seg.w;
            if (edge <= x && edge > nearest) nearest = edge;
        }
        for (const plat of this.data.platforms) {
            const edge = plat.x + plat.w;
            if (edge <= x && edge > nearest) nearest = edge;
        }
        return nearest;
    }
}
