(() => {
  'use strict';

  function initCardSnow(canvasId, cardId) {
    const canvas = document.getElementById(canvasId);
    const card = document.getElementById(cardId);
    if (!canvas || !card) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const flakes = [];
    const FLAKE_COUNT = 42;
    let w = 0;
    let h = 0;

    function resizeSnow() {
      const rect = card.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = w;
      canvas.height = h;
    }

    resizeSnow();
    window.addEventListener('resize', resizeSnow, { passive: true });

    for (let i = 0; i < FLAKE_COUNT; i++) {
      flakes.push({
        x: Math.random() * (w || 600),
        y: Math.random() * (h || 400),
        r: 1 + Math.random() * 2.2,
        vy: 0.35 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.35,
        alpha: 0.25 + Math.random() * 0.55
      });
    }

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    function tickSnow() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          f.y += f.vy;
          f.x += f.vx;
          if (f.y > h + 4) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          if (f.x > w + 4) f.x = -4;
          if (f.x < -4) f.x = w + 4;

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
          ctx.fill();
        }
      }
      requestAnimationFrame(tickSnow);
    }

    requestAnimationFrame(tickSnow);
  }

  function initPoemsGame() {
    const POEMS = Array.isArray(window.NEW_YEAR_POEMS) ? window.NEW_YEAR_POEMS : [];

    const drawBtn = document.getElementById('ny-draw-btn');
    const btnLabel = document.getElementById('ny-btn-label');
    const progressEl = document.getElementById('ny-progress');
    const stageEl = document.getElementById('ny-poem-stage');
    const paperEl = document.getElementById('ny-poem-paper');
    const authorEl = document.getElementById('ny-poem-author');
    const yearEl = document.getElementById('ny-poem-year');
    const titleEl = document.getElementById('ny-poem-title');
    const textEl = document.getElementById('ny-poem-text');
    const copyBtn = document.getElementById('ny-copy-btn');
    const completeBanner = document.getElementById('ny-complete-banner');

    if (!drawBtn || !stageEl || !paperEl || POEMS.length === 0) return;

    let pool = [];
    let lastIndex = -1;
    const openedSet = new Set();
    let currentPoem = null;

    function refillPool() {
      pool = POEMS.map((_, idx) => idx);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      if (pool.length > 1 && pool[pool.length - 1] === lastIndex) {
        [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
      }
    }

    function showNextPoem() {
      if (pool.length === 0) refillPool();
      const index = pool.pop();
      lastIndex = index;
      openedSet.add(index);
      currentPoem = POEMS[index];

      authorEl.textContent = currentPoem.author;
      yearEl.textContent = currentPoem.year;
      titleEl.textContent = currentPoem.title;
      textEl.textContent = currentPoem.text;

      stageEl.hidden = false;
      paperEl.style.animation = 'none';
      void paperEl.offsetWidth;
      paperEl.style.animation = '';

      btnLabel.textContent = 'Вытянуть ещё стишок';
      progressEl.textContent = `Открыто: ${openedSet.size} из ${POEMS.length}`;
      copyBtn.textContent = 'Скопировать стих';

      if (openedSet.size === POEMS.length) {
        completeBanner.hidden = false;
      }
    }

    drawBtn.addEventListener('click', showNextPoem);

    copyBtn.addEventListener('click', async () => {
      if (!currentPoem || !navigator.clipboard) return;
      const payload = `${currentPoem.author} — ${currentPoem.title}\n\n${currentPoem.text}`;
      try {
        await navigator.clipboard.writeText(payload);
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
          copyBtn.textContent = 'Скопировать стих';
        }, 1800);
      } catch (_) {
        copyBtn.textContent = 'Не удалось скопировать';
      }
    });

    initCardSnow('ny-snow-canvas', 'ny-game');
  }

  function initSongsGame() {
    const SONGS = Array.isArray(window.NEW_YEAR_SONGS) ? window.NEW_YEAR_SONGS : [];

    const drawBtn = document.getElementById('ny-song-draw-btn');
    const btnLabel = document.getElementById('ny-song-btn-label');
    const progressEl = document.getElementById('ny-song-progress');
    const stageEl = document.getElementById('ny-song-stage');
    const paperEl = document.getElementById('ny-song-paper');
    const artistEl = document.getElementById('ny-song-artist');
    const keyEl = document.getElementById('ny-song-key');
    const titleEl = document.getElementById('ny-song-title');
    const textEl = document.getElementById('ny-song-text');
    const copyBtn = document.getElementById('ny-song-copy-btn');
    const completeBanner = document.getElementById('ny-song-complete-banner');
    const downBtn = document.getElementById('ny-transpose-down');
    const resetBtn = document.getElementById('ny-transpose-reset');
    const upBtn = document.getElementById('ny-transpose-up');

    if (!drawBtn || !stageEl || !paperEl || SONGS.length === 0) return;

    const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
    const NOTE_INDEX = {
      C: 0, 'C#': 1, Db: 1,
      D: 2, 'D#': 3, Eb: 3,
      E: 4, F: 5, 'F#': 6, Gb: 6,
      G: 7, 'G#': 8, Ab: 8,
      A: 9, 'A#': 10, Bb: 10,
      B: 11, H: 11
    };
    const CHORD_TOKEN_RE = /^[A-GH](?:#|b)?(?:maj|min|m|dim|aug|sus|add)?[0-9]*(?:-[0-9]+)?(?:\/[A-GH](?:#|b)?)?$/;
    const SECTION_LINE_RE = /^(Припев|Куплет|Вступление|Бридж|Chorus|Verse|Bridge|Outro|Intro).*$/i;

    let pool = [];
    let lastIndex = -1;
    const openedSet = new Set();
    let currentSong = null;
    let transposeSteps = 0;

    function transposeNote(note, steps) {
      const idx = NOTE_INDEX[note];
      if (idx === undefined) return note;
      return NOTES[((idx + steps) % 12 + 12) % 12];
    }

    function transposeChord(token, steps) {
      if (steps === 0) return token;
      return token.replace(/^([A-GH](?:#|b)?)([^/]*)(?:\/([A-GH](?:#|b)?))?$/, (_, root, suffix, bass) => {
        const nextRoot = transposeNote(root, steps);
        const nextBass = bass ? '/' + transposeNote(bass, steps) : '';
        return nextRoot + suffix + nextBass;
      });
    }

    function isChordLine(line) {
      const trimmed = line.trim();
      if (!trimmed) return false;
      const tokens = trimmed.split(/\s+/);
      let chordCount = 0;
      for (const tok of tokens) {
        if (CHORD_TOKEN_RE.test(tok)) {
          chordCount++;
        } else if (!/^\(.*\)$/.test(tok)) {
          return false;
        }
      }
      return chordCount > 0;
    }

    function transposeLine(line, steps) {
      return line.replace(/([A-GH](?:#|b)?(?:maj|min|m|dim|aug|sus|add)?[0-9]*(?:-[0-9]+)?(?:\/[A-GH](?:#|b)?)?)(?=\s|$)/g, (m) =>
        CHORD_TOKEN_RE.test(m) ? transposeChord(m, steps) : m
      );
    }

    function splitSongBlocks(text) {
      const blocks = text
        .split(/\n\s*\n/)
        .map((b) => b.split('\n'))
        .filter((lines) => lines.some((l) => l.trim().length > 0));

      while (blocks.length < 3) {
        let longestIdx = -1;
        let longestLen = 0;
        for (let i = 0; i < blocks.length; i++) {
          if (blocks[i].length > longestLen) {
            longestLen = blocks[i].length;
            longestIdx = i;
          }
        }
        if (longestIdx === -1 || longestLen < 4) break;

        const target = blocks[longestIdx];
        let splitAt = Math.floor(target.length / 2);
        if (splitAt > 0 && isChordLine(target[splitAt - 1])) {
          splitAt = splitAt + 1 < target.length ? splitAt + 1 : splitAt - 1;
        }
        if (splitAt <= 0 || splitAt >= target.length) break;

        blocks.splice(longestIdx, 1, target.slice(0, splitAt), target.slice(splitAt));
      }

      return blocks;
    }

    function renderSong() {
      if (!currentSong) return;
      artistEl.textContent = currentSong.artist;
      titleEl.textContent = currentSong.title;

      const currentKey = currentSong.key.replace(/^([A-GH](?:#|b)?)(.*)$/, (_, r, s) => transposeNote(r, transposeSteps) + s);
      const shiftText = transposeSteps === 0 ? '' : ` (${transposeSteps > 0 ? '+' : ''}${transposeSteps})`;
      keyEl.textContent = `Тональность: ${currentKey}${shiftText}`;

      textEl.textContent = '';
      const blocks = splitSongBlocks(currentSong.text);

      for (let b = 0; b < blocks.length; b++) {
        const part = document.createElement('div');
        part.className = `ny-song-part ny-voice-${b % 3}`;
        const lines = blocks[b];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const span = document.createElement('span');

          if (isChordLine(line)) {
            span.className = 'ny-chord-line';
            span.textContent = transposeLine(line, transposeSteps);
          } else if (SECTION_LINE_RE.test(line.trim())) {
            span.className = 'ny-section-line';
            span.textContent = line;
          } else {
            span.textContent = line;
          }

          part.appendChild(span);
          if (i < lines.length - 1) {
            part.appendChild(document.createTextNode('\n'));
          }
        }

        textEl.appendChild(part);
      }
    }

    function refillPool() {
      pool = SONGS.map((_, idx) => idx);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      if (pool.length > 1 && pool[pool.length - 1] === lastIndex) {
        [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
      }
    }

    function showNextSong() {
      if (pool.length === 0) refillPool();
      const index = pool.pop();
      lastIndex = index;
      openedSet.add(index);
      currentSong = SONGS[index];
      transposeSteps = 0;

      renderSong();

      stageEl.hidden = false;
      paperEl.style.animation = 'none';
      void paperEl.offsetWidth;
      paperEl.style.animation = '';

      btnLabel.textContent = 'Вытянуть ещё песню';
      progressEl.textContent = `Открыто: ${openedSet.size} из ${SONGS.length}`;
      copyBtn.textContent = 'Скопировать с аккордами';

      if (openedSet.size === SONGS.length) {
        completeBanner.hidden = false;
      }
    }

    drawBtn.addEventListener('click', showNextSong);
    downBtn.addEventListener('click', () => {
      transposeSteps -= 1;
      renderSong();
    });
    upBtn.addEventListener('click', () => {
      transposeSteps += 1;
      renderSong();
    });
    resetBtn.addEventListener('click', () => {
      transposeSteps = 0;
      renderSong();
    });

    copyBtn.addEventListener('click', async () => {
      if (!currentSong || !navigator.clipboard) return;
      const body = Array.from(textEl.querySelectorAll('.ny-song-part'))
        .map((el) => el.textContent)
        .join('\n\n');
      const payload = `${currentSong.artist} — ${currentSong.title}\n\n${body}`;
      try {
        await navigator.clipboard.writeText(payload);
        copyBtn.textContent = 'Скопировано!';
        setTimeout(() => {
          copyBtn.textContent = 'Скопировать с аккордами';
        }, 1800);
      } catch (_) {
        copyBtn.textContent = 'Не удалось скопировать';
      }
    });

    initCardSnow('ny-songs-snow-canvas', 'ny-songs-game');
  }

  function init() {
    initPoemsGame();
    initSongsGame();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
