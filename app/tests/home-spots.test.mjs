import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=readFileSync(new URL('../public/home.js',import.meta.url),'utf8');

function harness({reduced=false,one=false}={}){
  const timers=new Map();let nextTimer=0;
  class El {
    constructor(rect={left:0,top:0,width:100,height:100}) {
      this.rect=rect;this.dataset={};this.hidden=false;this.attrs={};this.events=new Map();this.animations=[];
      this.style={setProperty(k,v){this[k]=v}};
      this.classList={items:new Set(),add(v){this.items.add(v)},remove(v){this.items.delete(v)},contains(v){return this.items.has(v)}};
      this.nodes=new Map();this.lists=new Map();
      this.offsetWidth=rect.width;this.offsetHeight=rect.height;
    }
    querySelector(key){if(!this.nodes.has(key))this.nodes.set(key,new El());return this.nodes.get(key)}
    querySelectorAll(key){return this.lists.get(key)||[]}
    setAttribute(k,v){this.attrs[k]=v}
    addEventListener(k,f){if(!this.events.has(k))this.events.set(k,[]);this.events.get(k).push(f)}
    fire(k,e={}){for(const f of this.events.get(k)||[])f(e)}
    focus(){}
    contains(target){return target===this}
    getBoundingClientRect(){return {...this.rect,right:this.rect.left+this.rect.width,bottom:this.rect.top+this.rect.height}}
    animate(frames,options){const animation={frames,options,cancelled:false,cancel(){this.cancelled=true}};this.animations.push(animation);return animation}
  }
  const hero=new El({left:0,top:0,width:1000,height:400});
  const spots=[new El({left:80,top:200,width:40,height:40}),new El({left:480,top:200,width:40,height:40}),new El({left:780,top:200,width:40,height:40})];
  spots.forEach((spot,i)=>Object.assign(spot.dataset,{spotX:String([10,50,80][i]),spotY:'55',spotTitle:'Spot '+i,spotTone:'camera'}));
  const frame=new El();frame.naturalWidth=1000;frame.naturalHeight=400;
  if(one){spots[1].dataset.spotX='110';spots[2].dataset.spotX='120'}
  hero.lists.set('[data-home-frame]',[frame]);hero.lists.set('[data-home-spot]',spots);
  const info=hero.querySelector('#home-spot-info');info.hidden=true;
  const flight=hero.querySelector('.home-spot-flight');
  const track=info.querySelector('.home-spot-progress');
  const rail=new El();
  const doc={hidden:false,currentScript:{src:'http://localhost/home.js'},querySelector:s=>s==='[data-home-carousel]'?hero:s==='.home-thumb-track'?rail:null,querySelectorAll:()=>[],addEventListener(){}};
  vm.runInNewContext(source,{document:doc,window:{addEventListener(){}},matchMedia:()=>({matches:reduced}),getComputedStyle:()=>({objectPosition:'50% 50%'}),URL,setTimeout(fn,ms){timers.set(++nextTimer,{fn,ms});return nextTimer},clearTimeout:id=>timers.delete(id)});
  function advance(){const [id,timer]=[...timers.entries()][0];assert.equal(timer.ms,3000);timers.delete(id);timer.fn()}
  return {spots,flight,track,info,timers,advance};
}

test('Fresh first hover sends the blue flight and pulse; 3-second cycle continues',()=>{
  const h=harness();
  h.spots[0].fire('pointerenter',{pointerType:'mouse'});
  assert.equal(h.flight.animations.length,1,'First marker must not skip the flight');
  assert.equal(h.spots[0].querySelector('.home-hotspot-dot').animations.length,1);
  assert.equal(h.flight.style.left,'800px','Initial light starts at preceding visible marker');
  assert.equal(h.flight.style.width,'700px');
  assert.equal(h.spots[0].attrs['aria-expanded'],'true');
  assert.equal(h.track.classList.contains('is-running'),true);
  h.advance();
  assert.equal(h.flight.animations.length,2);
  assert.equal(h.flight.style.left,'100px');
  assert.equal(h.flight.style.width,'400px');
  assert.equal(h.spots[1].attrs['aria-expanded'],'true');
  h.info.querySelector('[data-close-spot]').fire('click');
  assert.equal(h.timers.size,0);
  h.spots[0].fire('pointerenter',{pointerType:'mouse'});
  assert.equal(h.flight.animations.length,3,'Reopening must also animate');
});

test('Reduced motion and single visible hotspot remain functional',()=>{
  const reduced=harness({reduced:true});
  reduced.spots[0].fire('pointerenter',{pointerType:'mouse'});
  assert.equal(reduced.flight.animations.length,0);
  assert.equal(reduced.spots[0].attrs['aria-expanded'],'true');
  const single=harness({one:true});
  single.spots[0].fire('pointerenter',{pointerType:'mouse'});
  assert.equal(single.flight.animations.length,0);
  assert.equal(single.spots[0].querySelector('.home-hotspot-dot').animations.length,1);
  assert.equal(single.timers.size,0);
});
