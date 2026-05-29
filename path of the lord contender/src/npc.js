// NPC 模块
class NPC {
    constructor(x, y, name, dialogs) {
        this.x = x;
        this.y = y;
        this.width = 34;
        this.height = 96;
        this.name = name;
        this.dialogs = dialogs;       // 对话页数组
        this.currentPage = 0;
    }

    getHitbox() {
        return { x: this.x, y: this.y, width: this.width, height: this.height };
    }

    resetDialog() {
        this.currentPage = 0;
    }

    getCurrentPage() {
        if (this.currentPage < this.dialogs.length) {
            return this.dialogs[this.currentPage];
        }
        return null;
    }

    advanceDialog() {
        this.currentPage++;
        if (this.currentPage >= this.dialogs.length) {
            this.currentPage = 0;
            return false;
        }
        return true;
    }
}
