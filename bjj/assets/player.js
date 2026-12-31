(() => {
  'use strict';

  const paths = {
    play: '<path d="M6 4v16l14-8z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
    replay: '<path d="M3.8 11a8.3 8.3 0 1 1 2.3 7M3.8 4v7h7"/>',
    film: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/>',
    drag: '<path d="M8 4a16 16 0 0 1 11 2.2c4.8 3.3 1.9 7.7-4.2 9.1M16 12l-2.7 4L18 18M7 7.5C1.7 9.7.4 14 6 16.6a13 13 0 0 0 4 1.1"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    minus: '<path d="M5 12h14"/>'
  };
  const svg = key => '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[key] + '</svg>';
  const two = n => String(n).padStart(2,'0');
  const clock = t => {
    const ticks = Math.round(Number(t) * 10);
    return Math.floor(ticks / 600) + ':' + two(Math.floor(ticks / 10) % 60) + '.' + ticks % 10;
  };
  const clamp = (x, max) => Math.max(0, Math.min(x, max));

  function init(root) {
    const source = window.MAT_CLIPS?.[root.dataset.clip];
    const clip = source && {...source};
    if (!clip) return () => {};
    const butterfly = clip.slug === 'butterfly' && !!window.matJolt;
    const study=window.matStudies?.[clip.slug];
    const compare=butterfly||!!study;
    const base = root.dataset.base || '';
    const duration = Number(clip.duration);
    const steps = clip.steps;
    const $ = selector => root.querySelector(selector);
    const abort = new AbortController();
    const listen = (el, type, fn) => el.addEventListener(type, fn, {signal:abort.signal});
    let scene, video, frame, started, offset, active = -1, running = false, position = 0, speed = 1;

    root.innerHTML = `
      <div class="mat-left">
        <div class="mat-stage">
          <div class="mat-header">
            <div class="mat-legend"><span>You</span><span>Partner</span></div>
            ${compare ? '<div class="mat-focus mat-motion" role="group" aria-label="Compare motion"><button type="button" data-model="jolt" aria-pressed="true" title="Show Jolt contact simulation">Optimized</button><button type="button" data-model="baseline" aria-pressed="false" title="First Jolt simulation">Baseline</button><button type="button" data-model="original" aria-pressed="false" title="Show the earlier animation at the same time">Original</button></div>' : ''}
            <div class="mat-views" role="group" aria-label="Camera angle">
              <button type="button" data-view="coach" aria-pressed="true">Coach</button>
              <button type="button" data-view="side" aria-pressed="false">Side</button>
              <button type="button" data-view="overhead" aria-pressed="false">Overhead</button>
              <button type="button" data-view="feet" aria-pressed="false" title="Look from the foot end of the mat">Foot end</button>
            </div>
          </div>
          <div class="mat-viewport"></div>
          <div class="mat-controls">
            <div class="mat-inspect" hidden>
              <span class="mat-detail-label">Focus</span>
              <div class="mat-focus" role="group" aria-label="Follow a contact point">
                <button type="button" data-focus="full" aria-pressed="true" title="Reset zoom and show both athletes">Full body</button>
                <button type="button" data-focus="hands" aria-pressed="false" title="Follow hand placement and grips">Hands</button>
                <button type="button" data-focus="feet" aria-pressed="false" title="Follow foot placement and hooks">${butterfly ? 'Hook' : 'Feet'}</button>
                ${butterfly ? '<button type="button" data-focus="post" aria-pressed="false" title="Follow the supporting right foot">Base foot</button>' : ''}
              </div>
              <div class="mat-zoom" role="group" aria-label="Zoom">
                <button type="button" data-zoom="-0.25" title="Zoom out" aria-label="Zoom out" disabled>${svg('minus')}</button>
                <output aria-label="Magnification">1×</output>
                <button type="button" data-zoom="0.25" title="Zoom in" aria-label="Zoom in">${svg('plus')}</button>
              </div>
            </div>
            <div class="mat-track"><input type="range" min="0" step="0.01" value="0" aria-label="Playback position"></div>
            <div class="mat-transport">
              <button type="button" class="mat-play"></button>
              <button type="button" class="mat-replay" title="Replay from the beginning" aria-label="Replay from the beginning">${svg('replay')}</button>
              <span class="mat-time"><span></span><span> / </span><span>${clock(duration)}</span></span>
              <div class="mat-speed">
                <select aria-label="Playback speed">
                  <option value="0.25">0.25×</option><option value="0.5">0.5×</option>
                  <option value="0.75">0.75×</option><option value="1" selected>1×</option>
                  <option value="1.5">1.5×</option>
                </select>${svg('down')}
              </div>
            </div>
          </div>
        </div>
        <p class="mat-caution" hidden></p>
        <div class="mat-loop">
          <button type="button" class="mat-repeat" aria-pressed="false" title="Repeat the selected steps">Loop</button>
          <span>Steps</span><select aria-label="First step to loop"></select><span>to</span><select aria-label="Last step to loop"></select>
          <button type="button" class="mat-all" title="Loop the whole clip">All steps</button>
          ${compare?'<div class="mat-focus mat-layers" role="group" aria-label="Simulation overlays"><button type="button" data-layer="contacts" aria-pressed="false">Contacts</button><button type="button" data-layer="limits" aria-pressed="false">Joint limits</button></div>':''}
        </div>
        <div class="mat-foot"><span class="mat-hint">${svg('drag')}Drag to rotate</span><button class="mat-fade" type="button" aria-pressed="false">Fade partner</button><button class="mat-stop" type="button" aria-pressed="false">Pause each step</button><a class="mat-mp4">${svg('film')}Open MP4</a></div>
      </div>
      <div class="mat-sequence">
        <div class="mat-label">Sequence <span class="mat-step-help">Select a step to pause</span><span class="mat-index"></span></div>
        <ol class="mat-steps"></ol>
      </div>`;
    root.setAttribute('role','region');
    root.setAttribute('aria-label', clip.title + ' transition');
    const viewport = $('.mat-viewport');
    const play = $('.mat-play');
    const scrub = $('.mat-track input');
    const elapsed = $('.mat-time span');
    const current = $('.mat-index');
    const views = [...root.querySelectorAll('.mat-views button')];
    const focusButtons = [...root.querySelectorAll('[data-focus]')];
    if(compare){
      if(study){
        $('[data-model=baseline]').remove();
        if(!study.selected){
          $('[data-model=jolt]').textContent='Trial';
          $('[data-model=jolt]').title='Experimental motion. See simulation results for limitations.';
          $('.mat-motion').prepend($('[data-model=original]'));
        }
      }
      const models=[...root.querySelectorAll('[data-model]')];
      const layers=[...root.querySelectorAll('[data-layer]')];
      let layer='';
      function sync(){
        clip.overlay=clip.original?'':layer;
        layers.forEach(b=>{
          b.disabled=!!clip.original||!window.matInspect;
          b.title=clip.original?'Select a simulation to inspect its measurements':'Show recorded Jolt measurements';
          b.setAttribute('aria-pressed',String(b.dataset.layer===clip.overlay));
        });
        if(!clip.overlay)viewport.querySelector('.mat-overlay')?.remove();
        scene?.draw(position);
      }
      function setModel(name){
        clip.original=name==='original';
        clip.baseline=name==='baseline';
        const note=$('.mat-caution');
        note.hidden=!(study&&!study.selected&&!clip.original);
        if(!note.hidden)note.textContent='Trial only · '+({
          mount:'The foot reaches the shin too high to show a reliable ankle catch.',
          half:'The underhook improves, but the lower leg stays caught during the rise.',
          hooks:'The right foot touches the thigh from outside. Use Original for the inside hook.'
        }[clip.slug]);
        models.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===name)));
        const suffix=butterfly?(name==='jolt'?'':'-'+name):
          study.selected?(clip.original?'-original':''):(clip.original?'':'-trial');
        $('.mat-mp4').href=base+clip.path.replace('.mp4',suffix+'.mp4');
        sync();
      }
      models.forEach(b=>listen(b,'click',()=>setModel(b.dataset.model)));
      layers.forEach(b=>listen(b,'click',()=>{layer=layer===b.dataset.layer?'':b.dataset.layer;sync()}));
      setModel(study&&!study.selected?'original':'jolt');
    }
    const zoomButtons = [...root.querySelectorAll('[data-zoom]')];
    const magnification = $('.mat-zoom output');
    let focus = 'full', zoom = 1;
    const speedSelect = $('.mat-speed select');
    if (clip.path) { if(!compare) $('.mat-mp4').href = base + clip.path; }
    else $('.mat-mp4').hidden = true;
    scrub.max = String(duration);
    const rows = steps.map((step, i) => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.innerHTML = '<span class="mat-num"></span><span class="mat-name"></span><span class="mat-at"></span><span class="mat-cue"></span>';
      const [num, title, at, cue] = button.children;
      num.textContent = two(i+1);
      title.textContent = step.label;
      at.textContent = clock(step.t);
      cue.textContent = step.cue;
      button.setAttribute('aria-label', 'Step ' + (i+1) + ', ' + step.label + ' at ' + clock(step.t) + '. ' + step.cue);
      listen(button, 'click', () => { pause(); seek(step.t); });
      item.appendChild(button);
      $('.mat-steps').appendChild(item);
      if (step.t > 0 && step.t < duration) {
        const marker = document.createElement('i');
        marker.style.left = (100 * step.t / duration) + '%';
        $('.mat-track').appendChild(marker);
      }
      return button;
    });

    const repeat=$('.mat-repeat'), [first,last]=root.querySelectorAll('.mat-loop select');
    const looping=()=>repeat.getAttribute('aria-pressed')==='true';
    const lo=()=>steps[first.selectedIndex].t, hi=()=>steps[last.selectedIndex+1]?.t??duration;
    for(const el of [first,last]){
      steps.forEach((s,i)=>el.add(new Option(two(i+1),String(i+1))));
      listen(el,'change',()=>{
        if(first.selectedIndex>last.selectedIndex)(el===last?first:last).selectedIndex=el.selectedIndex;
        enableLoop(true,true);
      });
    }
    last.selectedIndex=steps.length-1;
    function enableLoop(on,reset=false){
      repeat.setAttribute('aria-pressed',String(on));
      if(on){
        $('.mat-stop').setAttribute('aria-pressed','false');
        if(reset||position<lo()||position>=hi())seek(lo());
        if(running)start();
      }
      $('.mat-replay').title=on?'Replay selected steps':'Replay from the beginning';
      $('.mat-replay').setAttribute('aria-label',$('.mat-replay').title);
    }
    listen(repeat,'click',()=>enableLoop(!looping()));
    listen($('.mat-all'),'click',()=>{first.selectedIndex=0;last.selectedIndex=steps.length-1;enableLoop(true,true)});
    function setView(name) {
      views.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === name)));
    }
    function setZoom(amount) {
      zoom = Math.min(3.5, Math.max(1, amount));
      scene.zoom(zoom);
      scene.draw(position);
      magnification.textContent = zoom + '×';
      zoomButtons[0].disabled = zoom === 1;
      zoomButtons[1].disabled = zoom === 3.5;
      focusButtons.forEach(b => b.setAttribute('aria-pressed',
        String(b.dataset.focus === focus && (focus !== 'full' || zoom === 1))));
    }
    function toggleButton() {
      play.innerHTML = running ? svg('pause') + 'Pause' : svg('play') + 'Play';
    }
    function refresh(t) {
      position = clamp(t, duration);
      scrub.value = String(position);
      scrub.style.setProperty('--mat-fill', (100 * position / duration) + '%');
      const timeLabel = clock(position);
      if (elapsed.textContent !== timeLabel) {
        elapsed.textContent = timeLabel;
        scrub.setAttribute('aria-valuetext', timeLabel + ' of ' + clock(duration));
      }
      let next = 0;
      for (let i = 1; i < steps.length; i++) {
        if (steps[i].t > position + 0.001) break;
        next = i;
      }
      if (next !== active) {
        active = next;
        rows.forEach((r, i) => {
          if (i === active) r.setAttribute('aria-current','step');
          else r.removeAttribute('aria-current');
          r.classList.toggle('mat-past', i < active);
        });
        current.textContent = two(next+1) + ' / ' + two(steps.length);
      }
    }
    function seek(t) {
      refresh(t);
      if (video) video.currentTime = position;
      else scene.draw(position);
    }
    function pause() {
      if (video) video.pause();
      cancelAnimationFrame(frame);
      running = false;
      toggleButton();
    }
    function tick(stamp) {
      if (!running) return;
      const target = offset + Math.max(0, stamp - started) * speed / 1000;
      if(looping()&&target>=hi()){
        seek(lo()+(target-lo())%(hi()-lo()));
        offset=position;started=stamp;frame=requestAnimationFrame(tick);return;
      }
      if ($('.mat-stop').getAttribute('aria-pressed')==='true' && steps[active+1] && target>=steps[active+1].t) {
        seek(steps[active+1].t); pause(); return;
      }
      seek(target);
      if (position >= duration) pause();
      else frame = requestAnimationFrame(tick);
    }
    function start() {
      if(looping()){if(position<lo()||position>=hi())seek(lo())}
      else if (position >= duration - 0.005) seek(0);
      if (video) { video.play().catch(() => {}); return; }
      cancelAnimationFrame(frame);
      offset = position;
      started = performance.now();
      running = true;
      toggleButton();
      frame = requestAnimationFrame(tick);
    }
    function fallback() {
      pause();
      if (scene) scene.dispose?.();
      scene = null;
      root.classList.add('mat-native');
      if (compare){ $('.mat-motion').hidden=true; $('.mat-layers').hidden=true; $('.mat-mp4').href=base+clip.path; }
      $('.mat-views').hidden = true;
      $('.mat-inspect').hidden = true;
      $('.mat-stop').hidden = $('.mat-fade').hidden = true;
      $('.mat-controls').hidden = true;
      $('.mat-hint').textContent = 'Video playback';
      video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', clip.title);
      if (clip.poster) video.poster = base + clip.poster;
      video.src = base + clip.path;
      viewport.replaceChildren(video);
      listen(video,'play',()=>{if(looping()&&(video.currentTime<lo()||video.currentTime>=hi()))seek(lo())});
      listen(video,'timeupdate',()=>{
        if(!video.paused&&looping()&&video.currentTime>=hi())seek(lo());
        else refresh(video.currentTime);
      });
      listen(video,'ended',()=>{if(looping()){seek(lo());start()}else refresh(duration)});
    }
    for(const sel of ['.mat-fade','.mat-stop']) listen($(sel),'click', () => {
      const yes = $(sel).getAttribute('aria-pressed') !== 'true';
      $(sel).setAttribute('aria-pressed',String(yes));
      if(sel==='.mat-fade') scene?.fade(yes);
      if(sel==='.mat-stop'&&yes)enableLoop(false);
    });
    listen(play, 'click', () => running ? pause() : start());
    listen($('.mat-replay'), 'click', () => { pause(); seek(looping()?lo():0); start(); });
    listen(scrub, 'input', () => { const t = Number(scrub.value); pause(); seek(t); });
    listen(speedSelect, 'change', () => {
      speed = Number(speedSelect.value);
      if (running) start();
    });
    views.forEach(b => listen(b, 'click', () => {
      setView(b.dataset.view);
      scene.view(b.dataset.view);
      scene.draw(position);
    }));
    focusButtons.forEach(button => listen(button, 'click', () => {
      focus = button.dataset.focus;
      scene.focus(focus);
      setView(focus === 'full' ? 'coach' : '');
      setZoom(focus === 'full' ? 1 : 2.25);
    }));
    zoomButtons.forEach(button => listen(button, 'click', () => setZoom(zoom + Number(button.dataset.zoom))));
    listen(viewport, 'pointermove', e => { if (e.buttons === 1) setView(''); });
    listen(document, 'visibilitychange', () => { if (document.hidden) pause(); });
    toggleButton();
    refresh(0);
    root.classList.remove('mat-native');
    try {
      scene = window.makeMatScene(viewport, clip);
      scene.draw(0);
      $('.mat-inspect').hidden = !(scene.focus && scene.zoom);
    } catch (err) {
      console.warn('Using the offline BJJ clip.', err);
      fallback();
    }
    const startStep=Number(root.dataset.step||'1');
    if(steps[startStep-1]) seek(steps[startStep-1].t);
    return () => {
      abort.abort();
      cancelAnimationFrame(frame);
      if (video) video.pause();
      scene?.dispose?.();
      root.replaceChildren();
    };
  }

  function setup() {
    document.querySelectorAll('.bjj-player[data-clip]').forEach(root => {
      let dispose = init(root);
      const observer = new MutationObserver(() => { dispose(); dispose = init(root); });
      observer.observe(root, {attributes:true,attributeFilter:['data-clip','data-base','data-step']});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, {once:true});
  else setup();
})();
