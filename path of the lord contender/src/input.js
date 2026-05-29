// 可配置的输入管理模块
const Input = {
    keys: {},
    justPressed: {},
    enabled: true,

    // 默认键位映射
    bindings: {
        attack: 'KeyJ',
        jump: 'KeyK',
        dash: 'KeyL',
        ranged: 'KeyU',
        ultimate: 'KeyI',
        left: 'KeyA',
        right: 'KeyD',
        open: 'KeyW',
        save: 'KeyS',
        heal: 'KeyO',
        pause: 'Escape'
    },

    // 反转映射（显示用）
    keyLabels: {
        KeyJ: 'J', KeyK: 'K', KeyL: 'L', KeyU: 'U', KeyI: 'I',
        ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
        KeyA: 'A', KeyB: 'B', KeyC: 'C', KeyD: 'D', KeyE: 'E',
        KeyF: 'F', KeyG: 'G', KeyH: 'H', KeyM: 'M', KeyN: 'N',
        KeyO: 'O', KeyP: 'P', KeyQ: 'Q', KeyR: 'R', KeyS: 'S',
        KeyT: 'T', KeyV: 'V', KeyW: 'W', KeyX: 'X', KeyY: 'Y', KeyZ: 'Z',
        Space: '空格', ShiftLeft: '左Shift', ShiftRight: '右Shift',
        ControlLeft: '左Ctrl', ControlRight: '右Ctrl',
        Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5',
        Digit6: '6', Digit7: '7', Digit8: '8', Digit9: '9', Digit0: '0',
        Escape: 'Esc'
    },

    // 动作别名（额外可触发键，不受 rebind 影响）
    aliases: {
        left: ['ArrowLeft'],
        right: ['ArrowRight']
    },

    // 正在等待重新绑定的动作
    waitingRebind: null,

    init() {
        window.addEventListener('keydown', (e) => {
            // 如果正在等待重新绑定
            if (this.waitingRebind) {
                e.preventDefault();
                const action = this.waitingRebind;
                // 解绑旧键
                const oldKey = this.bindings[action];
                // 设置新键
                this.bindings[action] = e.code;
                this.waitingRebind = null;
                // 通知设置面板更新
                if (typeof onRebindComplete === 'function') {
                    onRebindComplete(action, e.code);
                }
                return;
            }

            if (!this.enabled) return;
            if (!this.keys[e.code]) {
                this.justPressed[e.code] = true;
            }
            this.keys[e.code] = true;

            // 阻止浏览器默认行为（方向键、空格等）
            if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    },

    // 按逻辑动作查询
    isActionDown(action) {
        if (!this.enabled) return false;
        const code = this.bindings[action];
        if (this.keys[code]) return true;
        // 检查别名
        const aliases = this.aliases[action];
        if (aliases) {
            for (const alias of aliases) {
                if (this.keys[alias]) return true;
            }
        }
        return false;
    },

    wasActionPressed(action) {
        if (!this.enabled) return false;
        const code = this.bindings[action];
        if (this.justPressed[code]) {
            this.justPressed[code] = false;
            return true;
        }
        // 检查别名
        const aliases = this.aliases[action];
        if (aliases) {
            for (const alias of aliases) {
                if (this.justPressed[alias]) {
                    this.justPressed[alias] = false;
                    return true;
                }
            }
        }
        return false;
    },

    // 原始键码查询
    isDown(code) {
        return this.enabled && !!this.keys[code];
    },

    wasPressed(code) {
        if (this.enabled && this.justPressed[code]) {
            this.justPressed[code] = false;
            return true;
        }
        return false;
    },

    getBindingLabel(action) {
        const code = this.bindings[action];
        return this.keyLabels[code] || code;
    },

    clearJustPressed() {
        this.justPressed = {};
    },

    reset() {
        this.keys = {};
        this.justPressed = {};
        this.enabled = true;
    }
};
