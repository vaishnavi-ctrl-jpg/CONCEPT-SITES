// Cherry FM's three original instrumentals. Synthesize locally after a user gesture.
(() => {
  const tracks=[
    {name:'Cherry Crush',bpm:94,swing:.08,
      chords:[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[36,52,55,59,62]],
      hook:[76,0,79,81,0,79,0,0,74,0,71,72,0,76,0,0,69,0,72,74,76,0,72,0,67,0,71,72,0,0,0,0]},
    {name:'Sugar, Twice',bpm:113,swing:.025,
      chords:[[38,54,57,61,64],[42,57,61,64,68],[43,59,62,66,69],[45,55,59,61,64]],
      hook:[0,69,73,0,76,78,76,0,0,73,76,0,81,0,80,76,0,71,74,0,76,0,78,0,76,73,0,71,69,0,0,0]},
    {name:'Closing Time',bpm:78,swing:.12,
      chords:[[39,55,58,62,65],[43,58,62,65,69],[41,56,60,63,67],[46,56,60,62,65]],
      hook:[79,0,0,77,0,74,0,0,70,0,0,0,74,0,77,0,75,0,0,72,0,68,0,0,70,0,0,65,0,0,0,0]}
  ];
  const player=document.getElementById('player');
  const triggers=[...document.querySelectorAll('[data-radio]')];
  let ctx, output, noise, timer;
  let playing=false, track=0, step=0, nextTime=0;
  const frequency=n=>440*2**((n-69)/12);

  function startAudio() {
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-17;
    compressor.ratio.value=4;
    compressor.connect(ctx.destination);
    output=ctx.createGain();
    output.gain.value=.62;
    output.connect(compressor);
    noise=ctx.createBuffer(1,ctx.sampleRate*.25,ctx.sampleRate);
    const samples=noise.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i]=2*Math.random()-1;
  }
  function envelope(t,duration,level,attack=.009) {
    const gain=ctx.createGain();
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(level,t+attack);
    gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
    gain.connect(output);
    return gain;
  }
  function note(midi,t,duration,level,type='sine') {
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.value=frequency(midi);
    osc.connect(envelope(t,duration,level));
    osc.start(t);osc.stop(t+duration);
  }
  function drum(t,hat) {
    const source=ctx.createBufferSource();
    source.buffer=noise;
    const filter=ctx.createBiquadFilter();
    filter.type=hat?'highpass':'bandpass';
    filter.frequency.value=hat?8000:2300;
    const duration=hat ? .075 : .21;
    source.connect(filter).connect(envelope(t,duration,hat ? .045 : .105,.002));
    source.start(t);source.stop(t+duration);
  }
  function kick(t) {
    const osc=ctx.createOscillator();
    osc.frequency.setValueAtTime(145,t);
    osc.frequency.exponentialRampToValueAtTime(49,t+.084);
    osc.connect(envelope(t,.46,.34,.003));
    osc.start(t);osc.stop(t+.46);
  }

  function drawBeat() {
    const score=tracks[track];
    const half=30/score.bpm;
    const n=step%8,bar=Math.floor(step/8),phrase=bar%4;
    const stride=score.chords[phrase];
    const t=nextTime+(n%2?score.swing*half:0);
    if (n===0 || n===5 || (n===4 && track===1)) kick(t);
    if (n===2 || n===6) drum(t,false);
    if (n%2 || track===1) drum(t,true);
    if (n===0 || n===3 || n===5) {
      const bass=stride[0]+(n===3?7:0);
      note(bass,t,.96,.175);
      note(bass+12,t,.45,.037);
    }
    if (n===0 || n===3 || (n===7 && bar%2)) {
      stride.slice(1).forEach((pitch,i)=>{
        const onset=t+i*.014;
        note(pitch,onset,n?1.15:2.25,n ? .052 : .09);
        note(pitch+12,onset,.49,.018);
      });
    }
    const pitch=score.hook[step%32];
    if (pitch && (bar<8 || bar>=12 || n===0)) {
      const offset=bar>=12 && n===0 ? 12 : 0;
      note(pitch+offset,t,1.1,.07,'triangle');
      note(pitch+offset+12,t,.42,.016);
      note(pitch+offset,t+half*1.5,.74,.018);
    }
    step=(step+1)%128;
    nextTime+=half;
  }
  function tick() {
    if (nextTime<ctx.currentTime-.12) nextTime=ctx.currentTime+.03;
    while (nextTime<ctx.currentTime+.18) drawBeat();
  }
  function reflect() {
    document.body.classList.toggle('playing',playing);
    const action=(playing?'Pause':'Play')+' Cherry FM';
    triggers.forEach(b=>{
      b.setAttribute('aria-label',action);
      b.title=action;
    });
    document.getElementById('radio').setAttribute('aria-pressed',playing);
    document.getElementById('radioText').textContent=playing?'Radio on':'Radio off';
    document.querySelector('.listen span').textContent=playing?'Pause Cherry FM':'Tune in to Cherry FM';
    document.getElementById('track').textContent=tracks[track].name;
    player.hidden=!playing;
  }
  async function toggle() {
    try {
      if (!ctx) startAudio();
      if (playing) {
        clearInterval(timer);
        await ctx.suspend();
        playing=false;
        if (player.contains(document.activeElement)) document.getElementById('radio').focus({preventScroll:true});
      } else {
        await ctx.resume();
        playing=true;
        tick();
        clearInterval(timer);
        timer=setInterval(tick,60);
      }
      reflect();
    } catch {
      const status=document.getElementById('status');
      status.textContent='Audio unavailable. Check your browser’s sound permissions.';
      setTimeout(()=>status.textContent='',4500);
    }
  }
  function change(delta) {
    track=(track+delta+tracks.length)%tracks.length;
    step=0;
    nextTime=ctx.currentTime+.18;
    reflect();
  }
  document.getElementById('prev').onclick=()=>change(-1);
  document.getElementById('nextTrack').onclick=()=>change(1);
  triggers.forEach(b=>b.addEventListener('click',toggle));
  window.addEventListener('pagehide',()=>{ if (playing) toggle(); });
})();
