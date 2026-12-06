/*:
 * @target MZ
 * @plugindesc 原生標題、選單、語言選項及劇情存讀檔。
 * @help
 * 遊戲中按 Esc、滑鼠右鍵或右上方的選單按鈕。
 * 語言及音量儲存在遊戲設定，劇情位置則使用 MZ 的存檔欄位。
 */

(() => {
    "use strict";

    const languages = ["zh-Hant", "zh-Hans", "en", "ja"];
    const names = ["繁體中文", "简体中文", "English", "日本語"];
    const fonts = [
        '"Microsoft JhengHei", "Noto Sans TC", sans-serif',
        '"Microsoft YaHei", "Noto Sans SC", sans-serif',
        '"Segoe UI", Arial, sans-serif',
        '"Yu Gothic", Meiryo, "Noto Sans JP", sans-serif'
    ];
    const labels = {
        title: ["試管裡的褐色", "试管里的褐色", "The Brown in the Test Tube", "試験管の褐色"],
        place: ["巴黎　／　一九一二年", "巴黎　／　一九一二年", "Paris / 1912", "パリ　／　1912年"],
        newGame: ["開始遊戲", "开始游戏", "New Game", "はじめから"],
        continue: ["繼續遊戲", "继续游戏", "Continue", "つづきから"],
        resume: ["返回遊戲", "返回游戏", "Resume", "ゲームに戻る"],
        options: ["選項", "选项", "Options", "オプション"],
        language: ["語言", "语言", "Language", "言語"],
        save: ["存檔", "存档", "Save", "セーブ"],
        load: ["讀檔", "读档", "Load", "ロード"],
        end: ["離開遊戲", "离开游戏", "Exit Game", "ゲーム終了"],
        quit: ["退出程式", "退出程序", "Quit to Desktop", "ゲームを終了する"],
        toTitle: ["回到標題", "回到标题", "Return to Title", "タイトルに戻る"],
        cancel: ["取消", "取消", "Cancel", "キャンセル"],
        back: ["返回", "返回", "Back", "戻る"],
        bgmVolume: ["背景音樂", "背景音乐", "Music Volume", "BGM 音量"],
        bgsVolume: ["環境音", "环境音", "Ambience Volume", "環境音の音量"],
        meVolume: ["音樂短句", "音乐短句", "Music Stinger Volume", "ME 音量"],
        seVolume: ["音效", "音效", "Sound Effects Volume", "効果音の音量"],
        saveMessage: ["選擇要儲存的位置。", "选择要保存的位置。", "Choose a slot to save your progress.", "セーブするファイルを選んでください。"],
        loadMessage: ["選擇要讀取的存檔。", "选择要读取的存档。", "Choose a save file to load.", "ロードするファイルを選んでください。"],
        file: ["存檔", "存档", "File", "ファイル"],
        autosave: ["自動存檔", "自动存档", "Autosave", "オートセーブ"],
        maillard: ["梅納", "梅纳", "Maillard", "メイラード"],
        assistant: ["助手", "助手", "Assistant", "助手"],
        notebook: ["筆記譯文", "笔记译文", "Notebook Translation", "実験ノートの訳"],
        menuHint: ["Esc ／ 選單", "Esc ／ 菜单", "Esc / Menu", "Esc / メニュー"]
    };

    const sourcePages = new Map([
        ["生物體能把胺基酸接成蛋白質。\n如果在試管裡，我也能讓它們接起來呢？", [
            "生物体能把氨基酸连成蛋白质。\n如果在试管里，我也能让它们连起来呢？",
            "Living things join amino acids to make proteins.\nCould I get them to join in a test tube?",
            "生き物はアミノ酸をつないで、タンパク質を作る。\n試験管の中でも、同じようにつなげられないだろうか？"
        ]],
        ["先把甘胺酸和葡萄糖混在一起。\n看看糖遇上胺基酸，究竟會發生什麼。", [
            "先把甘氨酸和葡萄糖混在一起。\n看看糖遇上氨基酸，究竟会发生什么。",
            "I'll start by mixing glycine with glucose.\nLet's see what happens when the sugar meets the amino acid.",
            "まずはグリシンとブドウ糖を混ぜてみよう。\n糖とアミノ酸が出会うと、いったい何が起こるのか。"
        ]],
        ["混合液還是透明的。\n接下來，用水浴加熱。", [
            "混合液还是透明的。\n接下来，用水浴加热。",
            "The mixture is still clear.\nNext, I'll heat it in a water bath.",
            "混ぜても液は透明なままだ。\n次は湯煎で温めてみよう。"
        ]],
        ["咦？剛才還是透明的。\n我一轉身，這一管怎麼就變黃了？", [
            "咦？刚才还是透明的。\n我一转身，这一管怎么就变黄了？",
            "What's this? It was clear a moment ago.\nI turned away, and now the liquid has gone yellow!",
            "おや？　さっきまで透明だったはずだ。\n少し目を離した間に、この液が黄色くなっている。"
        ]],
        ["等等，顏色還在變！\n已經變成深褐色了……先停火，讓它冷下來。", [
            "等等，颜色还在变！\n已经变成深褐色了……先关火，让它冷下来。",
            "Wait, the color is still changing!\nIt's dark brown now. I'll take it off the heat to cool.",
            "待て、まだ色が変わっている！\nもう濃い褐色だ……火を止めて、冷まそう。"
        ]],
        ["先生，這是剛才那一管？\n我還以為您換了試樣！", [
            "先生，这是刚才那一管？\n我还以为您换了样品！",
            "Sir, is that really the same tube?\nI thought you'd switched samples!",
            "先生、それはさっきと同じ試験管ですか？\n別の試料に替えたのかと思いました！"
        ]],
        ["還是那一管。我原本在找蛋白質形成的線索，\n沒想到先看見了變色。", [
            "还是那一管。我原本在找蛋白质形成的线索，\n没想到先看见了变色。",
            "The very same. I was looking for clues to protein formation.\nI hadn't expected to see a change in color first.",
            "同じ試験管だ。タンパク質ができる手がかりを\n探していたら、まさか先に色が変わるとは。"
        ]],
        ["明明兩種溶液都清澈……\n一起加熱，竟然就變成這樣！", [
            "明明两种溶液都清澈……\n一起加热，竟然就变成这样！",
            "Both solutions were clear to begin with…\nAnd heating them together did this?",
            "どちらの溶液も透明だったのに……\n一緒に温めるだけで、こんな色になるなんて！"
        ]],
        ["單憑顏色，還看不出有沒有形成蛋白質。\n這些褐色產物，我先記作「類黑精」。", [
            "单凭颜色，还看不出有没有形成蛋白质。\n这些褐色产物，我先记作“类黑精”。",
            "The color alone can't tell us if proteins formed.\nFor now, I'll call these brown products melanoidins.",
            "色だけでは、タンパク質ができたかは分からない。\nこの褐色の生成物は「メラノイジン」と記しておこう。"
        ]],
        ["那我去拿乾淨的試管。\n要是換一種糖，也會出現同樣的褐色嗎？", [
            "那我去拿干净的试管。\n要是换一种糖，也会出现同样的褐色吗？",
            "I'll fetch some clean test tubes.\nWould a different sugar give us the same brown color?",
            "それでは、きれいな試験管を持ってきます。\n別の糖でも、同じように褐色になるのでしょうか？"
        ]],
        ["這正是下一個要查的問題。\n先把這管留下來，我得趁現在把經過寫清楚。", [
            "这正是下一个要查的问题。\n先把这管留下来，我得趁现在把经过写清楚。",
            "That's what we should find out next.\nKeep this tube. I'll write down what happened now.",
            "次に確かめるべきは、まさにそこだ。\nこの試験管は取っておこう。今のうちに経過を記録する。"
        ]],
        ["甘胺酸與葡萄糖，兩種溶液皆清澈。", [
            "甘氨酸与葡萄糖，两种溶液都清澈。", "Glycine and glucose: two clear solutions.", "グリシンとブドウ糖。どちらの溶液も透明。"
        ]],
        ["將兩種溶液混合，再以水浴加熱。", [
            "将两种溶液混合，再用水浴加热。", "I mixed the two solutions, then heated them in a water bath.", "二つの溶液を混ぜ、湯煎で加熱した。"
        ]],
        ["液體先變黃，接著轉成深褐色。", [
            "液体先变黄，接着转成深褐色。", "The liquid turned yellow, then dark brown.", "液はまず黄色くなり、次いで濃い褐色に変わった。"
        ]],
        ["光憑這個顏色，還無法證明蛋白質已形成。", [
            "光凭这个颜色，还无法证明蛋白质已形成。", "This color does not establish that proteins formed.", "この色だけではタンパク質が生成した証拠にならない。"
        ]],
        ["我把這些褐色產物稱為「類黑精」。", [
            "我把这些褐色产物称为“类黑精”。", "I call these brown products melanoidins.", "この褐色の生成物を「メラノイジン」と呼ぶ。"
        ]],
        ["改用其他的糖，再試一次。", [
            "改用其他的糖，再试一次。", "Repeat the experiment with other sugars.", "別の糖を用いて、実験を繰り返す。"
        ]]
    ]);

    const isFilmMap = () => Boolean($dataMap?.meta?.MaillardPixel);
    const usesStoryMenu = () => isFilmMap() || Boolean($dataMap?.meta?.ModernPrologue);
    const languageIndex = () => Math.max(0, languages.indexOf(ConfigManager.maillardLanguage));
    const tr = key => labels[key][languageIndex()];
    const font = () => fonts[languageIndex()];
    window.MaillardUI = Object.freeze({ tr, font });

    function applyLanguage() {
        document.documentElement.lang = languages[languageIndex()];
        document.title = tr("title");
    }

    ConfigManager.maillardLanguage = languages[0];
    const makeConfig = ConfigManager.makeData;
    ConfigManager.makeData = function() {
        return { ...makeConfig.call(this), maillardLanguage: this.maillardLanguage };
    };
    const applyConfig = ConfigManager.applyData;
    ConfigManager.applyData = function(config) {
        applyConfig.call(this, config);
        this.maillardLanguage = languages.includes(config.maillardLanguage) ? config.maillardLanguage : languages[0];
        applyLanguage();
    };
    Scene_Boot.prototype.updateDocumentTitle = applyLanguage;

    const mainFont = Game_System.prototype.mainFontFace;
    Game_System.prototype.mainFontFace = function() {
        return `${font()}, ${mainFont.call(this)}`;
    };
    const messageTerm = TextManager.message;
    TextManager.message = function(id) {
        return labels[id] ? tr(id) : messageTerm.call(this, id);
    };

    const allText = Game_Message.prototype.allText;
    Game_Message.prototype.allText = function() {
        const original = allText.call(this);
        const index = languageIndex();
        return index > 0 && isFilmMap() ? sourcePages.get(original)?.[index - 1] || original : original;
    };
    const speakerName = Game_Message.prototype.speakerName;
    Game_Message.prototype.speakerName = function() {
        const original = speakerName.call(this);
        const key = { "梅納": "maillard", "助手": "assistant", "筆記譯文": "notebook" }[original];
        return key && isFilmMap() ? tr(key) : original;
    };

    const makeSave = DataManager.makeSaveContents;
    DataManager.makeSaveContents = function() {
        const content = makeSave.call(this);
        if (isFilmMap() && $gameMessage.hasText()) {
            content.maillardDialogue = {
                source: allText.call($gameMessage),
                speaker: speakerName.call($gameMessage),
                background: $gameMessage.background(),
                position: $gameMessage.positionType(),
                face: $gameMessage.faceName(),
                index: $gameMessage.faceIndex()
            };
        }
        return content;
    };
    const extractSave = DataManager.extractSaveContents;
    DataManager.extractSaveContents = function(content) {
        extractSave.call(this, content);
        const page = content.maillardDialogue;
        if (page) {
            $gameMessage.setSpeakerName(page.speaker);
            $gameMessage.setBackground(page.background);
            $gameMessage.setPositionType(page.position);
            $gameMessage.setFaceImage(page.face, page.index);
            for (const line of page.source.split("\n")) $gameMessage.add(line);
        }
    };

    Window_TitleCommand.prototype.makeCommandList = function() {
        this.addCommand(tr("newGame"), "newGame");
        this.addCommand(tr("continue"), "continue", this.isContinueEnabled());
        this.addCommand(tr("options"), "options");
        this.addCommand(tr("end"), "exitMenu");
    };
    const titleRect = Scene_Title.prototype.commandWindowRect;
    Scene_Title.prototype.commandWindowRect = function() {
        const rect = titleRect.call(this);
        rect.width = 380;
        rect.height = this.calcWindowHeight(4, true);
        rect.x = (Graphics.boxWidth - rect.width) / 2;
        rect.y = Graphics.boxHeight - rect.height - 76;
        return rect;
    };
    const titleCommands = Scene_Title.prototype.createCommandWindow;
    Scene_Title.prototype.createCommandWindow = function() {
        titleCommands.call(this);
        this._commandWindow.setHandler("exitMenu", () => {
            this._commandWindow.close();
            SceneManager.push(Scene_GameEnd);
        });
    };
    Scene_Title.prototype.drawGameTitle = function() {
        const bitmap = this._gameTitleSprite.bitmap;
        bitmap.fontFace = font();
        bitmap.outlineColor = "#2b1d15";
        bitmap.outlineWidth = 7;
        bitmap.textColor = "#fff0cf";
        bitmap.fontSize = 62;
        bitmap.drawText(tr("title"), 32, 127, Graphics.width - 64, 80, "center");
    };
    const titleBackground = Scene_Title.prototype.createBackground;
    Scene_Title.prototype.createBackground = function() {
        titleBackground.call(this);
        this._backSprite1.bitmap = ImageManager.loadParallax("!MaillardDocumentaryScaled");
        this._backSprite1.tint = 0x8b775f;
    };

    const mapMenuEnabled = Scene_Map.prototype.isMenuEnabled;
    Scene_Map.prototype.isMenuEnabled = function() {
        return isFilmMap() ? $gameSystem.isMenuEnabled() : mapMenuEnabled.call(this);
    };
    const mapUpdate = Scene_Map.prototype.update;
    Scene_Map.prototype.update = function() {
        if (isFilmMap() && this.isActive() && !this.isFading() &&
            this.isMenuEnabled() && this.isMenuCalled() && !SceneManager.isSceneChanging()) {
            this.callMenu();
            return;
        }
        mapUpdate.call(this);
    };
    const callMenu = Scene_Map.prototype.callMenu;
    Scene_Map.prototype.callMenu = function() {
        if (!SceneManager.isSceneChanging()) callMenu.call(this);
    };

    const menuCommands = Window_MenuCommand.prototype.makeCommandList;
    Window_MenuCommand.prototype.makeCommandList = function() {
        if (!usesStoryMenu()) {
            menuCommands.call(this);
            return;
        }
        this.addCommand(tr("resume"), "resume");
        this.addCommand(tr("options"), "options");
        this.addCommand(tr("save"), "save", this.isSaveEnabled());
        this.addCommand(tr("load"), "load", DataManager.isAnySavefileExists());
        this.addCommand(tr("end"), "gameEnd");
    };
    const menuRect = Scene_Menu.prototype.commandWindowRect;
    Scene_Menu.prototype.commandWindowRect = function() {
        if (!usesStoryMenu()) return menuRect.call(this);
        const width = 370;
        const height = this.calcWindowHeight(5, true);
        return new Rectangle((Graphics.boxWidth - width) / 2, (Graphics.boxHeight - height) / 2, width, height);
    };
    const menuCreate = Scene_Menu.prototype.create;
    Scene_Menu.prototype.create = function() {
        menuCreate.call(this);
        if (usesStoryMenu()) {
            this._statusWindow.hide();
            this._goldWindow.hide();
            this._commandWindow.setHandler("resume", this.popScene.bind(this));
            this._commandWindow.setHandler("load", () => SceneManager.push(Scene_Load));
        }
    };

    Window_Options.prototype.addGeneralOptions = function() {
        this.addCommand(tr("language"), "maillardLanguage");
    };
    const optionStatus = Window_Options.prototype.statusText;
    Window_Options.prototype.statusText = function(index) {
        return this.commandSymbol(index) === "maillardLanguage" ? names[languageIndex()] : optionStatus.call(this, index);
    };
    Window_Options.prototype.statusWidth = function() { return 168; };
    Window_Options.prototype.volumeOffset = function() { return 10; };
    Window_Options.prototype.cycleLanguage = function(direction) {
        const next = (languageIndex() + direction + languages.length) % languages.length;
        ConfigManager.maillardLanguage = languages[next];
        applyLanguage();
        this.refresh();
        this.selectSymbol("maillardLanguage");
        this.playCursorSound();
    };
    for (const [method, direction] of [["processOk", 1], ["cursorRight", 1], ["cursorLeft", -1]]) {
        const original = Window_Options.prototype[method];
        Window_Options.prototype[method] = function() {
            if (this.currentSymbol() === "maillardLanguage") this.cycleLanguage(direction);
            else original.call(this);
        };
    }
    Scene_Options.prototype.maxCommands = function() { return 5; };
    Scene_Options.prototype.optionsWindowRect = function() {
        const width = 552;
        const height = this.calcWindowHeight(this.maxCommands(), true);
        return new Rectangle((Graphics.boxWidth - width) / 2, (Graphics.boxHeight - height) / 2, width, height);
    };

    Window_GameEnd.prototype.makeCommandList = function() {
        if (!SceneManager.isPreviousScene(Scene_Title)) this.addCommand(tr("toTitle"), "toTitle");
        this.addCommand(tr("quit"), "quit");
        this.addCommand(tr("cancel"), "cancel");
    };
    Scene_GameEnd.prototype.commandWindowRect = function() {
        const width = 370;
        const height = this.calcWindowHeight(SceneManager.isPreviousScene(Scene_Title) ? 2 : 3, true);
        return new Rectangle((Graphics.boxWidth - width) / 2, (Graphics.boxHeight - height) / 2, width, height);
    };
    const endCommands = Scene_GameEnd.prototype.createCommandWindow;
    Scene_GameEnd.prototype.createCommandWindow = function() {
        endCommands.call(this);
        this._commandWindow.setHandler("quit", () => {
            StorageManager.saveObject("config", ConfigManager.makeData()).then(() => {
                this.fadeOutAll();
                SceneManager.exit();
            }).catch(() => {
                SoundManager.playBuzzer();
                this._commandWindow.activate();
            });
        });
    };
})();
