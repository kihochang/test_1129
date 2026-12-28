
(async function () {
  'use strict';

  const bridge = window.parent.matgoWishBridge3929;
  const canvas = document.getElementById('stage');
  const hitLayer = document.getElementById('controls');
  const loading = document.getElementById('loading');
  const status = document.getElementById('status');
  let engine;
  let audioContext;
  let audioBuffer;
  let decoding;
  let audioReady;
  let activeSounds = [];
  let lastStatus = '';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('이미지를 불러오지 못했어요.'));
      image.src = url;
    });
  }

  async function unlockAudio() {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audioContext) audioContext = new Context();
      await audioContext.resume();
      if (!audioBuffer && !decoding) {
        decoding = (async () => {
          const bytes = await (await fetch(DATA.audio)).arrayBuffer();
          audioBuffer = await audioContext.decodeAudioData(bytes);
        })();
      }
      await decoding;
    } catch (_) {
      // Unsupported audio must never prevent a draw or a reveal.
    }
  }

  function playSound(cue) {
    if (cue === 'hush') {
      if (!audioContext) return;
      const now = audioContext.currentTime;
      for (const sound of activeSounds) {
        try {
          sound.gain.gain.cancelScheduledValues(now);
          sound.gain.gain.setTargetAtTime(0, now, .012);
          sound.source.stop(now + .06);
        } catch (_) {}
      }
      activeSounds = [];
      return;
    }
    if (!audioBuffer) {
      audioReady?.then(() => { if (audioBuffer && engine.state.sound) playSound(cue); });
      return;
    }
    if (!audioContext || audioContext.state !== 'running') return;
    const [offset, duration, volume] = DATA.cues[cue] || DATA.cues.click;
    const source = audioContext.createBufferSource();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;

    source.buffer = audioBuffer;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + .025);
    gain.gain.setValueAtTime(volume, now + duration - .07);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    const active = {source, gain};
    activeSounds.push(active);
    source.onended = () => { activeSounds = activeSounds.filter(sound => sound !== active); };
    source.connect(gain).connect(audioContext.destination);
    source.start(now, offset, duration);
  }

  function announce() {
    const phase = engine.screen + ':' + (engine.seq?.batchCast ? 'sealed-batch' : '') + ':' + engine.state.stage + ':' + (engine.batch?.results.length || 0) + ':' + Boolean(engine.batch?.active);
    if (phase === lastStatus) return;
    lastStatus = phase;
    const names = { lobby: engine.state.stage ? '2. 전설패 도전. 구슬은 자동 배치됩니다. 빛나는 구슬 2개가 필요해요.' : '1. 구슬 뽑기. 1회 10만원. 빛나는 구슬을 두 개 모아 전설패에 도전하세요.', sequence: engine.seq?.batchCast ? '구슬을 한 번 던지고 있어요. 결과는 다음 화면에서 하나씩 공개됩니다.' : '연출을 재생하고 있어요.', 'batch-summary': engine.batch?.active ? `결과 공개 중. ${engine.batch.results.length}/5개 공개됐습니다.` : '다섯 결과가 모두 공개됐습니다.', prize: engine.seq?.outcome === 'legend' ? '전설의 수호령이 나타났어요.' : engine.seq?.outcome === 'fail' ? '연성 실패. 빛나는 구슬 하나가 돌아왔어요.' : '소원구슬을 발견했어요.', catalog: '십이지 수호령 도감', rules: '가격과 확률 안내' };
    status.textContent = names[engine.screen] || '';
  }

  let paying = false;
  const notice = document.getElementById('notice');
  let noticeTimer;
  function message(text) {
    notice.textContent = text; notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 4000);
  }
  async function paid(actionName, count, recover = false) {
    if (paying) return;
    paying = true; syncControls();
    try {
      const result = await bridge.purchase(actionName, count, recover);
      engine.startPaid(result.action, result.count, result);
    } catch (error) {
      message(error.message || '서버에 연결할 수 없어요.');
      try { engine.setProfile(await bridge.profile()); } catch (_) {}
    } finally {
      paying = false;
      engine.render(); syncControls(); announce();
    }
  }
  async function action(id) {
    if (paying) return;
    if(id==='effect-preview'&&engine.screen==='prize'&&engine.seq?.outcome==='legend'){
      window.MatgoWishPreview3932.open(engine.seq.index,bridge,p=>engine.setProfile(p),()=>{engine.render();syncControls();});
      return;
    }
    if (id === 'exit-shop') { await bridge.close(); return; }
    audioReady = unlockAudio();
    audioReady.then(() => {
      if (engine.state.sound && id === 'sound') playSound('click');
    });
    if (id === 'retry-paid') {
      const p=bridge.pending();
      if(p)await paid(p.action,p.count,true);
      return;
    }
    if (engine.screen === 'lobby' && (id === 'main' || id === 'batch5')) {
      if (bridge.pending()) { message('이전 결과를 먼저 확인해 주세요.'); return; }
      await paid(engine.state.stage ? 'skin_wish_fuse' : 'skin_wish_draw', id === 'batch5' ? 5 : 1);
      return;
    }
    engine.act(id);
    if (id === 'sound' && !engine.state.sound) playSound('hush');
    engine.render(); syncControls(); announce();
  }

  let hitSignature = '';
  function syncControls() {
    const buttons = paying ? [] : engine.buttons.slice();
    const pending=bridge.pending();
    if(pending && !paying && engine.screen==='lobby'){
      const {W,H,p}=engine.layout,r={x:W/2-180,y:H-(p?205:55),w:360,h:54};
      engine.button('retry-paid',r,'이전 뽑기 결과 확인',{gold:true,size:24});
      buttons.splice(0,buttons.length,...engine.buttons.filter(x=>!['main','batch5'].includes(x.id)));
    }
    const signature = engine.screen + engine.width + ':' + engine.height + JSON.stringify(buttons.map(b => [b.id, b.label, b.disabled, Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)]));
    if (signature === hitSignature) return;
    hitSignature = signature;
    const focused = document.activeElement?.dataset?.action;
    const fragment = document.createDocumentFragment();
    buttons.forEach((button, index) => {
      const element = document.createElement('button');
      const scale = engine.scale;
      const width = Math.max(42, button.w * scale);
      const height = Math.max(42, button.h * scale);
      const left = Math.max(0, Math.min(engine.width - width, (button.x + button.w / 2) * scale - width / 2));
      const top = Math.max(0, Math.min(engine.height - height, (button.y + button.h / 2) * scale - height / 2));
      element.type = 'button';
      element.dataset.action = button.id;
      element.dataset.index = index;
      element.setAttribute('aria-label', button.label);
      element.title = button.label;
      element.disabled = button.disabled;
      Object.assign(element.style, { left: left + 'px', top: top + 'px', width: width + 'px', height: height + 'px' });
      element.addEventListener('click', () => action(button.id));
      fragment.appendChild(element);
    });
    hitLayer.replaceChildren(fragment);
    if (focused) {
      const target = [...hitLayer.children].find(b => b.dataset.action === focused && !b.disabled);
      if (target) target.focus({ preventScroll: true });
    }
  }

  function resize() {
    if (!engine) return;
    // Both layers use the same actual iframe viewport, not the outer game's scaled stage.
    const rect = canvas.getBoundingClientRect();
    const width = Math.round(rect.width);
    const height = Math.round(rect.height);
    if (width < 1 || height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(4000000 / (width * height)), 4096 / Math.max(width, height));
    if (engine.width !== width || engine.height !== height || engine.pixelRatio !== dpr) {
      engine.resize(width, height, dpr);
    }
    engine.render();
    syncControls();
  }

  try {
    if(!bridge)throw Error('맞고 상점에서 입장해 주세요.');
    const fonts = Object.entries(DATA.fonts).map(async ([family, url]) => {
      const face = new FontFace(family, `url(${url})`);
      await face.load();
      document.fonts.add(face);
    });
    const assets = { cards: [], backgrounds: [] };
    await Promise.all([
      ...fonts,
      ...Object.entries(DATA.images).map(async ([name, url]) => { assets[name] = await loadImage(url); }),
      ...DATA.themes.map(async (theme, index) => {
        [assets.cards[index], assets.backgrounds[index]] = await Promise.all([loadImage(theme.card), loadImage(theme.bg)]);
      })
    ]);
    engine = new WishEngine(canvas, assets, DATA.themes, { sound: playSound });
    engine.setProfile(await bridge.profile());
    resize();
    loading.remove();
    announce();
    window.addEventListener('resize', resize);
    window.visualViewport?.addEventListener('resize', resize);
    window.addEventListener('pageshow', resize);
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(canvas);
    document.addEventListener('visibilitychange', () => { previous = performance.now(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && ['catalog', 'rules'].includes(engine.screen)) action('close');
    });
    let previous = performance.now();
    function frame(now) {
      const dt = Math.min(.1, (now - previous) / 1000);
      previous = now;
      if (!document.hidden && !window.MatgoWishPreview3932.isOpen()) {
        engine.update(dt);
        if (reducedMotion && engine.screen === 'sequence') {
          // Preserve the deliberate tap-to-open step while reducing travel time.
          engine.update(dt);
          engine.update(dt);
        }
        engine.render();
        syncControls();
        announce();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  } catch (error) {
    loading.innerHTML = '<strong>별빛 서원을 불러오지 못했어요.</strong><span>연결 상태를 확인해 주세요.</span><button type="button" onclick="location.reload()">다시 불러오기</button><button type="button" id="back-shop">상점으로 돌아가기</button>'
    document.getElementById('back-shop').onclick=()=>bridge?.close();
    console.error(error);
  }
})();

  