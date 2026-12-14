import { KokoroTTS } from './kokoro.web.js';
let tts = null;
let queue = Promise.resolve();
async function handle(m) {
  try {
    if (m.type === 'load') {
      if (!tts) {
        tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
          dtype: 'q8', device: 'wasm',
          progress_callback: p => { try { self.postMessage({ type: 'progress', p: { file: p.file, loaded: p.loaded, total: p.total, status: p.status } }); } catch (e) {} }
        });
      }
      self.postMessage({ type: 'ready' });
    } else if (m.type === 'gen') {
      const a = await tts.generate(m.text, { voice: m.voice, speed: m.speed });
      const audio = new Float32Array(a.audio);
      self.postMessage({ type: 'audio', id: m.id, audio, sr: a.sampling_rate }, [audio.buffer]);
    }
  } catch (err) {
    self.postMessage({ type: 'error', id: m.id ?? null, msg: String((err && err.message) || err) });
  }
}
self.onmessage = e => { queue = queue.then(() => handle(e.data)); };
