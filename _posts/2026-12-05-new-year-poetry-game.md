---
title: "Новогодняя шкатулка"
date: 2026-12-05 18:00:00 +0000
categories: [Интерактив]
tags: [новый год, поэзия, классика, игра]
description: "Новогодняя мини-игра: зимние стихотворения русских классиков и новогодние песни с аккордами для гитары."
---

В преддверии Нового года я собрал небольшую праздничную игру. Нажмите на кнопку ниже, чтобы вытянуть случайное зимнее стихотворение из русской классики и зарядиться новогодним настроением.

{::nomarkdown}
<div class="ny-game-card" id="ny-game">
  <canvas class="ny-snow-canvas" id="ny-snow-canvas" aria-hidden="true"></canvas>

  <div class="ny-garland" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
    <span></span><span></span><span></span><span></span><span></span>
  </div>

  <div class="ny-game-inner">
    <div class="ny-badge">Зимняя коллекция русской классики</div>
    <h2 class="ny-title">Новогодняя шкатулка стихов</h2>
    <p class="ny-subtitle">Откройте все 100 стихотворений — от Пушкина и Лермонтова до Есенина, Пастернака и Бродского</p>

    <div class="ny-controls">
      <button type="button" class="ny-btn-primary" id="ny-draw-btn">
        <span class="ny-btn-icon" aria-hidden="true">❄</span>
        <span id="ny-btn-label">Вытянуть стишок</span>
      </button>
      <div class="ny-progress" id="ny-progress">Открыто: 0 из 100</div>
    </div>

    <div class="ny-poem-stage" id="ny-poem-stage" hidden>
      <article class="ny-poem-paper" id="ny-poem-paper">
        <div class="ny-poem-meta">
          <span class="ny-poem-author" id="ny-poem-author"></span>
          <span class="ny-poem-year" id="ny-poem-year"></span>
        </div>
        <h3 class="ny-poem-title" id="ny-poem-title"></h3>
        <div class="ny-poem-text" id="ny-poem-text"></div>
        <div class="ny-poem-actions">
          <button type="button" class="ny-btn-secondary" id="ny-copy-btn">Скопировать стих</button>
        </div>
      </article>
    </div>

    <div class="ny-complete-banner" id="ny-complete-banner" hidden>
      ✨ Вы открыли всю зимнюю коллекцию! С наступающим Новым годом и светлых вам праздников!
    </div>
  </div>
</div>

<style>
  .ny-game-card {
    position: relative;
    overflow: hidden;
    margin: 1.75rem 0;
    padding: 2.25rem 1.5rem 2rem;
    border-radius: 1.25rem;
    background: radial-gradient(circle at 20% 15%, #1c3b57 0%, #0f2238 52%, #091526 100%);
    border: 1px solid rgba(246, 211, 101, 0.28);
    box-shadow: 0 18px 45px rgba(5, 12, 24, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    color: #f4f7fb;
  }

  .ny-snow-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }

  .ny-garland {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin: -0.75rem auto 1.25rem;
    max-width: 460px;
    padding-bottom: 0.4rem;
    border-bottom: 1px dashed rgba(255, 255, 255, 0.14);
  }

  .ny-garland span {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    animation: nyTwinkle 2.4s infinite ease-in-out;
  }

  .ny-garland span:nth-child(4n + 1) {
    background: #ffd166;
    box-shadow: 0 0 10px #ffd166;
    animation-delay: 0s;
  }

  .ny-garland span:nth-child(4n + 2) {
    background: #ef476f;
    box-shadow: 0 0 10px #ef476f;
    animation-delay: 0.5s;
  }

  .ny-garland span:nth-child(4n + 3) {
    background: #06d6a0;
    box-shadow: 0 0 10px #06d6a0;
    animation-delay: 1s;
  }

  .ny-garland span:nth-child(4n) {
    background: #72efdd;
    box-shadow: 0 0 10px #72efdd;
    animation-delay: 1.5s;
  }

  @keyframes nyTwinkle {
    0%, 100% {
      opacity: 0.45;
      transform: scale(0.9);
    }
    50% {
      opacity: 1;
      transform: scale(1.18);
    }
  }

  .ny-game-inner {
    position: relative;
    z-index: 1;
    text-align: center;
  }

  .ny-badge {
    display: inline-block;
    padding: 0.3rem 0.85rem;
    border-radius: 999px;
    font-size: 0.78rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #ffe8a3;
    background: rgba(255, 209, 102, 0.14);
    border: 1px solid rgba(255, 209, 102, 0.3);
    margin-bottom: 0.75rem;
  }

  .ny-title {
    margin: 0 0 0.4rem !important;
    font-size: 1.65rem;
    font-weight: 700;
    color: #ffffff !important;
    border: none !important;
  }

  .ny-subtitle {
    margin: 0 auto 1.4rem;
    max-width: 520px;
    font-size: 0.95rem;
    color: rgba(235, 243, 255, 0.78);
  }

  .ny-controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.65rem;
  }

  .ny-btn-primary {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    padding: 0.85rem 1.7rem;
    border: none;
    border-radius: 999px;
    font-size: 1rem;
    font-weight: 600;
    color: #162235;
    background: linear-gradient(135deg, #ffe28a 0%, #f5b942 100%);
    box-shadow: 0 8px 24px rgba(245, 185, 66, 0.35);
    cursor: pointer;
    transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
  }

  .ny-btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(245, 185, 66, 0.48);
    filter: brightness(1.04);
  }

  .ny-btn-primary:active {
    transform: translateY(0) scale(0.98);
  }

  .ny-btn-icon {
    font-size: 1.1rem;
    display: inline-block;
    transition: transform 0.35s ease;
  }

  .ny-btn-primary:hover .ny-btn-icon {
    transform: rotate(45deg);
  }

  .ny-progress {
    font-size: 0.85rem;
    color: rgba(226, 236, 248, 0.75);
  }

  .ny-poem-stage {
    margin-top: 1.5rem;
  }

  .ny-poem-paper {
    max-width: 540px;
    margin: 0 auto;
    padding: 1.65rem 1.5rem 1.35rem;
    border-radius: 1rem;
    text-align: left;
    background: rgba(255, 251, 242, 0.96);
    color: #1f2937;
    border: 1px solid rgba(245, 185, 66, 0.45);
    box-shadow: 0 14px 34px rgba(0, 0, 0, 0.28);
    animation: nyPopIn 0.42s cubic-bezier(0.22, 1, 0.36, 1);
  }

  @keyframes nyPopIn {
    0% {
      opacity: 0;
      transform: translateY(18px) scale(0.96);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .ny-poem-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 0.75rem;
    font-size: 0.84rem;
    color: #8b5e1a;
    font-weight: 600;
    margin-bottom: 0.3rem;
  }

  .ny-poem-year {
    font-weight: 500;
    color: #6b7280;
  }

  .ny-poem-title {
    margin: 0 0 1rem !important;
    font-size: 1.2rem;
    font-weight: 700;
    color: #111827 !important;
    border: none !important;
  }

  .ny-poem-text {
    font-family: Georgia, "Times New Roman", serif;
    font-size: 1.03rem;
    line-height: 1.72;
    color: #1f2937;
    white-space: pre-line;
    margin-bottom: 1.15rem;
  }

  .ny-poem-actions {
    display: flex;
    justify-content: flex-end;
    border-top: 1px solid rgba(139, 94, 26, 0.14);
    padding-top: 0.75rem;
  }

  .ny-btn-secondary {
    padding: 0.42rem 0.9rem;
    border-radius: 0.55rem;
    border: 1px solid rgba(139, 94, 26, 0.3);
    background: transparent;
    color: #7c4d12;
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }

  .ny-btn-secondary:hover {
    background: rgba(245, 185, 66, 0.16);
  }

  .ny-complete-banner {
    margin: 1.25rem auto 0;
    max-width: 540px;
    padding: 0.85rem 1.1rem;
    border-radius: 0.85rem;
    background: rgba(6, 214, 160, 0.14);
    border: 1px solid rgba(6, 214, 160, 0.38);
    color: #d8fff4;
    font-size: 0.92rem;
    font-weight: 500;
  }

  @media (max-width: 576px) {
    .ny-game-card {
      padding: 1.75rem 1rem 1.5rem;
    }

    .ny-poem-paper {
      padding: 1.25rem 1.1rem 1.1rem;
    }
  }
</style>




<div class="ny-game-card ny-songs-card" id="ny-songs-game">
  <canvas class="ny-snow-canvas" id="ny-songs-snow-canvas" aria-hidden="true"></canvas>

  <div class="ny-garland" aria-hidden="true">
    <span></span><span></span><span></span><span></span><span></span>
    <span></span><span></span><span></span><span></span><span></span>
  </div>

  <div class="ny-game-inner">
    <div class="ny-badge ny-badge-songs">Гитара у ёлки</div>
    <h2 class="ny-title">Новогодний песенник с аккордами</h2>
    <p class="ny-subtitle">53 новогодние и зимние песни с аккордами для гитары и транспонированием тональности</p>

    <div class="ny-controls">
      <button type="button" class="ny-btn-primary" id="ny-song-draw-btn">
        <span class="ny-btn-icon" aria-hidden="true">🎸</span>
        <span id="ny-song-btn-label">Вытянуть песню</span>
      </button>
      <div class="ny-progress" id="ny-song-progress">Открыто: 0 из 53</div>
    </div>

    <div class="ny-poem-stage" id="ny-song-stage" hidden>
      <article class="ny-poem-paper ny-song-paper" id="ny-song-paper">
        <div class="ny-poem-meta">
          <span class="ny-poem-author" id="ny-song-artist"></span>
          <span class="ny-poem-year" id="ny-song-key"></span>
        </div>
        <h3 class="ny-poem-title" id="ny-song-title"></h3>

        <div class="ny-song-toolbar">
          <span class="ny-transpose-label">Тональность:</span>
          <button type="button" class="ny-btn-secondary ny-btn-sm" id="ny-transpose-down">−1 полутон</button>
          <button type="button" class="ny-btn-secondary ny-btn-sm" id="ny-transpose-reset">Сброс</button>
          <button type="button" class="ny-btn-secondary ny-btn-sm" id="ny-transpose-up">+1 полутон</button>
        </div>

        <div class="ny-voice-legend" aria-label="Разделение по голосам">
          <span class="ny-voice-pill ny-voice-pill-0">1-й голос</span>
          <span class="ny-voice-pill ny-voice-pill-1">2-й голос</span>
          <span class="ny-voice-pill ny-voice-pill-2">3-й голос</span>
        </div>

        <pre class="ny-song-sheet" id="ny-song-text"></pre>

        <div class="ny-poem-actions">
          <button type="button" class="ny-btn-secondary" id="ny-song-copy-btn">Скопировать с аккордами</button>
        </div>
      </article>
    </div>

    <div class="ny-complete-banner" id="ny-song-complete-banner" hidden>
      🎄 Вы открыли все 53 песни! Самое время устроить новогодний квартирник под гитару!
    </div>
  </div>
</div>

<style>
  .ny-songs-card {
    background: radial-gradient(circle at 20% 15%, #194437 0%, #0e2a24 52%, #081816 100%);
    border-color: rgba(110, 231, 183, 0.28);
  }

  .ny-badge-songs {
    color: #bbf7d0;
    background: rgba(16, 185, 129, 0.16);
    border-color: rgba(110, 231, 183, 0.32);
  }

  .ny-song-paper {
    max-width: 660px;
  }

  .ny-song-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem;
    margin-bottom: 1rem;
    padding-bottom: 0.75rem;
    border-bottom: 1px solid rgba(139, 94, 26, 0.14);
  }

  .ny-transpose-label {
    font-size: 0.84rem;
    font-weight: 600;
    color: #6b7280;
    margin-right: 0.2rem;
  }

  .ny-btn-sm {
    padding: 0.28rem 0.65rem;
    font-size: 0.8rem;
  }

  .ny-song-sheet {
    margin: 0 0 1.15rem;
    padding: 0;
    background: transparent !important;
    border: none !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
    font-size: 0.88rem;
    line-height: 1.48;
    color: #1f2937;
    white-space: pre;
    overflow-x: auto;
  }

  .ny-chord-line {
    color: #9a3412;
    font-weight: 700;
  }

  .ny-section-line {
    font-weight: 700;
    opacity: 0.9;
  }

  .ny-voice-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    margin-bottom: 0.9rem;
  }

  .ny-voice-pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.18rem 0.6rem;
    border-radius: 999px;
    font-size: 0.76rem;
    font-weight: 600;
  }

  .ny-voice-pill::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  .ny-voice-pill-0 {
    color: #1d4ed8;
    background: rgba(59, 130, 246, 0.12);
  }
  .ny-voice-pill-0::before {
    background: #2563eb;
  }

  .ny-voice-pill-1 {
    color: #047857;
    background: rgba(16, 185, 129, 0.12);
  }
  .ny-voice-pill-1::before {
    background: #059669;
  }

  .ny-voice-pill-2 {
    color: #7e22ce;
    background: rgba(168, 85, 247, 0.12);
  }
  .ny-voice-pill-2::before {
    background: #9333ea;
  }

  .ny-song-part {
    padding: 0.45rem 0.65rem;
    margin-bottom: 0.75rem;
    border-radius: 0.45rem;
    border-left: 3px solid transparent;
  }

  .ny-song-part:last-child {
    margin-bottom: 0;
  }

  .ny-voice-0 {
    color: #1e40af;
    border-left-color: #3b82f6;
    background: rgba(59, 130, 246, 0.06);
  }

  .ny-voice-1 {
    color: #065f46;
    border-left-color: #10b981;
    background: rgba(16, 185, 129, 0.06);
  }

  .ny-voice-2 {
    color: #6b21a8;
    border-left-color: #a855f7;
    background: rgba(168, 85, 247, 0.06);
  }
</style>

<script defer src="{{ '/assets/js/new-year-poems.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/new-year-songs.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/new-year-games.js' | relative_url }}"></script>
{:/nomarkdown}
