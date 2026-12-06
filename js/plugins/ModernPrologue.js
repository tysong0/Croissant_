/*:
 * @target MZ
 * @plugindesc 現代序章的街道、店面招牌與悠真的隨身物品。
 */
(() => {
    "use strict";

    const city = () => Boolean($dataMap?.meta?.ModernPrologue);
    // Region 1 is pavement or indoor floor on the illustrated maps.
    const checkPassage = Game_Map.prototype.checkPassage;
    Game_Map.prototype.checkPassage = function(x, y, bit) {
        if (city() && (bit & 15)) return this.regionId(x, y) === 1;
        return checkPassage.call(this, x, y, bit);
    };

    const mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        mapUpdate.call(this);
        if ($dataMap?.meta?.MaillardPixel && $gameSystem._maillardNotebook?.finished &&
            this.isActive() && !$gameMap.isEventRunning() && !$gameTemp.isCommonEventReserved() &&
            !SceneManager.isSceneChanging() && !$gamePlayer.isTransferring()) {
            $gameTemp.reserveCommonEvent(1);
        }
    };

    // Paper recedes into the dark as the distant sound of traffic takes over.
    const spriteUpdate = Spriteset_Map.prototype.update;
    Spriteset_Map.prototype.update = function() {
        spriteUpdate.call(this);
        if (!$dataMap?.meta?.MaillardPixel || !$gameSwitches.value(9)) return;
        const paper = SceneManager._scene?._dialogueArtwork;
        if (paper) {
            paper.alpha = Math.max(0, paper.alpha - 1 / 60);
            paper.y -= 0.45;
        }
    };

    const makeCharacters = Spriteset_Map.prototype.createCharacters;
    Spriteset_Map.prototype.createCharacters = function() {
        makeCharacters.call(this);
        if (!city()) return;
        for (const sprite of this._characterSprites) {
            if (sprite._character === $gamePlayer || sprite._character.characterName() === "SF_People1") {
                sprite.scale.set($dataMap.meta.TileInterior ? 1.35 : 2);
            }
            const meta = sprite._character.event?.()?.meta;
            const label = meta?.sign || meta?.near;
            if (!label) continue;
            const bitmap = new Bitmap(156, 40);
            bitmap.fillRect(0, 0, 156, 35, "#25343d");
            bitmap.fillRect(0, 32, 156, 3, "#e3b977");
            bitmap.fontFace = "Microsoft JhengHei, sans-serif";
            bitmap.fontSize = 20;
            bitmap.textColor = "#fff2d6";
            bitmap.drawText(label, 0, 0, 156, 32, "center");
            bitmap.fillRect(75, 35, 6, 4, "#e3b977");
            const tag = new Sprite(bitmap);
            tag.anchor.set(0.5, 1);
            tag.y = -14;
            sprite.updateVisibility = function() { Sprite.prototype.updateVisibility.call(this); };
            sprite.addChild(tag);
            if (meta.near) {
                tag.update = () => { tag.visible = $gameMap.distance($gamePlayer.x, $gamePlayer.y,
                    sprite._character.x, sprite._character.y) <= 2 && !$gameMap.isEventRunning(); };
                tag.update();
            }
            (this._shopSigns ||= []).push({ tag, event: sprite._character });
        }
    };

    const mapTouch = Scene_Map.prototype.onMapTouch;
    Scene_Map.prototype.onMapTouch = function() {
        for (const { tag, event } of this._spriteset._shopSigns || []) {
            if (tag.visible && tag.getBounds().contains(TouchInput.x, TouchInput.y)) {
                $gameTemp.setDestination(event.x, event.y);
                return;
            }
        }
        mapTouch.call(this);
    };

    const makeSave = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        return { ...makeSave.call(this), cityStoryboard: 1 };
    };
    const extractSave = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(content) {
        extractSave.call(this, content);
        if (content.cityStoryboard) return;
        if ($gameSwitches.value(17)) {
            $gameParty.loseItem($dataItems[31], 2);
            $gameParty.loseItem($dataItems[32], 1);
            if (!$gameParty.hasItem($dataItems[33])) $gameParty.gainItem($dataItems[33], 1);
        }
        if ($gameMap.mapId() === 2) {
            $gamePlayer.requestMapReload();
            $gamePlayer.reserveTransfer(2, 23, 12, 2, 0);
        }
    };

    class Scene_CarryBag extends Scene_MenuBase {
        create() {
            super.create();
            const rect = new Rectangle(190, 200, Graphics.boxWidth - 380, 230);
            const panel = new Window_Help(rect);
            const bag = $dataItems[33];
            panel.setText($gameParty.hasItem(bag)
                ? bag.name + "　× 1\n\n" + bag.description + "\n任務物品，暫時無法使用。"
                : "隨身物品\n\n口袋裡只有手機和鑰匙。");
            this.addWindow(panel);
        }
        update() {
            super.update();
            if (this.isActive() && (Input.isTriggered("cancel") || Input.isTriggered("ok") || TouchInput.isCancelled() || TouchInput.isClicked())) this.popScene();
        }
    }

    const commands = Window_MenuCommand.prototype.makeCommandList;
    Window_MenuCommand.prototype.makeCommandList = function() {
        commands.call(this);
        if (city()) this._list.splice(1, 0, {name: "隨身物品", symbol: "carryBag", enabled: true, ext: null});
    };
    const menuCreate = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function() {
        menuCreate.call(this);
        if (city()) this._commandWindow.setHandler("carryBag", () => SceneManager.push(Scene_CarryBag));
    };
    const menuRect = Scene_Menu.prototype.commandWindowRect;
    Scene_Menu.prototype.commandWindowRect = function() {
        const rect = menuRect.call(this);
        if (city()) {
            rect.height = this.calcWindowHeight(6, true);
            rect.y = (Graphics.boxHeight - rect.height) / 2;
        }
        return rect;
    };
})();
