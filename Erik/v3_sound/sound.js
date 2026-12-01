// Sound examples (prototype): piano samples played with Tone.js.
// staff.js emits "notepick" (a single note) and "chordplay" (a chord was added or its variant changed).
import * as Tone from "https://cdn.jsdelivr.net/npm/tone@15.1.22/+esm";

// Salamander Grand Piano samples hosted by the Tone.js project; Sampler pitch-shifts to fill the gaps.
const urls = {};
for (const o of [2, 3, 4, 5]) Object.assign(urls, { [`C${o}`]: `C${o}.mp3`, [`D#${o}`]: `Ds${o}.mp3`, [`F#${o}`]: `Fs${o}.mp3`, [`A${o}`]: `A${o}.mp3` });

const status = document.getElementById("sound-status"), toggle = document.getElementById("sound-on");
let failed = false;
const piano = new Tone.Sampler({
  urls, release: 1, baseUrl: "https://tonejs.github.io/audio/salamander/",
  onload: () => { if (!failed) status.textContent = ""; },
  onerror: () => { failed = true; status.textContent = "Couldn't load the piano sounds (check your internet connection)."; }
}).toDestination();
piano.volume.value = -6;
status.textContent = "Loading piano sounds…";

const freq = midi => Tone.Frequency(midi, "midi").toFrequency();
let request = 0;   // a newer click cancels whatever is still waiting to play

// steps: list of chords, each a list of MIDI numbers, played one after another
async function play(steps, gap = 0.9) {
  if (!toggle.checked) return;
  const mine = ++request;
  await Tone.start();       // browsers only allow audio after a user gesture
  await Tone.loaded();
  if (mine !== request || !toggle.checked || !piano.loaded) return;
  piano.releaseAll();
  const t = Tone.now() + 0.05;
  steps.forEach((notes, i) => notes.forEach((m, k) =>
    // a very slight roll (30 ms per note) makes the individual notes easier to hear
    piano.triggerAttackRelease(freq(m), gap * 0.95, t + i * gap + k * 0.03)));
}
function stop() { request++; piano.releaseAll(); }

window.addEventListener("notepick", e => play([[e.detail.midi]]));
window.addEventListener("chordplay", e => play([ChordStaff.midiNotes(e.detail.chord)], 1.4));
window.addEventListener("progchange", e => { document.getElementById("play-prog").disabled = !e.detail.prog.length; });
toggle.addEventListener("change", () => { if (!toggle.checked) stop(); });

document.getElementById("play-prog").addEventListener("click", () => play(ChordStaff.prog.map(ChordStaff.midiNotes)));
// Step 1 examples
const C_MAJ = [60, 64, 67], C_MIN = [60, 63, 67];
document.getElementById("demo-maj").addEventListener("click", () => play([C_MAJ], 1.4));
document.getElementById("demo-min").addEventListener("click", () => play([C_MIN], 1.4));
document.getElementById("play-demo-prog").addEventListener("click", () =>
  play([[55, 59, 62], [62, 66, 69], [64, 67, 71], [60, 64, 67]]));   // G, D, Em, C
