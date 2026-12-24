import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { v18AudioRequests } from '../src/data/literacyMockV18.js';
import { LEDA_PRODUCTION_VOICE } from '../src/data/ledaProductionVoice.js';

const render = process.argv.includes('--record');
const path = 'source-art/assessment/literacy-mock-v18-audio.json';
const ledger = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path)) : {};
const requests = v18AudioRequests();
const hash = data => createHash('sha256').update(data).digest('hex');
const target = row => 'public' + row.path;
const current = row => {
  const clip = ledger[row.path];
  return clip?.text === row.text && clip.role === row.role && clip.voice === LEDA_PRODUCTION_VOICE
    && fs.existsSync(target(row)) && clip.sha256 === hash(fs.readFileSync(target(row)));
};
if (render) {
  const missing = requests.filter(row => !current(row));
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  if (!project) throw Error('Set the authorised Google Cloud project.');
  if (missing.reduce((n, r) => n + Buffer.byteLength(r.text), 0) > 10500) throw Error('Unexpected narration volume.');
  const token = execFileSync('gcloud', ['auth', 'application-default', 'print-access-token'], {encoding:'utf8'}).trim();
  fs.mkdirSync('source-art/assessment', {recursive:true});
  fs.mkdirSync('public/audio/literacy-mock/v18', {recursive:true});
  async function record(row) {
    const response = await fetch('https://texttospeech.googleapis.com/v1/text:synthesize', {
      method:'POST', headers:{ Authorization:'Bearer ' + token, 'Content-Type':'application/json', 'x-goog-user-project':project },
      body:JSON.stringify({ input:{ text:row.text }, voice:{ languageCode:'en-US', name:LEDA_PRODUCTION_VOICE },
        audioConfig:{ audioEncoding:'LINEAR16', sampleRateHertz:24000, speakingRate:0.94 } }),
    });
    if (!response.ok) throw Error('Leda HTTP ' + response.status);
    const wav = Buffer.from((await response.json()).audioContent, 'base64');
    const output = target(row);
    execFileSync('ffmpeg', ['-nostdin','-v','error','-y','-i','pipe:0','-af','loudnorm=I=-18:TP=-2:LRA=7',
      '-ar','24000','-ac','1','-b:a','48k',output], {input:wav});
    ledger[row.path] = {
      text:row.text, role:row.role, voice:LEDA_PRODUCTION_VOICE, provider:'Google Cloud Text-to-Speech',
      aiGenerated:true, humanListening:'unknown', sha256:hash(fs.readFileSync(output)),
    };
    fs.writeFileSync(path, JSON.stringify(Object.fromEntries(Object.entries(ledger).sort(([a],[b]) => a.localeCompare(b))), null, 2) + '\n');
    console.log(Object.keys(ledger).length, row.path);
  }
  for (let n=0; n<missing.length; n+=2) await Promise.all(missing.slice(n,n+2).map(record));
}
if (requests.length !== Object.keys(ledger).length || !requests.every(current)) throw Error('Incomplete V18 recordings.');
console.log('Verified exact scripts and file hashes for', requests.length, 'V18 recordings.');
