"use client";

let audioCtx: AudioContext | null = null;

export function isSoundEnabled(): boolean {
  if (typeof window !== "undefined") {
    return localStorage.getItem("sound_enabled") !== "false";
  }
  return true;
}

export function toggleSound(enabled: boolean) {
  if (typeof window !== "undefined") {
    localStorage.setItem("sound_enabled", enabled ? "true" : "false");
    // Dispatch custom event to notify components
    window.dispatchEvent(new Event("sound-toggle"));
  }
}

export function playPluck(frequency = 900, duration = 0.06) {
  if (typeof window === "undefined" || !isSoundEnabled()) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    // Organic synthetic pluck shape: sine wave with fast pitch decay
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.4, audioCtx.currentTime + duration);

    // Exponential gain decay for rapid pluck fade out (very soft volume)
    gainNode.gain.setValueAtTime(0.012, audioCtx.currentTime); 
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioCtx.currentTime + duration);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    // Ignore audio context errors
  }
}

// Continuous low-frequency ambient stone-carving hum loops
let droneOsc1: OscillatorNode | null = null;
let droneOsc2: OscillatorNode | null = null;
let droneGain: GainNode | null = null;
let droneActive = false;

export function startDrone() {
  if (typeof window === "undefined" || !isSoundEnabled() || droneActive) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    droneGain = audioCtx.createGain();
    droneGain.gain.setValueAtTime(0.0, audioCtx.currentTime);
    droneGain.connect(audioCtx.destination);

    droneOsc1 = audioCtx.createOscillator();
    droneOsc1.type = "sine";
    droneOsc1.frequency.setValueAtTime(55, audioCtx.currentTime); // Low bass hum (A1 note)

    droneOsc2 = audioCtx.createOscillator();
    droneOsc2.type = "triangle";
    droneOsc2.frequency.setValueAtTime(110, audioCtx.currentTime); // Low mid buzz (A2 note)

    droneOsc1.connect(droneGain);
    droneOsc2.connect(droneGain);

    droneOsc1.start();
    droneOsc2.start();
    droneActive = true;
  } catch (e) {
    // Ignore
  }
}

export function updateDroneVolume(velocity: number) {
  if (typeof window === "undefined" || !isSoundEnabled()) {
    if (droneActive) stopDrone();
    return;
  }
  if (!droneActive) {
    startDrone();
  }
  if (audioCtx && droneGain) {
    // Map velocity to gain (max gain around 0.008 for subtle, non-intrusive sound)
    const targetGain = Math.min(Math.abs(velocity) * 0.0001, 0.008);
    // Smooth transition
    droneGain.gain.setTargetAtTime(targetGain, audioCtx.currentTime, 0.15);
  }
}

export function stopDrone() {
  if (!droneActive) return;
  try {
    if (droneGain && audioCtx) {
      droneGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.25);
    }
    setTimeout(() => {
      if (droneOsc1) { droneOsc1.stop(); droneOsc1 = null; }
      if (droneOsc2) { droneOsc2.stop(); droneOsc2 = null; }
      droneActive = false;
    }, 300);
  } catch (e) {
    // Ignore
  }
}

// Continuous acoustic room reverberation hum for Spatial Planner mode
let galleryOsc: OscillatorNode | null = null;
let galleryGain: GainNode | null = null;
let galleryBiquad: BiquadFilterNode | null = null;
let galleryActive = false;

export function startGallerySound() {
  if (typeof window === "undefined" || !isSoundEnabled() || galleryActive) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    galleryGain = audioCtx.createGain();
    galleryGain.gain.setValueAtTime(0.003, audioCtx.currentTime);

    galleryBiquad = audioCtx.createBiquadFilter();
    galleryBiquad.type = "lowpass";
    galleryBiquad.frequency.setValueAtTime(150, audioCtx.currentTime);

    galleryOsc = audioCtx.createOscillator();
    galleryOsc.type = "sine";
    galleryOsc.frequency.setValueAtTime(32.7, audioCtx.currentTime); // C0 low bass rumble

    galleryOsc.connect(galleryBiquad);
    galleryBiquad.connect(galleryGain);
    galleryGain.connect(audioCtx.destination);

    galleryOsc.start();
    galleryActive = true;
  } catch (e) {
    // Ignore
  }
}

export function stopGallerySound() {
  if (!galleryActive) return;
  try {
    if (galleryGain && audioCtx) {
      galleryGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
    }
    setTimeout(() => {
      if (galleryOsc) { galleryOsc.stop(); galleryOsc = null; }
      galleryActive = false;
    }, 250);
  } catch (e) {
    // Ignore
  }
}
