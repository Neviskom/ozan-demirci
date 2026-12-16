import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const player = readFileSync(new URL('../public/tour.js', import.meta.url), 'utf8');
const textureWidth = 200, textureHeight = 100;
// Longitude in red, latitude in green. Lets us verify texture sampling without a GPU.
const texture = new Uint8ClampedArray(textureWidth * textureHeight * 4);
for (let y = 0; y < textureHeight; y++) for (let x = 0; x < textureWidth; x++) {
  const i = (y * textureWidth + x) * 4;
  texture[i] = x;
  texture[i + 1] = y;
  texture[i + 3] = 255;
}

function harness() {
  const frames = [];
  let activeCanvas;
  let bitmap;
  const els = new Map();
  const docEvents = {};
  let context;
  class El {
    constructor(id = '') {
      this.id = id;
      this.dataset = {};
      this.hidden = true;
      this.disabled = false;
      this.style = {};
      this.attrs = {};
      this.events = new Map();
      this.classList = {classes: new Set(), add: v => this.classList.classes.add(v), remove: v => this.classList.classes.delete(v), contains: v => this.classList.classes.has(v), toggle: (v, state) => state ? this.classList.classes.add(v) : this.classList.classes.delete(v)};
      this.clientWidth = 100;
      this.clientHeight = 60;
    }
    setAttribute(k,v) { this.attrs[k] = v; }
    addEventListener(e, fn) { if (!this.events.has(e)) this.events.set(e, []); this.events.get(e).push(fn); }
    fire(e, values = {}) { for (const fn of this.events.get(e) || []) fn({preventDefault:()=>{}, ...values}); }
    getBoundingClientRect() { return {width:this.clientWidth,height:this.clientHeight}; }
    focus() { context.document.activeElement = this; }
    setPointerCapture() {}
    cloneNode() { return new El(this.id); }
    replaceWith(el) { els.set(this.id,el); activeCanvas=el; }
    querySelectorAll() { return presetButtons; }
    getContext(kind) {
      if (kind === 'webgl') return null; // force functional software renderer
      return {
        drawImage(){},
        getImageData(){return {data:texture};},
        createImageData(w,h){return {width:w,height:h,data:new Uint8ClampedArray(w*h*4)};},
        putImageData(data){bitmap=data;}
      };
    }
  }
  const presetButtons = [0,90,180,270].map(yaw=>{const button=new El();button.dataset.tourYaw=String(yaw);return button;});
  const el = id => {
    if (!els.has(id)) els.set(id,new El(id));
    return els.get(id);
  };
  el('tour-viewer').dataset.image='/assets/tour-studio.webp';
  activeCanvas=el('tour-canvas');
  context = {
    document:{
      getElementById:el,
      createElement:()=>new El(),
      addEventListener:(name,fn)=>{docEvents[name]=fn;},
      body:{style:{overflow:''}}
    },
    window:{devicePixelRatio:1,addEventListener(){}},
    Image:class {width=textureWidth;height=textureHeight;set src(_v){this.onload();}},
    requestAnimationFrame(fn){frames.push(fn); return frames.length;},
    console
  };
  // The browser global object also exposes window properties.
  vm.runInNewContext(player, context);
  const flush=()=>{while(frames.length)frames.shift()();};
  const center=()=>Array.from(bitmap.data.slice((Math.floor(bitmap.height/2)*bitmap.width+Math.floor(bitmap.width/2))*4,(Math.floor(bitmap.height/2)*bitmap.width+Math.floor(bitmap.width/2))*4+4));
  return {el,presetButtons,flush,center,canvas:()=>activeCanvas,context,docEvents};
}

test('Software panorama samples all four directions, wraps longitude, and tilts vertically', () => {
  const h = harness();
  assert.equal(h.el('tour-controls').hidden,false);
  assert.equal(h.el('tour-poster').hidden,true);
  assert.equal(h.el('tour-loading').hidden,true);
  assert.equal(h.el('tour-heading').textContent,'000°');
  assert.ok(Math.abs(h.center()[0]-100)<=1);
  h.presetButtons[1].fire('click');h.flush();
  assert.equal(h.el('tour-heading').textContent,'090°');
  assert.ok(Math.abs(h.center()[0]-150)<=1);
  h.presetButtons[3].fire('click');h.flush();
  assert.equal(h.el('tour-heading').textContent,'270°');
  assert.ok(Math.abs(h.center()[0]-50)<=1);
  h.el('tour-reset').fire('click');h.flush();
  h.canvas().fire('keydown',{key:'ArrowUp'});h.flush();
  assert.ok(h.center()[1]<48);
  h.el('tour-reset').fire('click');h.flush();
  h.canvas().fire('keydown',{key:'ArrowLeft'});h.flush();
  assert.equal(h.el('tour-heading').textContent,'348°');
  assert.ok(h.center()[0]<100);
});
test('Zoom limits, reset, pointer drag and fullscreen fallback work', async () => {
  const h=harness();
  for(let i=0;i<8;i++)h.el('tour-plus').fire('click');
  h.flush();
  assert.equal(h.el('tour-plus').disabled,true);
  for(let i=0;i<12;i++)h.el('tour-minus').fire('click');
  h.flush();
  assert.equal(h.el('tour-minus').disabled,true);
  h.el('tour-reset').fire('click');h.flush();
  assert.equal(h.el('tour-plus').disabled,false);
  assert.equal(h.el('tour-minus').disabled,false);
  h.canvas().fire('pointerdown',{pointerType:'touch',pointerId:1,clientX:10,clientY:10});
  h.canvas().fire('pointermove',{pointerId:1,clientX:30,clientY:10});h.flush();
  assert.equal(h.el('tour-heading').textContent,'335°');
  h.canvas().fire('pointerup',{pointerId:1});
  h.el('tour-fullscreen').fire('click');h.flush();
  assert.ok(h.el('tour-viewer').classList.contains('tour-maximized'));
  assert.equal(h.context.document.body.style.overflow,'hidden');
  h.docEvents.keydown({key:'Escape'});
  assert.equal(h.context.document.body.style.overflow,'');
  assert.ok(!h.el('tour-viewer').classList.contains('tour-maximized'));
});
