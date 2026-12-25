let ctx;
function tone(f,d,type='square',at=0,vol=.12){
  const t=ctx.currentTime+at,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d);
}
function noise(d,f){
  const b=ctx.createBuffer(1,ctx.sampleRate*d,ctx.sampleRate),x=b.getChannelData(0);
  x.forEach((_,i)=>x[i]=(Math.random()*2-1)*(1-i/x.length));
  const s=ctx.createBufferSource(),l=ctx.createBiquadFilter();s.buffer=b;l.type='bandpass';l.frequency.value=f;
  s.connect(l).connect(ctx.destination);s.start();
}
export function play(name){
  ctx??=new AudioContext();ctx.resume();
  if(name==='flip')noise(.25,2500);
  if(name==='stamp'){noise(.08,400);tone(80,.2,'sine',0,.5);}
  if(name==='type')noise(.03,4000);
  if(name==='kill')[0,.3,.6].forEach(t=>tone(110,.25,'sawtooth',t,.25));
  if(name==='win')[392,523,659,784].forEach((f,i)=>tone(f,.4,'triangle',i*.15,.2));
}
