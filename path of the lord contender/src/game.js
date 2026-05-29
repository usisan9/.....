// 游戏主控模块

// === DOM 元素 ===
const bgCanvas = document.getElementById('bgCanvas');
const gameCanvas = document.getElementById('gameCanvas');
const gameUI = document.getElementById('game-ui');
const titleScreen = document.getElementById('title-screen');
const settingsPanel = document.getElementById('settings-panel');
const rebindOverlay = document.getElementById('rebind-overlay');
const pauseOverlay = document.getElementById('pause-overlay');
const deathScreen = document.getElementById('death-screen');
const gameoverOverlay = document.getElementById('gameover-overlay');
const creditsOverlay = document.getElementById('credits-overlay');

// 全局图片缓存（GIF 需要可见 DOM 元素驱动帧动画）
window.gameImages = {
    bossP1Idle: document.getElementById('img-bossP1Idle'),
    bossP1Attack: document.getElementById('img-bossP1Attack'),
    bossP2Idle: document.getElementById('img-bossP2Idle'),
    bossP2Death: document.getElementById('img-bossP2Death'),
    bat: document.getElementById('img-bat'),
    kitten: document.getElementById('img-kitten')
};

const bgRenderer = new Renderer(bgCanvas);
const gameRenderer = new Renderer(gameCanvas);
const player = new Player();
var levelManager = new LevelManager();

// === 音频 ===
let bgmAudio = null;
let bgmVolume = 0.6;
let sfxVolume = 0.8;
let currentBgmTrack = null;

function getBgmTrack() {
    if (!testMode && levelManager.data) {
        if (levelManager.data.name === '圆桌厅堂') return '圆桌厅堂';
        if (levelManager.data.name === '枯骨小径') return '枯骨小径';
        if (levelManager.data.name === '迎宾大道') return '迎宾大道';
        if (levelManager.data.name === '亡魂祭坛') return 'boss一阶段';
    }
    return '主题曲';
}

function playBGM(track) {
    if (!track) track = getBgmTrack();
    if (currentBgmTrack === track && bgmAudio && !bgmAudio.paused) return;
    stopBGM();
    currentBgmTrack = track;
    bgmAudio = new Audio('assets/audio/bgm/' + track + '.mp3');
    bgmAudio.loop = true;
    bgmAudio.volume = bgmVolume;
    bgmAudio.play().catch(() => {});
}

function stopBGM() {
    if (bgmAudio) {
        bgmAudio.pause();
        bgmAudio.currentTime = 0;
        bgmAudio = null;
    }
    currentBgmTrack = null;
}

// === 游戏状态 ===
let gameState = 'title'; // title, settings, rebinding, playing, paused, dead, victory
let score = 0;
let difficulty = 'normal';
let titleTime = 0;
let menuIndex = 0;
let checkpointX = 100;
let checkpointY = GROUND_Y;
let checkpointLevel = 0;
let saveNotifyTimer = 0;
let animFrameId = null;
let hasCheckpoint = false;
let pauseMenuIndex = 0;
let dialogActive = false;
let dialogNPC = null;
let levelNameTimer = 0;
var testMode = false;
var debugMode = false;    // 调试模式：三倍速 + 无敌
let deathShadows = [];
let levelSelectIndex = 0;  // { x, y, level }
let creditsTimer = 0;      // 制作人员名单倒计时（帧）
const CREDITS_DURATION = 210 * 60;  // 3分30秒 = 12600帧

function generateCredits() {
    creditsTimer = CREDITS_DURATION;
    const sections = [
        { role: '制作人', name: '宫崎小高' },
        { role: '导演', name: '宫崎小高' },
        { role: '游戏设计', name: '宫崎小高' },
        { role: '程序设计', name: '宫崎小高' },
        { role: '美术设计', name: '宫崎小高' },
        { role: '角色设计', name: '宫崎小高' },
        { role: '关卡设计', name: '宫崎小高' },
        { role: '战斗系统', name: '宫崎小高' },
        { role: '背景音乐', name: '宫崎小高' },
        { role: '音效设计', name: '宫崎小高' },
        { role: 'UI 设计', name: '宫崎小高' },
        { role: '质量保证', name: '宫崎小高' },
        { role: '本地化', name: '宫崎小高' },
        { role: '特别鸣谢', name: '宫崎小高' },
        { role: '测试人员', name: '宫崎小高' },
    ];
    let html = '<h2>PATH OF THE<br>LORD CONTENDER</h2>';
    for (const s of sections) {
        html += `<div class="credits-section"><div class="credits-role">${s.role}</div><div class="credits-name">${s.name}</div></div>`;
    }
    html += '<div class="credits-gap"></div>';
    html += '<div class="credits-section"><div class="credits-role">引擎</div><div class="credits-name">Canvas 2D API</div></div>';
    html += '<div class="credits-end">感谢游玩</div>';
    document.getElementById('credits-rolling').innerHTML = html;
    // 重置动画
    const el = document.getElementById('credits-rolling');
    el.style.animation = 'none';
    el.offsetHeight;
    el.style.animation = 'credits-scroll 210s linear forwards';
}

// === 菜单轮盘 ===
const menuButtons = document.querySelectorAll('#title-screen .menu-btn');
const pauseButtons = document.querySelectorAll('#pause-overlay .menu-btn');

function updateMenuSelection() {
    menuButtons.forEach((btn, i) => {
        btn.classList.toggle('selected', i === menuIndex);
    });
}

function updatePauseMenuSelection() {
    pauseButtons.forEach((btn, i) => {
        btn.classList.toggle('selected', i === pauseMenuIndex);
    });
}

function triggerMenuAction() {
    const btn = menuButtons[menuIndex];
    if (!btn) return;
    const action = btn.dataset.action;
    handleMenuAction(action);
}

function handleMenuAction(action) {
    switch (action) {
        case 'new-game':
            startNewGame();
            break;
        case 'continue':
            if (!hasCheckpoint) {
                alert('暂无存档记录');
                break;
            }
            loadFromCheckpoint();
            break;
        case 'settings':
        case 'title-settings':
            gameState = 'settings';
            updateSettingsUI();
            showPanel(settingsPanel);
            break;
        case 'quit':
            document.body.innerHTML = '<div style="display:flex;align-items:center;justify-content:center;height:100vh;color:#8b0000;font-size:24px;font-family:serif;background:#000;">感谢游玩<br>Path of the Lord Contender</div>';
            stopBGM();
            break;
        case 'back-to-title':
            gameState = 'title';
            Input.enabled = true;
            menuIndex = 0;
            updateMenuSelection();
            showPanel(titleScreen);
            showGameUI(false);
            cancelAnimationFrame(animFrameId);
            playBGM('主题曲');
            animFrameId = requestAnimationFrame(titleLoop);
            break;
        case 'resume':
            gameState = 'playing';
            Input.enabled = true;
            showPanel(null);
            showGameUI(true);
            break;
        case 'retry':
            startNewGame();
            break;
        case 'cancel-rebind':
            rebindOverlay.classList.add('hidden');
            Input.waitingRebind = null;
            gameState = 'settings';
            break;
    }
}

// === 难度系数 ===
function getDifficultyMultiplier() {
    switch (difficulty) {
        case 'easy': return { playerDmg: 1.5, enemyDmg: 0.6, enemyHp: 0.7 };
        case 'hard': return { playerDmg: 0.7, enemyDmg: 1.6, enemyHp: 1.5 };
        default: return { playerDmg: 1.0, enemyDmg: 1.0, enemyHp: 1.0 };
    }
}

// === UI 辅助 ===
function showPanel(panel) {
    [titleScreen, settingsPanel, rebindOverlay, pauseOverlay, deathScreen, gameoverOverlay, creditsOverlay].forEach(p => {
        if (p) p.classList.add('hidden');
    });
    if (panel) panel.classList.remove('hidden');
}

function showGameUI(show) {
    if (show) {
        gameUI.classList.remove('hidden');
        gameCanvas.classList.remove('hidden');
    } else {
        gameUI.classList.add('hidden');
        gameCanvas.classList.add('hidden');
    }
}

function updateGameUI() {
    // 状态条
    document.querySelector('.hp-fill').style.width = (player.hp / player.maxHp * 100) + '%';
    document.querySelector('.mp-fill').style.width = (player.mp / player.maxMp * 100) + '%';
    document.querySelector('.en-fill').style.width = (player.energy / player.maxEnergy * 100) + '%';
    document.querySelector('.st-fill').style.width = (player.stamina / player.maxStamina * 100) + '%';
    document.getElementById('score-display').textContent = `分数: ${score}`;

    // 技能冷却指示
    const dashCD = player.getCooldown('dash');
    const rangedCD = player.getCooldown('ranged');
    const ultimateCD = player.getCooldown('ultimate');

    updateSkillSlot('skill-dash', dashCD);
    updateSkillSlot('skill-ranged', rangedCD);
    updateSkillSlot('skill-ultimate', ultimateCD);
}

function updateSkillSlot(id, cd) {
    const el = document.getElementById(id);
    el.classList.remove('ready', 'cooldown');
    if (cd <= 0) {
        el.classList.add('ready');
    } else {
        el.classList.add('cooldown');
    }
}

// === 设置面板更新 ===
function updateSettingsUI() {
    // 难度按钮
    document.querySelectorAll('.diff-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
    });

    // 键位显示
    document.querySelectorAll('.keybind-key').forEach(el => {
        const action = el.dataset.action;
        if (action) {
            el.textContent = Input.getBindingLabel(action);
        }
    });

    // 音量
    document.getElementById('bgm-volume').value = Math.round(bgmVolume * 100);
    document.getElementById('sfx-volume').value = Math.round(sfxVolume * 100);
}

// === 键位重新绑定回调 ===
function onRebindComplete(action, code) {
    rebindOverlay.classList.add('hidden');
    gameState = 'settings';
    updateSettingsUI();
}

// === 碰撞检测 ===
function rectsCollide(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
           a.y < b.y + b.height && a.y + a.height > b.y;
}

// === 标题循环 ===
function titleLoop(time) {
    animFrameId = requestAnimationFrame(titleLoop);
    titleTime = time;

    // 键盘菜单导航
    if (Input.wasPressed('ArrowUp') || Input.wasPressed('KeyW')) {
        menuIndex = (menuIndex - 1 + menuButtons.length) % menuButtons.length;
        updateMenuSelection();
    }
    if (Input.wasPressed('ArrowDown') || Input.wasPressed('KeyS')) {
        menuIndex = (menuIndex + 1) % menuButtons.length;
        updateMenuSelection();
    }
    if (Input.wasPressed('Space') || Input.wasPressed('Enter')) {
        triggerMenuAction();
    }
    Input.clearJustPressed();

    bgRenderer.clear();
    bgRenderer.drawTitleBackground(time);
    bgRenderer.updateParticles();
    bgRenderer.drawParticles(0);
}

// === 游戏循环 ===
function gameLoop() {
    animFrameId = requestAnimationFrame(gameLoop);

    if (gameState !== 'playing' && gameState !== 'credits') return;

    // 制作人员名单倒计时
    if (gameState === 'credits') {
        if (creditsTimer > 0) {
            creditsTimer--;
        }
        if (creditsTimer <= 0) {
            returnToTitle();
            return;
        }
        Input.clearJustPressed();
        return;
    }

    if (levelNameTimer > 0) levelNameTimer--;

    // 对话模式：冻结游戏逻辑，只渲染
    if (dialogActive) {
        Input.clearJustPressed();
        if (levelNameTimer > 0) levelNameTimer--;
        const camX = levelManager.cameraX;
        gameRenderer.clear();
        gameRenderer.drawBackground(levelManager.data, camX);
        gameRenderer.drawGround(levelManager.data, camX);
        gameRenderer.drawBonfires(levelManager.data, camX);
        gameRenderer.drawDoor(levelManager.data, camX);
        for (const enemy of levelManager.getVisibleEnemies()) {
            gameRenderer.drawEnemy(enemy, camX);
        }
        for (const npc of levelManager.npcs) {
            gameRenderer.drawNPC(npc, camX);
        }
        for (const ds of deathShadows) {
            if (ds.level === levelManager.currentLevel) {
                gameRenderer.drawDeathShadow(ds.x, ds.y, camX);
            }
        }
        gameRenderer.drawPlayer(player, camX);
        gameRenderer.drawParticles(camX);
        gameRenderer.drawOverlayEffects(camX);
        if (testMode && levelManager.currentLevel === -1) {
            gameRenderer.drawHitboxes(player, levelManager.enemies, camX);
        }
        if (levelNameTimer > 0) {
            gameRenderer.drawLevelNameBanner(levelManager.data.name, levelNameTimer);
        }
        const page = dialogNPC.getCurrentPage();
        if (page) {
            gameRenderer.drawDialogBox({ name: dialogNPC.name, text: page });
        }
        return;
    }

    const diff = getDifficultyMultiplier();

    // 查找Boss（冻结检测 + 渲染覆盖）
    let activeBoss = null;
    for (const enemy of levelManager.enemies) {
        if (enemy.isBoss && enemy.isBoss() && enemy.alive && !enemy.defeated) {
            activeBoss = enemy;
            break;
        }
    }
    const bossFreeze = activeBoss && activeBoss.isInFreezePhase && activeBoss.isInFreezePhase();

    // 更新（boss 冻结期间跳过所有游戏逻辑）
    let nearbyBonfire = null;
    let nearbyNPC = null;
    if (!bossFreeze) {
        player.update();
        levelManager.update(player);
        gameRenderer.updateParticles();
        gameRenderer.updateOverlayEffects();

    // 篝火存档检测
    nearbyBonfire = levelManager.getNearbyBonfire(player);

    // NPC 交互检测
    nearbyNPC = levelManager.getNearbyNPC(player);
    if (nearbyNPC && Input.wasActionPressed('save')) {
        dialogActive = true;
        dialogNPC = nearbyNPC;
        dialogNPC.resetDialog();
    }

    // S 键手动存档
    if (!dialogActive && nearbyBonfire && Input.wasActionPressed('save')) {
        checkpointX = nearbyBonfire.x;
        checkpointY = nearbyBonfire.y;
        checkpointLevel = levelManager.currentLevel;
        hasCheckpoint = true;
        // 回满状态
        player.hp = player.maxHp;
        player.mp = player.maxMp;
        player.energy = player.maxEnergy;
        player.stamina = player.maxStamina;
        // 刷新怪物
        levelManager.loadLevel(levelManager.currentLevel);
        // 特效与通知
        gameRenderer.spawnParticles(nearbyBonfire.x, nearbyBonfire.y - 20, 16, '#ffcc00', 5);
        saveNotifyTimer = 90;
    }

    // 骷髅剑攻击碰撞
    for (const enemy of levelManager.enemies) {
        if (!enemy.alive) continue;
        const enemyAtkBox = enemy.getAttackHitbox();
        if (enemyAtkBox && rectsCollide(player, enemyAtkBox)) {
            if (player.takeDamage(Math.round(enemy.damage * diff.enemyDmg), enemy.x)) {
                gameRenderer.spawnParticles(
                    player.x + player.width / 2, player.y + player.height / 2,
                    8, '#ff4444', 4
                );
            }
        }
    }

    // 接触伤害（狗等）
    for (const enemy of levelManager.enemies) {
        if (!enemy.alive) continue;
        if (!enemy.canContactDamage || !enemy.canContactDamage()) continue;
        if (rectsCollide(player, enemy.getHitbox())) {
            const contactDmg = enemy.contactDamage || enemy.damage;
            if (player.takeDamage(Math.round(contactDmg * diff.enemyDmg), enemy.x)) {
                enemy.triggerContactDamage();
                gameRenderer.spawnParticles(
                    player.x + player.width / 2, player.y + player.height / 2,
                    8, '#ff4444', 4
                );
            }
        }
    }

    // 近战攻击
    const atkBox = player.getAttackHitbox();
    if (atkBox) {
        for (const enemy of levelManager.enemies) {
            if (!enemy.alive) continue;
            if (rectsCollide(atkBox, enemy.getHitbox())) {
                let baseDmg = player.attackDamage;
                if (Math.random() < 0.3) baseDmg = 20;
                const result = enemy.takeDamage(Math.round(baseDmg * diff.playerDmg), player.x + player.width / 2);
                gameRenderer.spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 6, '#ffaa00', 3);
                if (result === true) {
                    score += enemy.isBoss() ? 500 : 100;
                    gameRenderer.spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 15, '#ffdd00', 6);
                }
            }
        }
    }

    // 飞行道具碰撞
    for (let i = player.projectiles.length - 1; i >= 0; i--) {
        const p = player.projectiles[i];
        const pHitbox = { x: p.x - 6, y: p.y - 6, width: 12, height: 12 };
        let hit = false;
        for (const enemy of levelManager.enemies) {
            if (!enemy.alive) continue;
            if (rectsCollide(pHitbox, enemy.getHitbox())) {
                let rangedDmg = player.rangedDamage;
                if (Math.random() < 0.1) rangedDmg = 30;
                const result = enemy.takeDamage(Math.round(rangedDmg * diff.playerDmg), player.x + player.width / 2);
                gameRenderer.spawnParticles(p.x, p.y, 4, '#c8b8ff', 3);
                if (result === true) {
                    score += enemy.isBoss() ? 500 : 100;
                    gameRenderer.spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 15, '#ffdd00', 6);
                }
                hit = true;
                break;
            }
        }
        if (hit) player.projectiles.splice(i, 1);
    }

    // 骨头投掷物碰撞
    for (const enemy of levelManager.enemies) {
        for (const bone of enemy.getBones()) {
            if (!bone.alive) continue;
            const boneBox = { x: bone.x - 6, y: bone.y - 4, width: 12, height: 8 };
            if (rectsCollide(player, boneBox)) {
                bone.alive = false;
                if (player.takeDamage(Math.round(enemy.damage * diff.enemyDmg), enemy.x)) {
                    gameRenderer.spawnParticles(
                        player.x + player.width / 2, player.y + player.height / 2,
                        6, '#e8dcc8', 3
                    );
                }
            }
        }
    }

    // 箭矢碰撞（亡灵弓箭手）
    for (const enemy of levelManager.enemies) {
        for (const arrow of enemy.getArrows()) {
            if (!arrow.alive) continue;
            // 坟墓阻挡箭矢
            let blockedByTomb = false;
            for (const t of levelManager.tombData) {
                const tBox = { x: t.x, y: t.y, width: t.w, height: t.h };
                if (rectsCollide({ x: arrow.x - 4, y: arrow.y - 4, width: 8, height: 8 }, tBox)) {
                    arrow.alive = false;
                    blockedByTomb = true;
                    break;
                }
            }
            if (blockedByTomb) continue;
            const arrowBox = { x: arrow.x - 12, y: arrow.y - 3, width: 24, height: 6 };
            if (rectsCollide(player, arrowBox)) {
                // 安全区检测：玩家在坟墓对之间时不受伤害
                if (levelManager.isInTombSafeZone(player.x, arrow.tombPairX)) continue;
                arrow.alive = false;
                if (player.takeDamage(Math.round(enemy.damage * diff.enemyDmg), enemy.x)) {
                    gameRenderer.spawnParticles(
                        player.x + player.width / 2, player.y + player.height / 2,
                        6, '#ffffff', 3
                    );
                }
            }
        }
    }

    // Boss UI + 转阶段处理
    if (activeBoss) {
        const bossHpBar = document.getElementById('boss-hp-bar');
        bossHpBar.classList.remove('hidden');
        document.getElementById('boss-name-label').textContent = activeBoss.name;
        const hpPct = Math.max(0, activeBoss.hp / activeBoss.maxHp * 100);
        document.getElementById('boss-hp-fill').style.width = hpPct + '%';

        // 转阶段红屏期间锁定输入（5s 冻结 + 1.5s 红屏）
        if (activeBoss.transitionTimer > 90) {
            Input.enabled = false;
            player.vx = 0;
        } else if (activeBoss.transitionTimer > 0) {
            // 红屏结束后恢复输入，boss 自身有停顿期
            Input.enabled = true;
        }

        // 处理 Boss 召唤
        if (activeBoss.pendingSpawns && activeBoss.pendingSpawns.length > 0) {
            for (const sp of activeBoss.pendingSpawns) {
                levelManager.enemies.push(new Enemy(sp.x, sp.y, sp.type));
            }
            activeBoss.pendingSpawns = [];
        }

        // 哈气特效 "哈！"
        if (activeBoss.breathActive && !activeBoss._breathFxSpawned) {
            activeBoss._breathFxSpawned = true;
            const fx = activeBoss.x + (activeBoss.facing === 1 ? -80 : activeBoss.width + 40);
            const fy = activeBoss.y + activeBoss.height * 0.25;
            gameRenderer.spawnOverlayEffect(fx, fy, 'breath', activeBoss.facing);
        }
        if (!activeBoss.breathActive) activeBoss._breathFxSpawned = false;

        // 下砸特效 爪痕
        if (activeBoss.slamActive && !activeBoss._slamFxSpawned) {
            activeBoss._slamFxSpawned = true;
            const fx = activeBoss.x + (activeBoss.facing === 1 ? -60 : activeBoss.width + 20);
            const fy = activeBoss.y + activeBoss.height * 0.3;
            gameRenderer.spawnOverlayEffect(fx, fy, 'claw', activeBoss.facing);
        }
        if (!activeBoss.slamActive) activeBoss._slamFxSpawned = false;

        // 哈气击退
        const breath = activeBoss.getBreathKnockback();
        if (breath && !activeBoss.breathHit) {
            const inRangeX = breath.dir === 1
                ? player.x > activeBoss.x + activeBoss.width && player.x < activeBoss.x + activeBoss.width + breath.range
                : player.x + player.width < activeBoss.x && player.x + player.width > activeBoss.x - breath.range;
            const inRangeY = Math.abs((player.y + player.height / 2) - (activeBoss.y + activeBoss.height / 2)) < 128;
            if (inRangeX && inRangeY) {
                activeBoss.breathHit = true;
                if (player.takeDamage(Math.round(breath.damage * diff.enemyDmg), activeBoss.x + activeBoss.width / 2)) {
                    player.x += breath.dir * 320;
                    if (player.x < 0) player.x = 0;
                    gameRenderer.spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 8, '#ff8844', 4);
                }
            }
        }

        // 一阶段下砸
        const slamBox = activeBoss.getSlamHitbox();
        if (slamBox && rectsCollide(player, slamBox)) {
            if (player.takeDamage(Math.round(20 * diff.enemyDmg), activeBoss.x + activeBoss.width / 2)) {
                gameRenderer.spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 10, '#ff4444', 5);
            }
        }

        // 二阶段跳砸
        const jumpSlam = activeBoss.getJumpSlamDamage();
        if (jumpSlam) {
            const dx = player.x + player.width / 2 - jumpSlam.x;
            const dy = player.y + player.height - jumpSlam.y;
            if (Math.sqrt(dx * dx + dy * dy) < jumpSlam.radius) {
                if (player.takeDamage(Math.round(jumpSlam.damage * diff.enemyDmg), activeBoss.x + activeBoss.width / 2)) {
                    activeBoss.jumpSlamHit = true;
                    gameRenderer.spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 10, '#ff4444', 5);
                }
            }
        }

        // 火雨
        for (const fire of activeBoss.getFireRains()) {
            const fireBox = { x: fire.x, y: fire.y, width: fire.width, height: fire.height };
            if (rectsCollide(player, fireBox)) {
                fire.grounded = true;
                fire.groundTimer = 180;
                if (player.takeDamage(Math.round(15 * diff.enemyDmg), activeBoss.x + activeBoss.width / 2)) {
                    gameRenderer.spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 8, '#ff6600', 5);
                }
            }
        }
    } else {
        document.getElementById('boss-hp-bar').classList.add('hidden');
    }

     // 大招爆发（屏幕内伤害）
if (player.consumeUltimateBurst()) {
    // 获取当前相机视野的左右边界（相机左边缘 = cameraX，屏幕宽 1024）
    const camLeft = levelManager.cameraX;
    const camRight = camLeft + CANVAS_W;

    for (const enemy of levelManager.enemies) {
        if (!enemy.alive) continue;

        // 获取敌人的左右边界
        const enemyLeft = enemy.x;
        const enemyRight = enemy.x + enemy.width;

        // 判断敌人是否与屏幕区域相交（部分可见即认为在屏幕内）
        const isOnScreen = enemyRight > camLeft && enemyLeft < camRight;

        if (isOnScreen) {
            const result = enemy.takeDamage(Math.round(30 * diff.playerDmg), player.x + player.width / 2);
            gameRenderer.spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 15, '#ff2222', 6);
            if (result === true) {
                score += enemy.isBoss() ? 500 : 100;
                gameRenderer.spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 25, '#ffdd00', 10);
            }
        }
    }
}

    // 门交互（仅有关卡有有效传送门时）
    if (levelManager.data.goalX >= 0 && levelManager.playerNearDoor && Input.wasActionPressed('open')) {
        levelManager.levelComplete = true;
    }

    // Boss关卡胜利条件：Boss被击败
    if (levelManager.data.bossLevel) {
        const bossDead = levelManager.enemies.some(e => e.isBoss && e.isBoss() && e.defeated && e.deathTimer <= 0);
        if (bossDead && !levelManager.levelComplete) {
            levelManager.levelComplete = true;
        }
    }

    if (levelManager.levelComplete) {
        if (levelManager.currentLevel + 1 < LEVELS.length) {
            levelManager.loadLevel(levelManager.currentLevel + 1);
            player.x = levelManager.data.playerStartX || 100;
            player.y = GROUND_Y;
            score += 200;
            levelNameTimer = 300;
            playBGM();
        } else {
            gameState = 'credits';
            generateCredits();
            creditsOverlay.classList.remove('hidden');
            showGameUI(false);
            playBGM('制作人员名单');
            return;
        }
    }

    // 玩家坠落死亡
    if (player.y > CANVAS_H + 100) {
        player.hp = 0; // 触发死亡
    }

    // 玩家死亡
    if (player.isDead()) {
        gameState = 'dead';
        // 坠落死亡：残影生成在左侧最近的地面边缘
        let shadowX = player.x;
        let shadowY = player.y;
        if (player.y > CANVAS_H) {
            const edgeX = levelManager.findGroundLeftOf(player.x + player.width / 2);
            shadowX = Math.max(0, edgeX - player.width);
            shadowY = GROUND_Y - player.height;
        }
        deathShadows = [{
            x: shadowX,
            y: shadowY,
            level: levelManager.currentLevel
        }];
        stopBGM();
        showPanel(deathScreen);
        showGameUI(false);
        return;
    }

    Input.clearJustPressed();

    // 死亡阴影碰撞检测
    for (let i = deathShadows.length - 1; i >= 0; i--) {
        const ds = deathShadows[i];
        if (ds.level === levelManager.currentLevel) {
            const dsBox = { x: ds.x, y: ds.y, width: 38, height: 96 };
            if (rectsCollide(player, dsBox)) {
                deathShadows.splice(i, 1);
                gameRenderer.spawnParticles(ds.x + 19, ds.y + 48, 12, '#c8c0ff', 5);
            }
        }
    }

    // 死亡阴影存在时生命上限降为 60
    if (deathShadows.length > 0) {
        player.maxHp = 60;
        if (player.hp > 60) player.hp = 60;
    } else {
        player.maxHp = 100;
    }

    } else {
        // 冻结期间仍需更新Boss计时器（否则倒计时永远不会递减）
        if (activeBoss) activeBoss.update(player.x, player.y);
    } // end bossFreeze

    // 渲染
    const camX = levelManager.cameraX;
    gameRenderer.clear();
    gameRenderer.drawBackground(levelManager.data, camX);
    gameRenderer.drawGround(levelManager.data, camX);
    gameRenderer.drawBonfires(levelManager.data, camX);
    gameRenderer.drawDoor(levelManager.data, camX);
    for (const enemy of levelManager.getVisibleEnemies()) {
        gameRenderer.drawEnemy(enemy, camX);
    }
    gameRenderer.drawPlayer(player, camX);
    gameRenderer.drawParticles(camX);
    gameRenderer.drawOverlayEffects(camX);
    for (const npc of levelManager.npcs) {
        gameRenderer.drawNPC(npc, camX);
    }
    for (const ds of deathShadows) {
        if (ds.level === levelManager.currentLevel) {
            gameRenderer.drawDeathShadow(ds.x, ds.y, camX);
        }
    }
    if (levelManager.levelComplete) gameRenderer.drawLevelComplete();

    // Boss转阶段红屏过渡
    if (activeBoss && activeBoss.transitionTimer > 0) {
        // 红屏开始时切换二阶段音乐
        if (activeBoss.phase === 1 && activeBoss.transitionTimer === 180) {
            playBGM('boss二阶段');
        }
        const redAlpha = activeBoss.getRedFlashAlpha();
        if (redAlpha > 0) {
            gameRenderer.ctx.fillStyle = `rgba(255,0,0,${redAlpha})`;
            gameRenderer.ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }
    }

    // 篝火存档提示
    if (nearbyBonfire) {
        const promptX = nearbyBonfire.x - camX;
        const promptY = nearbyBonfire.y - 72;
        const alpha = 0.5 + 0.3 * Math.sin(Date.now() * 0.005);
        gameRenderer.ctx.fillStyle = `rgba(255,220,150,${alpha})`;
        gameRenderer.ctx.font = '13px "Microsoft YaHei", sans-serif';
        gameRenderer.ctx.textAlign = 'center';
        gameRenderer.ctx.fillText(`按 ${Input.getBindingLabel('save')} 存档`, promptX, promptY);
    }

    // NPC 交互提示
    if (nearbyNPC && !dialogActive) {
        const npcPromptX = nearbyNPC.x - camX;
        const npcPromptY = nearbyNPC.y - nearbyNPC.height - 20;
        const alpha = 0.5 + 0.3 * Math.sin(Date.now() * 0.005);
        gameRenderer.ctx.fillStyle = `rgba(200,220,255,${alpha})`;
        gameRenderer.ctx.font = '13px "Microsoft YaHei", sans-serif';
        gameRenderer.ctx.textAlign = 'center';
        gameRenderer.ctx.fillText(`按 S 与 ${nearbyNPC.name} 对话`, npcPromptX, npcPromptY);
    }

    // 存档成功通知
    if (saveNotifyTimer > 0) {
        saveNotifyTimer--;
        const notifyAlpha = Math.min(1, saveNotifyTimer / 30);
        gameRenderer.ctx.fillStyle = `rgba(255,220,150,${notifyAlpha})`;
        gameRenderer.ctx.font = '15px "Microsoft YaHei", sans-serif';
        gameRenderer.ctx.textAlign = 'center';
        gameRenderer.ctx.fillText('存档成功', CANVAS_W / 2, CANVAS_H / 2 + 60);
    }

    // 门提示
    if (levelManager.data.goalX >= 0 && levelManager.playerNearDoor) {
        const doorPromptX = levelManager.data.goalX - camX;
        const doorPromptY = GROUND_Y - 120;
        const alpha = 0.5 + 0.3 * Math.sin(Date.now() * 0.005);
        gameRenderer.ctx.fillStyle = `rgba(200,255,200,${alpha})`;
        gameRenderer.ctx.font = '14px "Microsoft YaHei", sans-serif';
        gameRenderer.ctx.textAlign = 'center';
        gameRenderer.ctx.fillText('按 W 进入', doorPromptX, doorPromptY);
    }

    // 关卡名横幅
    if (levelNameTimer > 0) {
        gameRenderer.drawLevelNameBanner(levelManager.data.name, levelNameTimer);
    }

    // 测试模式提示
    if (testMode) {
        gameRenderer.ctx.fillStyle = 'rgba(255,255,255,0.6)';
        gameRenderer.ctx.font = '14px "Microsoft YaHei", sans-serif';
        gameRenderer.ctx.textAlign = 'right';
        gameRenderer.ctx.fillText('按 Esc 返回主菜单', CANVAS_W - 20, CANVAS_H - 16);
    }

    updateGameUI();
}

// === 复活 ===
function respawn() {
    player.reset();
    player.x = checkpointX;
    player.y = checkpointY;
    levelManager.loadLevel(checkpointLevel);
    playBGM();
    Input.reset();
    Input.enabled = true;
    gameState = 'playing';
    showPanel(null);
    showGameUI(true);
    updateGameUI();
    cancelAnimationFrame(animFrameId);
    animFrameId = requestAnimationFrame(gameLoop);
}

function returnToTitle() {
    creditsTimer = 0;
    gameState = 'title';
    Input.reset();
    stopBGM();
    showPanel(titleScreen);
    showGameUI(false);
    cancelAnimationFrame(animFrameId);
    playBGM('主题曲');
    animFrameId = requestAnimationFrame(titleLoop);
    menuIndex = 0;
    updateMenuSelection();
}

// === 从存档继续 ===
function loadFromCheckpoint() {
    player.reset();
    player.x = checkpointX;
    player.y = checkpointY;
    levelManager.loadLevel(checkpointLevel);
    Input.reset();
    Input.enabled = true;
    gameState = 'playing';
    showPanel(null);
    showGameUI(true);
    updateGameUI();
    levelNameTimer = 300;
    cancelAnimationFrame(animFrameId);
    playBGM();
    animFrameId = requestAnimationFrame(gameLoop);
}

function startNewGame() {
    score = 0;
    checkpointX = 100;
    checkpointY = GROUND_Y;
    checkpointLevel = 0;
    testMode = false;
    hasCheckpoint = false;
    deathShadows = [];
    player.reset();
    levelManager.loadLevel(0);
    player.x = 100;
    player.y = GROUND_Y;
    Input.reset();
    Input.enabled = true;
    gameState = 'playing';
    showPanel(null);
    showGameUI(true);
    updateGameUI();
    levelNameTimer = 300;
    cancelAnimationFrame(animFrameId);
    playBGM();
    animFrameId = requestAnimationFrame(gameLoop);
}

// === 菜单按钮事件（鼠标点击作为后备） ===
document.querySelectorAll('.menu-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        // 标题菜单点击时同步轮盘位置
        if (gameState === 'title' && btn.dataset.index !== undefined) {
            menuIndex = parseInt(btn.dataset.index);
            updateMenuSelection();
        }
        handleMenuAction(action);
    });
});

// === 设置面板 - 难度选择 ===
document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        difficulty = btn.dataset.difficulty;
        updateSettingsUI();
    });
});

// === 设置面板 - 键位修改 ===
document.querySelectorAll('.keybind-rebind').forEach(btn => {
    btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        gameState = 'rebinding';
        Input.waitingRebind = action;
        document.getElementById('rebind-action-name').textContent =
            `正在修改: ${btn.closest('.keybind-row').querySelector('.keybind-label').textContent}`;
        rebindOverlay.classList.remove('hidden');
    });
});

// === 设置面板 - 音量 ===
document.getElementById('bgm-volume').addEventListener('input', function() {
    bgmVolume = this.value / 100;
    if (bgmAudio) bgmAudio.volume = bgmVolume;
    this.nextElementSibling.textContent = this.value + '%';
});

document.getElementById('sfx-volume').addEventListener('input', function() {
    sfxVolume = this.value / 100;
    this.nextElementSibling.textContent = this.value + '%';
});

// === 键盘 - 暂停 ===
window.addEventListener('keydown', (e) => {
    // 对话中：空格推进对话
    if (e.code === 'Space' && dialogActive) {
        e.preventDefault();
        if (!dialogNPC.advanceDialog()) {
            dialogActive = false;
            dialogNPC = null;
        }
        return;
    }
    if (e.code === 'Space' && gameState === 'dead') {
        e.preventDefault();
        respawn();
        return;
    }
    if (gameState === 'credits') {
        e.preventDefault();
        returnToTitle();
        return;
    }
    if (e.code === 'Escape' || e.code === 'KeyP') {
        if (testMode) {
            e.preventDefault();
            testMode = false;
            levelManager.loadLevel(0);
            gameState = 'title';
            Input.enabled = false;
            showPanel(titleScreen);
            showGameUI(false);
            cancelAnimationFrame(animFrameId);
            playBGM('主题曲');
            animFrameId = requestAnimationFrame(titleLoop);
            return;
        }
        if (gameState === 'playing') {
            e.preventDefault();
            gameState = 'paused';
            Input.enabled = false;
            pauseMenuIndex = 0;
            updatePauseMenuSelection();
            showPanel(pauseOverlay);
            showGameUI(false);
            if (document.activeElement) document.activeElement.blur();
        } else if (gameState === 'paused') {
            e.preventDefault();
            gameState = 'playing';
            Input.enabled = true;
            showPanel(null);
            showGameUI(true);
        }
    }
    // 暂停菜单导航
    if (gameState === 'paused') {
        if (e.code === 'KeyW' || e.code === 'ArrowUp') {
            e.preventDefault();
            pauseMenuIndex = (pauseMenuIndex - 1 + pauseButtons.length) % pauseButtons.length;
            updatePauseMenuSelection();
            if (document.activeElement) document.activeElement.blur();
            return;
        }
        if (e.code === 'KeyS' || e.code === 'ArrowDown') {
            e.preventDefault();
            pauseMenuIndex = (pauseMenuIndex + 1) % pauseButtons.length;
            updatePauseMenuSelection();
            if (document.activeElement) document.activeElement.blur();
            return;
        }
        if (e.code === 'Space' || e.code === 'Enter') {
            e.preventDefault();
            e.stopImmediatePropagation();
            if (document.activeElement) document.activeElement.blur();
            const btn = pauseButtons[pauseMenuIndex];
            if (btn) handleMenuAction(btn.dataset.action);
            return;
        }
    }
});

// === 启动 ===
function init() {
    Input.init();
    playBGM('主题曲');
    // 尝试自动播放（可能被浏览器阻止）
    const playPromise = bgmAudio.play();
    if (playPromise) {
        playPromise.catch(() => {
            // 被浏览器阻止，等用户首次操作时播放
            const resumeBGM = () => {
                playBGM('主题曲');
                document.removeEventListener('click', resumeBGM);
                document.removeEventListener('keydown', resumeBGM);
            };
            document.addEventListener('click', resumeBGM);
            document.addEventListener('keydown', resumeBGM);
        });
    }
    updateSettingsUI();
    updateMenuSelection();
    showPanel(titleScreen);
    showGameUI(false);
    animFrameId = requestAnimationFrame(titleLoop);
}

init();
