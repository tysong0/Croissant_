/*:
 * @target MZ
 * @plugindesc 《試管裡的褐色》的像素立繪、對話視窗與實驗筆記。
 * @help
 * 本片從起始地圖自動開始。點擊或按確認鍵即可逐段閱讀。
 * 有 <MaillardPixel> 備註的地圖使用本片的對話視窗與固定鏡頭。
 * 梅納和助手的立繪依「顯示文字」裡的說話者自動切換。
 *
 * 在結尾使用「打開實驗筆記」和「寫下一行法文」。每一行後接一段「顯示文字」作為譯文。
 * @requiredAssets img/pictures/MaillardBustAttached
 * @requiredAssets img/pictures/AssistantBustAttached
 * @requiredAssets img/characters/$MaillardStand
 * @requiredAssets img/characters/$AssistantStand
 *
 * @command notebook
 * @text 打開實驗筆記
 *
 * @command noteLine
 * @text 寫下一行法文
 * @arg french
 * @text 法文原句
 * @type string
 *
 * @command finishNotebook
 * @text 完成筆記
 */

(() => {
    "use strict";

    const isFilmMap = () => Boolean($dataMap?.meta?.MaillardPixel);
    const paper = "#fff0cf";
    const brass = "#e5bd7e";
    const renderScale = 2;
    const portraits = { maillard: "MaillardBustAttached", assistant: "AssistantBustAttached" };
    const standingCast = new Map([
        ["$MaillardStride", "$MaillardStand"],
        ["$AssistantStride", "$AssistantStand"]
    ]);

    const animationWait = Game_CharacterBase.prototype.animationWait;
    Game_CharacterBase.prototype.animationWait = function() {
        const normal = animationWait.call(this);
        if (standingCast.has(this.characterName()) && this.isMoving() && this.hasWalkAnime()) {
            return Math.min(normal, 12);
        }
        return normal;
    };

    const updateCharacterFrame = Sprite_Character.prototype.updateCharacterFrame;
    Sprite_Character.prototype.updateCharacterFrame = function() {
        const standing = standingCast.get(this._characterName);
        if (standing && isFilmMap()) {
            const name = this._character.isMoving() ? this._characterName : standing;
            const bitmap = ImageManager.loadCharacter(name);
            if (bitmap.isReady() && this.bitmap !== bitmap) this.bitmap = bitmap;
        }
        updateCharacterFrame.call(this);
    };

    const setupPixi = Graphics._setupPixi;
    Graphics._setupPixi = function() {
        setupPixi.call(this);
        PIXI.settings.RESOLUTION = renderScale;
    };

    // 保留 48 像素的地圖格與滑鼠座標，以雙倍密度繪製畫布。
    Graphics._updateCanvas = function() {
        const width = this._width * renderScale;
        const height = this._height * renderScale;
        if (this._canvas.width !== width) this._canvas.width = width;
        if (this._canvas.height !== height) this._canvas.height = height;
        this._canvas.style.zIndex = 1;
        this._centerElement(this._canvas);
        this._canvas.style.width = `${this._width * this._realScale}px`;
        this._canvas.style.height = `${this._height * this._realScale}px`;
    };

    const createParallax = Spriteset_Map.prototype.createParallax;
    Spriteset_Map.prototype.createParallax = function() {
        createParallax.call(this);
        if (isFilmMap()) {
            const stock = new PIXI.filters.ColorMatrixFilter();
            stock.contrast(-0.12);
            this._parallax.filters = [stock];
        }
    };

    class DocumentaryFilm extends Sprite {
        constructor() {
            super();
            this.age = 0;
            this.grains = Array.from({ length: 5 }, () => this.makeGrain());
            this.grain = new Sprite(this.grains[0]);
            this.grain.scale.set(Graphics.width / this.grain.bitmap.width, Graphics.height / this.grain.bitmap.height);
            this.exposure = new ScreenSprite();
            this.exposure.setColor(232, 195, 132);
            this.particles = new PIXI.Graphics();
            this.dust = Array.from({ length: 16 }, () => this.newDust(true));
            this.scratch = null;
            this.addChild(this.grain, this.exposure, this.particles);
        }

        makeGrain() {
            const bitmap = new Bitmap(576, 336);
            bitmap.smooth = false;
            const pixels = bitmap.context.createImageData(bitmap.width, bitmap.height);
            for (let i = 0; i < pixels.data.length; i += 4) {
                const noise = Math.random() - 0.5;
                const color = noise > 0 ? 250 : 29;
                pixels.data[i] = color;
                pixels.data[i + 1] = color * 0.94;
                pixels.data[i + 2] = color * 0.83;
                pixels.data[i + 3] = Math.abs(noise) * 67;
            }
            bitmap.context.putImageData(pixels, 0, 0);
            bitmap.baseTexture.update();
            return bitmap;
        }

        newDust(initial = false) {
            const lifetime = 32 + Math.random() * 88;
            return {
                x: Math.random() * Graphics.width,
                y: Math.random() * Graphics.height,
                dx: -0.3 - Math.random() * 0.62,
                dy: -0.25 + Math.random() * 0.58,
                radius: 0.6 + Math.random() * 2.1,
                color: Math.random() < 0.33 ? 0x372826 : 0xf3dbae,
                lifetime,
                age: initial ? Math.random() * lifetime : 0
            };
        }

        update() {
            super.update();
            this.age++;
            if (this.age % 4 === 0) {
                this.grain.bitmap = this.grains[Math.floor(this.age / 4) % this.grains.length];
            }
            this.exposure.opacity = 8 + Math.round(4 * Math.sin(this.age * 0.23) + 2 * Math.sin(this.age * 0.71));
            const layer = this.particles;
            layer.clear();
            this.dust.forEach((particle, index) => {
                particle.x += particle.dx;
                particle.y += particle.dy;
                if (++particle.age >= particle.lifetime || particle.x < -6) {
                    this.dust[index] = this.newDust();
                    return;
                }
                const alpha = Math.sin(Math.PI * particle.age / particle.lifetime) * 0.52;
                layer.beginFill(particle.color, alpha);
                layer.drawEllipse(particle.x, particle.y, particle.radius, particle.radius * 0.73);
                layer.endFill();
            });
            if (!this.scratch && this.age % 5 === 0 && Math.random() < 0.095) {
                this.scratch = {
                    x: 42 + Math.random() * (Graphics.width - 84),
                    y: Math.random() * Graphics.height * 0.52,
                    height: Graphics.height * (0.19 + Math.random() * 0.46),
                    life: 3 + Math.floor(Math.random() * 8)
                };
            }
            if (this.scratch) {
                const scratch = this.scratch;
                layer.lineStyle(1, 0xe4c8a0, 0.31);
                layer.moveTo(scratch.x, scratch.y);
                layer.lineTo(scratch.x + ((this.age % 3) - 1), scratch.y + scratch.height);
                if (--scratch.life === 0) this.scratch = null;
            }
        }

        destroy() {
            super.destroy();
            for (const bitmap of this.grains) bitmap.destroy();
        }
    }

    const specimenStages = {
        MaillardTilesFirstPour: "pourLeft",
        MaillardTilesSecondPour: "pourRight",
        MaillardTilesWarm: "heat",
        MaillardTilesBrown: "cool"
    };

    class SpecimenMotion extends PIXI.Graphics {
        constructor() {
            super();
            this.scale.set(2);
            this.stage = "";
            this.age = 0;
            this.frame = -1;
            this.startedAt = 0;
            this.brownSeen = false;
            this.firstCooling = false;
        }

        advance(stage) {
            const now = performance.now();
            if (this.stage !== stage) {
                this.stage = stage;
                this.frame = -1;
                this.startedAt = now;
                this.clear();
                this.firstCooling = stage === "cool" && !this.brownSeen;
                if (stage === "cool") this.brownSeen = true;
            }
            if (!stage) return;
            const frame = Math.floor((now - this.startedAt) * 12 / 1000);
            if (frame === this.frame) return;
            this.frame = frame;
            // The poses are still measured in 60 Hz units, sampled at 12 fps.
            this.age = frame * 5 + 1;
            this.clear();
            if (stage === "pourLeft" || stage === "pourRight") {
                this.pour(stage === "pourLeft" ? 1 : -1);
            } else if (stage === "heat") {
                this.flame();
                this.bubbles(1, 0xf8daa0);
                this.vapour(0.46);
            } else if (this.firstCooling) {
                const warmth = Math.max(0, 1 - this.age / 118);
                this.warmTint(warmth);
                this.bubbles(warmth * 0.65, 0xd99d69);
                this.vapour(warmth * 0.44);
            }
        }

        pixel(x, y, width, height, shade, opacity = 1) {
            this.beginFill(shade, opacity);
            this.drawRect(Math.round(x), Math.round(y), width, height);
            this.endFill();
        }

        pour(direction) {
            const start = direction === 1 ? 67 : 89;
            // The fixed droplet column in the picture is replaced by moving droplets.
            this.pixel(direction === 1 ? 65 : 78, 46, 14, 24, 0x373333);
            for (let i = 0; i < 4; i++) {
                const fall = ((this.age + 6 * i) % 24) / 24;
                const x = start + direction * fall * 9;
                this.pixel(x, 47 + fall * fall * 22, 2, fall > 0.55 ? 3 : 2, 0xd9d8b4, 0.89);
                this.pixel(x, 47 + fall * fall * 22, 1, 1, 0xffedc6, 0.84);
            }
            const ripple = this.age % 21 / 21;
            this.lineStyle(0.7, 0xdbdfb7, (1 - ripple) * 0.67);
            this.drawEllipse(77, 74, 3 + ripple * 11, 0.7 + ripple);
            this.lineStyle(0);
        }

        flame() {
            const sway = Math.round(Math.sin(this.age * 0.48) * 2);
            const tip = 78 - Math.round((1 + Math.sin(this.age * 0.39)) * 2);
            this.beginFill(0xc57c4a, 0.93);
            this.drawPolygon([74, 83, 76, 80, 77 + sway, tip, 79, 78, 82 - sway, tip - 1, 85, 83]);
            this.endFill();
            this.beginFill(0xf0b969, 0.94);
            this.drawPolygon([77, 83, 78, 81, 80 + sway, tip + 3, 83, 83]);
            this.endFill();
            this.pixel(79, 82, 3, 1, 0xffdf8c, 0.84);
        }

        warmTint(warmth) {
            if (warmth <= 0) return;
            this.beginFill(0xdca45d, Math.max(0, warmth - 0.62) * 1.9);
            this.drawPolygon([75, 54, 83, 54, 83, 65, 81, 69, 78, 70, 75, 66]);
            this.endFill();
        }

        bubbles(strength, shade) {
            if (strength <= 0) return;
            for (let i = 0; i < 4; i++) {
                const rise = ((this.age + i * 11) % 42) / 42;
                const x = 76 + i * 1.7 + Math.sin(rise * 5 + i) * 0.65;
                const y = 67 - rise * 12;
                const alpha = strength * Math.sin(Math.PI * rise) * 0.85;
                this.lineStyle(0.67, shade, alpha);
                this.drawCircle(x, y, 0.65 + rise * 0.7);
                this.lineStyle(0);
                this.pixel(x - 0.5, y - 0.5, 1, 1, 0xffe2ab, alpha * 0.7);
            }
        }

        vapour(strength) {
            if (strength <= 0) return;
            for (let i = 0; i < 4; i++) {
                const rise = ((this.age + 16 * i) % 62) / 62;
                const x = 79 + Math.sin(rise * 6 + i * 1.2) * (1 + rise * 4);
                const y = 27 - rise * 18;
                const alpha = strength * Math.sin(Math.PI * rise);
                this.pixel(x, y, 2, 1, 0xded5b6, alpha);
                this.pixel(x + 1, y - 1, 2, 1, 0xded5b6, alpha * 0.57);
            }
        }
    }

    const updatePicture = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function() {
        updatePicture.call(this);
        const stage = isFilmMap() && this.visible && specimenStages[this._pictureName];
        if (stage && !this._specimenMotion) {
            this._specimenMotion = new SpecimenMotion();
            this.addChild(this._specimenMotion);
        }
        if (this._specimenMotion) {
            const ready = Boolean(stage && this.bitmap?.isReady());
            this._specimenMotion.visible = ready;
            if (ready) {
                this._specimenMotion.position.set(-this.anchor.x * this.bitmap.width, -this.anchor.y * this.bitmap.height);
            }
            this._specimenMotion.advance(ready ? stage : "");
        }
    };

    function caption(bitmap, text, x, y, width, height, size, shade, align = "left") {
        bitmap.fontFace = MaillardUI.font();
        bitmap.fontSize = size;
        bitmap.textColor = shade;
        bitmap.outlineWidth = 0;
        bitmap.drawText(text, x, y, width, height, align);
    }

    function titlePlaque() {
        const artwork = new Bitmap(404, 133);
        artwork.fillRect(0, 0, 404, 133, "#302421");
        artwork.fillRect(3, 3, 398, 127, "#ab8152");
        artwork.fillRect(5, 5, 394, 123, "#42312a");
        caption(artwork, MaillardUI.tr("place"), 25, 15, 354, 27, 20, brass, "center");
        caption(artwork, MaillardUI.tr("title"), 25, 48, 354, 60, 36, paper, "center");
        return new Sprite(artwork);
    }

    const handwriting = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

    class ExperimentNotebook extends Sprite {
        constructor(state) {
            super(new Bitmap(744, 430));
            this.state = state;
            this.lines = state.lines;
            this.finished = state.finished;
            this.x = (Graphics.width - this.bitmap.width) / 2;
            this.y = 71;
            this.redraw();
        }

        addLine(text) {
            this.lines.push(text);
            this.redraw();
        }

        finish() {
            this.finished = true;
            this.state.finished = true;
            this.redraw();
        }

        write(text, x, y, height, size, ink, align = "left") {
            const page = this.bitmap;
            page.fontFace = handwriting;
            page.fontSize = size;
            page.textColor = ink;
            page.outlineWidth = 0;
            page.drawText(text, x, y, page.width - x - 38, height, align);
        }

        redraw() {
            const p = this.bitmap;
            p.clear();
            p.fillRect(9, 12, 728, 414, "rgba(22, 17, 19, .47)");
            p.fillRect(0, 0, 736, 413, "rgba(74, 43, 35, .92)");
            p.fillRect(7, 7, 724, 400, "#9c724e");
            p.fillRect(11, 9, 716, 390, "#593e34");
            p.clearRect(13, 9, 713, 383);
            p.fillRect(13, 9, 713, 383, "rgba(250, 225, 171, .88)");
            p.fillRect(13, 9, 26, 383, "rgba(123, 80, 60, .23)");
            p.fillRect(30, 9, 3, 383, "rgba(98, 68, 50, .22)");
            p.fillRect(68, 105, 1, 266, "rgba(145, 77, 66, .44)");
            p.fillRect(70, 105, 1, 266, "rgba(145, 77, 66, .25)");
            for (let y = 116; y <= 368; y += 42) {
                p.fillRect(47, y, 646, 1, "rgba(91, 111, 108, .40)");
            }
            for (const y of [56, 136, 216, 296, 368]) {
                p.fillRect(22, y, 11, 7, "#936d51");
                p.fillRect(9, y + 1, 19, 4, "#553b30");
                p.fillRect(10, y + 1, 14, 1, "#ba926c");
            }
            p.fillRect(715, 378, 11, 14, "rgba(102, 72, 55, .45)");
            p.fillRect(712, 379, 10, 3, "rgba(255, 241, 206, .81)");
            this.write("Carnet de laboratoire", 84, 31, 43, 33, "#422c24");
            this.write("Paris, 1912", 86, 76, 29, 20, "#654733");
            this.lines.forEach((line, index) => {
                const y = 124 + index * 42;
                const active = !this.finished && index === this.lines.length - 1;
                if (active) p.fillRect(76, y + 1, 623, 31, "rgba(255, 242, 194, .46)");
                this.write(line, 85, y, 33, 22, active ? "#38231c" : "#534031");
            });
            if (this.finished) this.write("L.-C. Maillard", 465, 364, 26, 21, "#5e412a", "right");
        }
    }

    class DialogueArtwork extends Sprite {
        constructor() {
            super();
            this.age = 0;
            this.plaque = titlePlaque();
            this.plaque.x = 48;
            this.plaque.y = 38;
            this.plaque.opacity = 0;
            this.standee = new Sprite();
            this.standee.y = Graphics.height - 408;
            this.standee.opacity = 0;
            this.addChild(this.plaque, this.standee);
            if ($gameSystem._maillardNotebook) this.showNotebook($gameSystem._maillardNotebook);
        }

        setSpeaker(speaker) {
            this.speaker = speaker;
            const isAssistant = speaker === MaillardUI.tr("assistant");
            const bitmap = ImageManager.loadPicture(isAssistant ? portraits.assistant : portraits.maillard);
            bitmap.smooth = false;
            this.standee.bitmap = bitmap;
            this.standee.scale.set(0.84);
            this.standee.setColorTone([12, 0, -22, 10]);
            this.standee.x = isAssistant ? Graphics.width - 254 : 32;
        }

        update() {
            super.update();
            this.age++;
            this.plaque.opacity = Math.min(255, Math.max(0, Math.min(this.age, 155 - this.age) * 14));
            const messageWindow = this.parent._messageWindow;
            const showPortrait = this.speaker && messageWindow && !messageWindow.isClosed() && !this.notebook;
            this.standee.opacity += showPortrait ? 30 : -36;
        }

        showNotebook(state) {
            const shade = new Bitmap(Graphics.width, Graphics.height);
            shade.fillAll("rgba(27, 20, 24, .36)");
            this.standee.opacity = 0;
            this.notebook = new ExperimentNotebook(state);
            this.addChild(new Sprite(shade), this.notebook);
        }
    }

    class Window_PixelDialogue extends Window_Message {
        update() {
            if (TouchInput.isTriggered()) {
                const menuButton = SceneManager._scene._menuButton;
                const overMenu = menuButton?.visible && menuButton.isBeingTouched();
                this._dialoguePressed = this.pause && !overMenu && Graphics.isInsideCanvas(TouchInput.x, TouchInput.y);
            }
            super.update();
            if (TouchInput.isReleased()) this._dialoguePressed = false;
        }

        updatePlacement() {
            this._positionType = $gameMessage.positionType();
        }

        updateSpeakerName() {
            // 窗框內會自行印出說話者。
        }

        newLineX() {
            return 27;
        }

        resetFontSettings() {
            super.resetFontSettings();
            this.contents.fontFace = MaillardUI.font();
            this.contents.fontSize = 27;
            this.contents.textColor = paper;
            this.contents.outlineWidth = 0;
        }

        startMessage() {
            SceneManager._scene._dialogueArtwork?.setSpeaker($gameMessage.speakerName());
            super.startMessage();
        }

        newPage(textState) {
            super.newPage(textState);
            const b = this.contents;
            b.fillAll("#b88953");
            b.fillRect(2, 2, b.width - 4, b.height - 4, "#372925");
            b.fillRect(6, 6, b.width - 12, b.height - 12, "#2b221f");
            b.fillRect(27, 39, b.width - 54, 1, "#775839");
            caption(b, $gameMessage.speakerName(), 27, 7, b.width - 54, 28, 21, brass);
            this.resetFontSettings();
            textState.y = 45;
        }

        updateShowFast() {
            this._showFast = true;
        }

        isTriggered() {
            return Input.isTriggered("ok") ||
                (this._dialoguePressed && TouchInput.isClicked() && Graphics.isInsideCanvas(TouchInput.x, TouchInput.y));
        }
    }

    const createSpriteset = Scene_Map.prototype.createSpriteset;
    Scene_Map.prototype.createSpriteset = function() {
        createSpriteset.call(this);
        if (isFilmMap()) {
            ImageManager.loadPicture(portraits.maillard);
            ImageManager.loadPicture(portraits.assistant);
            for (const passive of standingCast.values()) ImageManager.loadCharacter(passive);
            this._documentaryFilm = new DocumentaryFilm();
            this._dialogueArtwork = new DialogueArtwork();
            if (!this._transfer) this._dialogueArtwork.age = 156;
            this.addChild(this._documentaryFilm, this._dialogueArtwork);
        }
    };

    Scene_Map.prototype.createMessageWindow = function() {
        if (!isFilmMap()) {
            Scene_Message.prototype.createMessageWindow.call(this);
            return;
        }
        const rect = new Rectangle(33, Graphics.boxHeight - 154, Graphics.boxWidth - 66, 157);
        this._messageWindow = new Window_PixelDialogue(rect);
        this.addWindow(this._messageWindow);
    };

    for (const method of ["processMapTouch", "updateCallDebug"]) {
        const original = Scene_Map.prototype[method];
        Scene_Map.prototype[method] = function() {
            if (!isFilmMap()) original.call(this);
        };
    }

    for (const method of ["isFastForward", "isPlayerActive"]) {
        const original = Scene_Map.prototype[method];
        Scene_Map.prototype[method] = function() {
            return !isFilmMap() && original.call(this);
        };
    }

    PluginManager.registerCommand("MaillardPixel", "notebook", () => {
        const state = { lines: [], finished: false };
        $gameSystem._maillardNotebook = state;
        SceneManager._scene._dialogueArtwork?.showNotebook(state);
    });
    PluginManager.registerCommand("MaillardPixel", "noteLine", ({ french }) => {
        SceneManager._scene._dialogueArtwork?.notebook?.addLine(french);
    });
    PluginManager.registerCommand("MaillardPixel", "finishNotebook", () => {
        SceneManager._scene._dialogueArtwork?.notebook?.finish();
    });
})();
