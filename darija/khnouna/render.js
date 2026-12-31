// node render.js            -> video.mp4 (needs audio.wav, timing.json)
// node render.js 1 9 20     -> still frames at those seconds, in ./stills
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const here = __dirname, FPS = 30;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', e => { console.error(e.message); process.exit(1); });
  const face = (fam, f, w) => `@font-face{font-family:${fam};font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(here, 'fonts', f)).toString('base64')})}`;
  await p.setContent(`<style>${face('Cairo', 'cairo-arabic-900-normal.woff2', 900)}${face('Lalezar', 'lalezar-arabic-400-normal.woff2', 400)}</style><canvas id=c width=1080 height=1920></canvas>`);
  const T = JSON.parse(fs.readFileSync(path.join(here, 'timing.json')));
  await p.evaluate(async t => { window.TIMING = t; await document.fonts.load('900 70px Cairo', 'ا'); await document.fonts.load('70px Lalezar', 'ا'); }, T);
  await p.addScriptTag({ path: path.join(here, 'scene.js') });
  const frame = (t, q) => p.evaluate(([t, q]) => { render(t); return document.getElementById('c').toDataURL('image/jpeg', q).split(',')[1]; }, [t, q]).then(s => Buffer.from(s, 'base64'));
  const stills = process.argv.slice(2).map(Number);
  if (stills.length) {
    fs.mkdirSync(path.join(here, 'stills'), { recursive: true });
    for (const t of stills) fs.writeFileSync(path.join(here, 'stills', `t${t}.jpg`), await frame(t, 0.85));
  } else {
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-', '-i', path.join(here, 'audio.wav'),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-t', String(T.dur), '-movflags', '+faststart', path.join(here, 'video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < Math.round(T.dur * FPS); i++) {
      if (!ff.stdin.write(await frame(i / FPS, 0.93))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await b.close();
})();
