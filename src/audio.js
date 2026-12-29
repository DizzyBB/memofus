import gsap from 'gsap';

/**
 * Modul Audio "Museum of Us"
 * - Jika `config.music.audioUrl` diisi (misal '/audio/lagu-kita.mp3'), memutar file audio tersebut secara loop dengan fade halus.
 * - Jika `audioUrl` kosong (atau gagal dimuat), otomatis memutar melodi music-box / felt-piano hangat bawaan via Web Audio API.
 */
export function createMusicPlayer(musicConfig = {}) {
  const audioUrl = (musicConfig.audioUrl || '').trim();
  const targetVolume = typeof musicConfig.volume === 'number' ? musicConfig.volume : 0.45;
  const trackTitle = musicConfig.title || 'Musik';

  let isPlaying = false;
  let usingCustomAudio = Boolean(audioUrl);
  let htmlAudio = null;

  // --- Web Audio API Cozy Music Box Engine (fallback / default) ---
  let audioCtx = null;
  let masterGain = null;
  let delayNode = null;
  let stepTimer = null;
  let currentStep = 0;

  // Frekuensi nada (Hz) untuk progresi akor hangat Cmaj7 - Em7 - Fmaj7 - G6 - Am7 - Fmaj7 - Dm7 - G7sus4
  const NOTE = {
    C3: 130.81,
    D3: 146.83,
    E3: 164.81,
    F3: 174.61,
    G3: 196.0,
    A3: 220.0,
    B3: 246.94,
    C4: 261.63,
    D4: 293.66,
    E4: 329.63,
    F4: 349.23,
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
    A5: 880.0,
  };

  // 8 bar x 6 ketukan (irama 6/8 music-box waltz yang lembut & nostalgia)
  const BARS = [
    { pad: [NOTE.C3, NOTE.G3, NOTE.B3], notes: [NOTE.E4, NOTE.G4, NOTE.B4, NOTE.C5, NOTE.B4, NOTE.G4] },
    { pad: [NOTE.E3, NOTE.B3, NOTE.D4], notes: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.E5, NOTE.D5, NOTE.B4] },
    { pad: [NOTE.F3, NOTE.C4, NOTE.E4], notes: [NOTE.A4, NOTE.C5, NOTE.E5, NOTE.G5, NOTE.E5, NOTE.C5] },
    { pad: [NOTE.G3, NOTE.D4, NOTE.E4], notes: [NOTE.B4, NOTE.D5, NOTE.E5, NOTE.D5, NOTE.B4, NOTE.G4] },
    { pad: [NOTE.A3, NOTE.E4, NOTE.G4], notes: [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.E5, NOTE.C5, NOTE.A4] },
    { pad: [NOTE.F3, NOTE.C4, NOTE.E4], notes: [NOTE.A4, NOTE.C5, NOTE.E5, NOTE.F5, NOTE.E5, NOTE.C5] },
    { pad: [NOTE.D3, NOTE.A3, NOTE.C4], notes: [NOTE.F4, NOTE.A4, NOTE.C5, NOTE.E5, NOTE.D5, NOTE.A4] },
    { pad: [NOTE.G3, NOTE.C4, NOTE.D4], notes: [NOTE.G4, NOTE.B4, NOTE.D5, NOTE.C5, NOTE.B4, NOTE.G4] },
  ];

  function initSynthGraph() {
    if (audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    masterGain.connect(audioCtx.destination);

    // Soft dreamy echo tail
    delayNode = audioCtx.createDelay(1.0);
    delayNode.delayTime.value = 0.38;

    const feedback = audioCtx.createGain();
    feedback.gain.value = 0.28;

    const delayFilter = audioCtx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 1350;

    const wetGain = audioCtx.createGain();
    wetGain.gain.value = 0.34;

    delayNode.connect(delayFilter);
    delayFilter.connect(feedback);
    feedback.connect(delayNode);
    delayFilter.connect(wetGain);
    wetGain.connect(masterGain);
  }

  function playMusicBoxNote(freq, time, velocity = 0.22) {
    if (!audioCtx || !masterGain) return;

    // Warm felt-piano / music-box fundamental
    const osc1 = audioCtx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);

    // Delicate bell overtone (2x harmonic, fast decay)
    const osc2 = audioCtx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, time);

    const gain1 = audioCtx.createGain();
    gain1.gain.setValueAtTime(0.0001, time);
    gain1.gain.linearRampToValueAtTime(velocity, time + 0.018);
    gain1.gain.exponentialRampToValueAtTime(0.0008, time + 2.1);

    const gain2 = audioCtx.createGain();
    gain2.gain.setValueAtTime(0.0001, time);
    gain2.gain.linearRampToValueAtTime(velocity * 0.22, time + 0.01);
    gain2.gain.exponentialRampToValueAtTime(0.0005, time + 0.55);

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, time);

    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(filter);
    gain2.connect(filter);

    filter.connect(masterGain);
    filter.connect(delayNode);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + 2.2);
    osc2.stop(time + 0.7);
  }

  function playWarmPadChord(freqs, time, duration = 2.8) {
    if (!audioCtx || !masterGain) return;

    freqs.forEach((freq) => {
      const osc = audioCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.048, time + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0008, time + duration);

      osc.connect(gain);
      gain.connect(masterGain);

      osc.start(time);
      osc.stop(time + duration + 0.1);
    });
  }

  function startSynthLoop() {
    initSynthGraph();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.linearRampToValueAtTime(targetVolume, now + 0.85);

    const stepMs = 460; // lembut & tenang (~65 BPM waltz)

    const tick = () => {
      if (!isPlaying) return;
      const barIndex = Math.floor(currentStep / 6) % BARS.length;
      const beatInBar = currentStep % 6;
      const bar = BARS[barIndex];
      const t = audioCtx.currentTime + 0.03;

      if (beatInBar === 0) {
        playWarmPadChord(bar.pad, t, (stepMs * 6) / 1000 + 0.35);
      }

      const noteFreq = bar.notes[beatInBar];
      const vel = beatInBar === 0 ? 0.24 : beatInBar === 3 ? 0.2 : 0.15;
      playMusicBoxNote(noteFreq, t, vel);

      currentStep = (currentStep + 1) % (BARS.length * 6);
    };

    tick();
    stepTimer = window.setInterval(tick, stepMs);
  }

  function stopSynthLoop() {
    if (stepTimer) {
      window.clearInterval(stepTimer);
      stepTimer = null;
    }
    if (audioCtx && masterGain) {
      const now = audioCtx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  // --- Custom Audio File Engine ---
  function initCustomAudio() {
    if (htmlAudio) return htmlAudio;
    htmlAudio = new Audio(audioUrl);
    htmlAudio.loop = true;
    htmlAudio.preload = 'auto';
    htmlAudio.volume = 0;

    htmlAudio.addEventListener('error', () => {
      // Fallback mulus ke melodi bawaan jika file audio belum ada / gagal dimuat
      usingCustomAudio = false;
      if (isPlaying) {
        startSynthLoop();
      }
    });

    return htmlAudio;
  }

  async function play() {
    if (isPlaying) return true;
    isPlaying = true;

    if (usingCustomAudio) {
      const audio = initCustomAudio();
      try {
        await audio.play();
        gsap.killTweensOf(audio);
        gsap.to(audio, {
          volume: targetVolume,
          duration: 0.9,
          ease: 'power2.out',
        });
      } catch {
        // Fallback ke melodi bawaan jika file tidak tersedia
        usingCustomAudio = false;
        startSynthLoop();
      }
    } else {
      startSynthLoop();
    }

    return true;
  }

  function pause() {
    if (!isPlaying) return false;
    isPlaying = false;

    if (usingCustomAudio && htmlAudio) {
      gsap.killTweensOf(htmlAudio);
      gsap.to(htmlAudio, {
        volume: 0,
        duration: 0.5,
        ease: 'power2.out',
        onComplete: () => {
          if (!isPlaying && htmlAudio) {
            htmlAudio.pause();
          }
        },
      });
    } else {
      stopSynthLoop();
    }

    return false;
  }

  async function toggle() {
    if (isPlaying) {
      pause();
      return false;
    }
    await play();
    return true;
  }

  return {
    play,
    pause,
    toggle,
    trackTitle,
    get isPlaying() {
      return isPlaying;
    },
  };
}
