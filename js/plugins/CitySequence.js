/*:
 * @target MZ
 * @plugindesc 序章的六個城市鏡頭、辦公室手機與麵包店烤爐。
 */
(() => {
    "use strict";
    const stops = [0,480,900,1320,1800,2100,2400];
    const se = (name, volume, pitch = 100, pan = 0) => AudioManager.playSe({name,volume,pitch,pan});
    const sound = (name, volume, pitch = 100) => ({name,volume,pitch,pan:0});
    const bitmapSprite = (w,h,draw) => {
        const b = new Bitmap(w,h);
        b.smooth = false;
        draw(b);
        return new Sprite(b);
    };
    function train() {
        return bitmapSprite(588,49,b => {
            for(let i=0;i<4;i++){
                const x=147*i;
                b.fillRect(x+4,7,140,32,"#293a50");
                b.fillRect(x+8,5,131,3,"#80929d");
                b.fillRect(x+5,26,137,7,"#975446");
                b.fillRect(x+6,34,135,3,"#c7b29d");
                for(let j=0;j<9;j++)b.fillRect(x+10+j*14,13,10,10,j%3?"#e3c599":"#898581");
                b.fillRect(x+24,38,18,5,"#1b2331"); b.fillRect(x+100,38,18,5,"#1b2331");
            }
            b.fillRect(580,19,5,4,"#ffe3af");
        });
    }
    function pedestrian(index, direction, color) {
        const person = new Sprite();
        const body = new Sprite(ImageManager.loadCharacter("SF_People1"));
        body.anchor.set(.5,1);
        const umbrella = bitmapSprite(64,34,b=>{
            b.fillRect(31,13,2,20,"#9c9ca3");
            for(let i=0;i<6;i++)b.fillRect(3+i*4,16-i*3,58-i*8,5,color);
            b.fillRect(31,2,2,15,"#797e8b");
        });
        umbrella.anchor.set(.5,1); umbrella.y=-22;
        person.addChild(body,umbrella);person.scale.set(1.8);
        person.walk = t => {
            const frame=[0,1,2,1][Math.floor(t/13)%4];
            body.setFrame((index%4*3+frame)*48,(Math.floor(index/4)*4+direction)*48,48,48);
            umbrella.y=-22+(frame===1?0:1);
        };
        return person;
    }
    class CityFilm extends Sprite {
        constructor() {
            super();
            this.panels=stops.slice(1).map((_,i)=>ImageManager.loadPicture("CityCut"+(i+1)));
            this.world=new Sprite();
            this.back=new Sprite();this.world.addChild(this.back);
            this.rail=train();
            this.walkers=[pedestrian(2,2,"#424d61"),pedestrian(5,1,"#795956")];
            this.pastry=new Sprite(ImageManager.loadBitmap("icon/croissant/","croissant-128"));
            this.world.addChild(this.rail,...this.walkers,this.pastry);
            this.take=new PIXI.Graphics();this.world.addChild(this.take);
            this.addChild(this.world);
            this.rain=new Weather();
            this.rain.type="rain";
            this.addChild(this.rain);
            this.shade=new ScreenSprite();this.shade.setBlack();this.addChild(this.shade);
            this.date=bitmapSprite(300,100,b=>{
                b.fontFace="Microsoft JhengHei, sans-serif"; b.fontSize=25;b.textColor="#eeefed";
                b.drawText("十二月，星期五",0,0,280,40);b.fontSize=21;b.drawText("18:15",0,41,280,32);
            });
            this.date.move(56,530);this.addChild(this.date);
        }
        update() {
            const frame=$gameSystem._cityFilmFrame || 0;
            if(frame>=2400 || !this.panels.every(b=>b.isReady())) return;
            const shot=stops.findIndex((n,i)=>frame>=n && frame<stops[i+1]);
            const t=frame-stops[shot], len=stops[shot+1]-stops[shot], u=t/len;
            this.rain.power=shot===4?0:1.4;
            this.rain.update();
            this.back.bitmap=this.panels[shot];
            this.back.scale.set(1.08);this.back.x=-Math.round((shot===1?1-u:u)*75);
            this.back.y=-Math.round(u*15);
            this.rail.visible=shot===1;this.rail.move(-620+u*2010,305);
            this.walkers.forEach((p,i)=>{p.visible=shot===2;if(p.visible){p.walk(t);p.move(i?1010-u*880:110+u*940,490+i*44);}});
            this.pastry.visible=shot===4 && u<.82;
            const lift=Math.max(0,(u-.48)/.34);
            this.pastry.move(505+lift*260,448-lift*175);
            this.take.clear();
            if(shot===4 && u>.28 && u<.84){
                const dx=Math.max(0,(.48-u)*900);
                const x=this.pastry.x+76+dx,y=this.pastry.y+60-dx;
                this.take.lineStyle(6,0xb3b4ad).moveTo(x-35,y+4).lineTo(x+72,y-78).lineTo(x+21,y+17);
            }
            this.shade.opacity=255*(1-Math.min(1,t/(shot===0?72:16),(len-t)/(shot===5?70:20)));
            this.date.opacity=shot===0 ? Math.min(255,t*4,(len-t)*4):0;
            if(shot===0 && t===1)se("Noise",13,58,-30);
            if(shot===1 && t===35)se("Machine",37,75,-40);
            if(shot===2 && t%85===10)se("Cursor2",18,123);
            if(shot===2 && t%120===50)se("Run",15,82);
            if(shot===3 && t===1)AudioManager.playBgm(sound("Town1",15,92));
            if(shot===4 && t===164)se("Bell1",42,118);
            if(shot===5 && t===1)AudioManager.fadeOutBgm(2);
            if(shot===5 && t===248)se("Buzzer1",23,56);
            $gameSystem._cityFilmFrame=frame+1;
        }
    }
    function phone() {
        const panel=bitmapSprite(512,568,b=>{
            b.fillAll("#26323a");b.fillRect(7,7,498,554,"#eef0eb");
            b.fillRect(7,7,498,68,"#34494f");
            b.fontFace="Microsoft JhengHei, sans-serif";b.outlineWidth=0;b.fontSize=25;b.textColor="#fff5dc";
            b.drawText("紗月",0,20,512,38,"center");
            const line=(str,y)=>{b.fontSize=19;b.textColor="#58666a";b.drawText(str,0,y,512,32,"center");};
            const bubble=(str,x,y,w,mine)=>{b.fillRect(x,y,w,48,mine?"#d4e4bf":"#fffefa");
                b.fontSize=23;b.textColor="#273435";b.drawText(str,x+13,y+4,w-22,40);};
            line("17:48",86);bubble("今天能早點回來嗎？",25,129,244,false);
            bubble("應該可以，快結束了。",220,198,269,true);
            line("18:15",276);bubble("好。",25,320,79,false);
            bubble("晚上有些事情想跟你說。",25,383,300,false);line("訊息已讀",473);
        });
        panel.move((Graphics.width-512)/2,50);return panel;
    }
    // Small display pieces sit on the five rear plates. The front croissant is part of the case.
    function pastryPlate(kind) {
        return bitmapSprite(44,27,b=>{
            const rect=(x,y,w,h,c)=>b.fillRect(x,y,w,h,c);
            const ellipse=(x,y,rx,ry,c)=>{
                for(let dy=-ry;dy<=ry;dy++){
                    const span=Math.round(rx*Math.sqrt(1-dy*dy/(ry*ry)));
                    rect(x-span,y+dy,2*span+1,1,c);
                }
            };
            rect(0,0,44,27,"#b38651");rect(1,1,42,25,"#f6d999");rect(3,2,38,22,"#dfb774");
            ellipse(23,20,15,3,"#ab7b46");
            if(kind===0){
                for(let k=0;k<5;k++)ellipse(21,14,16-k*2,9-k, k%2?"#c38d4f":"#efc57b");
                ellipse(21,14,5,3,"#77532e");
            }else if(kind===1){
                for(let j=0;j<3;j++){rect(6,18-j*4,31,3,"#a66a33");rect(7,16-j*4,29,2,"#f2d293");}
                rect(7,6,30,4,"#f6e7bb");
                for(let j=0;j<6;j++){rect(8+j*5,6,1,2,"#74452d");rect(9+j*5,8,1,2,"#74452d");}
            }else if(kind===2){
                rect(9,8,27,13,"#452d2a");rect(8,6,28,10,"#6b4033");
                rect(12,8,9,1,"#855448");rect(23,11,8,1,"#51322a");
            }else if(kind===3){
                rect(6,9,31,11,"#ad6933");rect(8,7,29,11,"#dc9949");rect(10,8,24,7,"#eebc6b");rect(12,10,15,2,"#f5d18a");
            }else{
                ellipse(22,15,15,8,"#aa6938");ellipse(22,12,16,8,"#df9a49");ellipse(22,12,12,6,"#f4c65d");
                rect(16,10,4,2,"#98572e");rect(25,13,5,2,"#ac6535");rect(22,8,2,2,"#9d552e");
            }
        });
    }
    const addCharacters=Spriteset_Map.prototype.createCharacters;
    Spriteset_Map.prototype.createCharacters=function(){
        addCharacters.call(this);
        if($gameMap.mapId()!==6)return;
        [[165,276],[159,327],[158,376],[150,432],[141,489]].forEach(([x,y],kind)=>{
            const plate=pastryPlate(kind);
            plate.anchor.set(.5);plate.scale.set(2.05);plate.z=1;
            plate.update=()=>plate.move($gameMap.adjustX(x/48)*48,$gameMap.adjustY(y/48)*48);
            plate.update();this._tilemap.addChild(plate);
        });
    };
    const create=Scene_Map.prototype.createDisplayObjects;
    Scene_Map.prototype.createDisplayObjects=function(){
        create.call(this);
        if($dataMap.meta.CityFilm){this._cityFilm=new CityFilm();this.addChild(this._cityFilm);}
        if($dataMap.meta.OfficePhone){this._officePhone=phone();this._officePhone.visible=false;this.addChild(this._officePhone);}
    };
    const update=Scene_Map.prototype.update;
    Scene_Map.prototype.update=function(){
        update.call(this);
        if(this._officePhone)this._officePhone.visible=$gameSwitches.value(20);
    };
    const menuEnabled = Scene_Map.prototype.isMenuEnabled;
    Scene_Map.prototype.isMenuEnabled = function() {
        return !$dataMap?.meta?.CityFilm && menuEnabled.call(this);
    };
    const updatePicture = Sprite_Picture.prototype.update;
    Sprite_Picture.prototype.update = function() {
        updatePicture.call(this);
        if (this._pictureName === "OrdinaryOven" && this.visible) {
            if (!this._ovenFire) {
                this._ovenFire = new PIXI.Graphics();
                this.addChild(this._ovenFire);
            }
            const g = this._ovenFire;
            const phase = Math.floor(Graphics.frameCount / 5);
            g.clear();
            for (let i=0;i<7;i++) {
                const x=500+i*22, y=347+Math.cos(i)*4;
                const h=9+7*Math.sin(phase*.85+i);
                g.beginFill(0xffac32,.52);
                g.drawPolygon([x-7,y,x-3,y-h*.48,x+2,y-h,x+5,y-4,x+6,y]);g.endFill();
            }
        } else if (this._ovenFire) {
            this.removeChild(this._ovenFire);
            this._ovenFire.destroy();
            this._ovenFire=null;
        }
    };
    const wait=Game_Interpreter.prototype.updateWaitMode;
    Game_Interpreter.prototype.updateWaitMode=function(){
        if(this._waitMode==="cityFilm" && ($gameSystem._cityFilmFrame||0)<2400)return true;
        return wait.call(this);
    };
})();
