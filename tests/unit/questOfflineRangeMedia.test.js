import { CAMPAIGN_VISTAS } from '../../src/features/soundSeekers/rounded/campaignVista.js';
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import test from "node:test";

import { questOfflinePlugin, serviceWorkerSource } from "../../tools/viteQuestOfflinePlugin.mjs";
import { mockExecutableAssets } from "../../src/utils/offlineShell.js";
import { LITERACY_MOCK_VERSION, LITERACY_MOCK_VERSIONS } from "../../src/policy/literacyMockVersions.js";

function createWorkerHarness({ cachedResponse = null, networkResponse, questAssets = [], precache = [], cacheMatch = () => true }) {
  const listeners = new Map();
  const cacheWrites = [];
  const stored = new Map();
  const messages = [];
  let skipWaitingCalls = 0;
  const cache = {
    async match(request, options) {
      if (!cacheMatch(request, options)) return null;
      const key = typeof request === "string" ? request : request.url;
      return cachedResponse || stored.get(key)?.clone() || null;
    },
    async put(request, response) {
      cacheWrites.push({ request, response });
      stored.set(typeof request === "string" ? request : request.url, response.clone());
    }
  };
  const worker = {
    location: { origin: "https://literacy.guide" },
    clients: {
      async claim() {},
      async matchAll() { return []; }
    },
    async skipWaiting() { skipWaitingCalls += 1; },
    addEventListener(type, listener) { listeners.set(type, listener); }
  };

  runInNewContext(serviceWorkerSource({ buildId: "range-test", precache, questAssets }), {
    Request,
    URL,
    caches: {
      async open() { return cache; },
      async keys() { return []; },
      async delete() { return true; }
    },
    fetch: async request => networkResponse(request),
    self: worker
  });

  return {
    cacheWrites,
    messages,
    get skipWaitingCalls() { return skipWaitingCalls; },
    async install() {
      let work;
      listeners.get('install')({waitUntil:promise=>{work=promise;}});
      return work;
    },
    async message(data) {
      let waitPromise = Promise.resolve();
      listeners.get("message")({
        data,
        source: { postMessage(value) { messages.push(value); } },
        waitUntil(value) { waitPromise = Promise.resolve(value); }
      });
      await waitPromise;
    },
    async fetch(request) {
      let responsePromise = null;
      listeners.get("fetch")({
        request,
        respondWith(value) { responsePromise = Promise.resolve(value); }
      });
      assert.ok(responsePromise, "the worker should handle the requested owned media");
      return responsePromise;
    }
  };
}

const AUDIO_URL = "https://literacy.guide/audio/production/en-US/guided_page/bob-runs-alone-5821bb27b4.mp3";

test('offline-shell installation overlaps four file waits and confirms readiness only after all retained writes', async () => {
  const pending=new Map(),paths=Array.from({length:6},(_,n)=>`https://literacy.guide/assets/boot-${n}.js`);
  let active=0,maximum=0,ready=false;
  const harness=createWorkerHarness({precache:paths,networkResponse:request=>new Promise(resolve=>{
    active++;maximum=Math.max(maximum,active);pending.set(request.url,()=>{active--;resolve(new Response('exact cached app code'));});
  })});
  const installed=harness.install().then(()=>{ready=true;});
  for(let n=0;n<12;n++)await Promise.resolve();
  assert.equal(pending.size,4,'A 400 ms connection must not pay a separate serial wait for every file.');
  assert.equal(ready,false);
  for(const finish of pending.values())finish();pending.clear();
  for(let n=0;n<30;n++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(pending.size,2);assert.equal(ready,false);
  for(const finish of pending.values())finish();await installed;
  assert.equal(maximum,4);assert.equal(harness.cacheWrites.length,6);assert.equal(ready,true);
});

for (const status of [500, 502, 503, 504]) test(`a temporary HTTP ${status} navigation restores the retained app instead of replacing saved work with an error page`, async () => {
  const harness = createWorkerHarness({ cachedResponse: new Response('retained assessment shell'),
    networkResponse: () => new Response('temporary Wi-Fi gateway error', { status }) });
  const response = await harness.fetch({url:'https://literacy.guide/',mode:'navigate',method:'GET'});
  assert.equal(await response.text(), 'retained assessment shell');
  assert.equal(harness.cacheWrites.length, 0);
});

test('a navigation without a retained shell still returns the actual server error, and access denials stay visible', async () => {
  for (const status of [401, 403, 404, 503]) {
    const harness = createWorkerHarness({cachedResponse: status === 503 ? null : new Response('old app'),
      networkResponse: () => new Response('actual error', {status})});
    const response = await harness.fetch({url:'https://literacy.guide/',mode:'navigate',method:'GET'});
    assert.equal(response.status, status); assert.equal(await response.text(), 'actual error');
  }
});

test('hashed shell chunks use their exact retained bytes when only the Origin request header varies', async () => {
  const hashed = 'https://literacy.guide/assets/main-C8zAJXL7.js';
  const stylesheet = 'https://literacy.guide/assets/main-DZIyCAUL.css';
  const mutable = 'https://literacy.guide/assets/settings.js';
  const localized = 'https://literacy.guide/assets/locale-Chl_stv_.js';
  let online = true;
  const harness = createWorkerHarness({
    cacheMatch: (request, options) => !request.headers?.has('Origin') || options?.ignoreVary,
    networkResponse: request => {
      if (!online) throw new Error('offline');
      return new Response('retained: ' + request.url, {
        headers: { Vary: request.url === localized ? 'Origin, Accept-Language' : 'Origin' }
      });
    }
  });
  for (const path of [hashed, stylesheet, mutable, localized]) await harness.fetch(new Request(path));
  online = false;
  const withOrigin = path => new Request(path, { headers: { Origin: 'https://literacy.guide' } });
  for (const path of [hashed, stylesheet]) {
    const response = await harness.fetch(withOrigin(path));
    assert.equal(await response.text(), 'retained: ' + path);
  }
  for (const path of [mutable, localized, `${hashed}?v=new`]) await assert.rejects(harness.fetch(withOrigin(path)), /offline/);
  assert.equal(harness.cacheWrites.length, 4);
});

test("loaded rounded GLB bytes under Vite's hashed asset root survive an offline scene reload", async () => {
  const modelPaths = ['characters/bouncy.glb', 'forest/tree.glb', 'forest/rock.glb', 'forest/mushrooms.glb', 'forest/cottage.glb',
    'characters/woolly.glb', 'characters/splashy.glb', 'characters/clucky.glb'];
  const cast = JSON.parse(readFileSync(new URL('../../demos/sound-seekers/assets/pals/manifest.json', import.meta.url)));
  for (const id of Object.keys(cast.models)) modelPaths.push('pals/'+id+'.glb');
  const models = new Map(modelPaths.map(path => {
    const bytes = readFileSync(new URL(`../../demos/sound-seekers/assets/${path}`, import.meta.url));
    assert.equal(bytes.readUInt32LE(0), 0x46546c67, `${path} is an actual binary glTF model`);
    const stem = path.split('/').at(-1).replace('.glb', '');
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
    return [`https://literacy.guide/assets/${stem}-${hash}.glb`, bytes];
  }));
  for (const path of Object.values(CAMPAIGN_VISTAS).flat()) {
    const bytes = readFileSync(new URL('../../public'+path, import.meta.url));
    models.set('https://literacy.guide'+path,bytes);
  }
  let online = true, networkCalls = 0;
  const harness = createWorkerHarness({ networkResponse: request => {
    networkCalls++;
    if (!online) throw new Error('offline');
    const bytes = models.get(request.url);
    assert.ok(bytes, 'only exact current scene model requests are fetched');
    return new Response(bytes, { status: 200, headers: { 'Content-Type': 'model/gltf-binary' } });
  } });
  for (const [url, bytes] of models) {
    const response = await harness.fetch(new Request(url));
    assert.deepEqual(new Uint8Array(await response.arrayBuffer()), new Uint8Array(bytes));
  }
  assert.equal(harness.cacheWrites.length, models.size);
  online = false;
  for (const [url, bytes] of models) {
    const restored = await harness.fetch(new Request(url));
    assert.deepEqual(new Uint8Array(await restored.arrayBuffer()), new Uint8Array(bytes));
  }
  assert.equal(networkCalls, models.size + Object.values(CAMPAIGN_VISTAS).flat().length,
    'only public scenery attempts a background refresh while cached model bytes are served');
  assert.equal(harness.cacheWrites.length, models.size);
  const resolver = readFileSync(new URL('../../demos/sound-seekers/src/assetUrls.js', import.meta.url), 'utf8');
  assert.match(resolver, /import\.meta\.glob\('[^']*\.\{glb,mp3,png,webp\}'/);
  assert.match(resolver, /query: '\?url&no-inline'/);
});

test("the offline worker returns uncached 206 audio without trying to cache it", async () => {
  const harness = createWorkerHarness({
    networkResponse: () => new Response(new Uint8Array(1024), {
      status: 206,
      headers: { "Content-Range": "bytes 0-1023/4344" }
    })
  });
  const response = await harness.fetch(new Request(AUDIO_URL, {
    headers: { Range: "bytes=0-1023" }
  }));

  assert.equal(response.status, 206);
  assert.equal((await response.arrayBuffer()).byteLength, 1024);
  assert.equal(harness.cacheWrites.length, 0);
});

test("the offline worker can still serve a warmed complete media file to a range request", async () => {
  const cachedResponse = new Response(new Uint8Array(4344), { status: 200 });
  const harness = createWorkerHarness({
    cachedResponse,
    networkResponse: () => { throw new Error("offline"); }
  });
  const response = await harness.fetch(new Request(AUDIO_URL, {
    headers: { Range: "bytes=0-1023" }
  }));

  assert.equal(response, cachedResponse);
  assert.equal(response.status, 200);
  assert.equal(harness.cacheWrites.length, 0);
});

test("a same-origin recovery action can activate a corrected waiting worker", async () => {
  const harness = createWorkerHarness({
    networkResponse: () => new Response(null, { status: 200 })
  });

  await harness.message({ type: "LP_ACTIVATE_UPDATE" });

  assert.equal(harness.skipWaitingCalls, 1);
});

test("the worker can warm and replay only the approved landscape files, including the three new Blender kits", async () => {
  const models = new Map(Object.values(CAMPAIGN_VISTAS).flat().map(path => [
    path, readFileSync(new URL('../../public'+path, import.meta.url))
  ]));
  let online = true;
  const harness = createWorkerHarness({ networkResponse: request => {
    if (!online) throw new Error("offline");
    const data = models.get(new URL(request.url).pathname);
    assert.ok(data);
    return new Response(data, { headers: { "Content-Type":"model/gltf-binary" } });
  } });
  const kit = CAMPAIGN_VISTAS.meadow[2];
  await harness.message({
    type: "LP_WARM_QUEST_ASSETS", requestId: "vista-check",
    urls: [...models.keys(), kit+".backup", kit+"/extra", "https://elsewhere.example"+kit]
  });
  assert.equal(harness.messages[0].requested, models.size);
  assert.equal(harness.messages[0].completed, models.size);
  assert.equal(harness.cacheWrites.length, models.size);
  online = false;
  for (const [path, bytes] of models) {
    const response = await harness.fetch(new Request("https://literacy.guide"+path));
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes);
  }
});

test("the offline worker warms canonical book-character art without accepting generic game assets", async () => {
  const harness = createWorkerHarness({
    networkResponse: () => new Response(new Uint8Array([1, 2, 3]), { status: 200 })
  });
  const characterUrl = "/game-assets/sound-seekers/characters/muddy/outfit-willow-wand.webp";
  await harness.message({
    type: "LP_WARM_QUEST_ASSETS",
    requestId: "character-warm-test",
    chapterId: "star-reach",
    urls: [characterUrl, "/game-assets/unrelated/private.bin"]
  });

  assert.equal(harness.cacheWrites.length, 1);
  assert.equal(new URL(harness.cacheWrites[0].request, "https://literacy.guide").pathname, characterUrl);
  assert.deepEqual(JSON.parse(JSON.stringify(harness.messages)), [{
    type: "LP_QUEST_WARM_COMPLETE",
    buildId: "range-test",
    requestId: "character-warm-test",
    chapterId: "star-reach",
    requested: 1,
    completed: 1,
    failed: 0
  }]);
});

test("campaign warming caches its exact canonical audio roots and excludes private data and unrelated audio", async () => {
  const harness = createWorkerHarness({ networkResponse: () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }) });
  const allowed = [
    "/audio/sound-seekers/campaign/stage-meadow-01-problem.mp3",
    "/audio/phonemes/reviewed/canonical.mp3",
    "/audio/production/en-US/isolated_word/canonical.mp3",
    "/audio/production/en-US/supplemental/canonical.mp3",
    "/audio/production/en-US/pattern/canonical.mp3"
  ];
  await harness.message({ type: "LP_WARM_QUEST_ASSETS", requestId: "mission-warm", chapterId: "meadow-01-1",
    urls: [...allowed, "/api/student_progress", "/audio/production/en-US/private/answer.mp3",
      "https://private.example/audio/sound-seekers/campaign/answer.mp3"] });
  assert.deepEqual(harness.cacheWrites.map(item => new URL(item.request, "https://literacy.guide").pathname), allowed);
  assert.equal(harness.messages[0].requested, allowed.length);
  assert.equal(harness.messages[0].completed, allowed.length);
  assert.equal(harness.messages[0].failed, 0);
});

test("a warmed campaign prompt remains playable offline without caching a partial range response", async () => {
  const cached = new Response(new Uint8Array(2222), { status: 200 });
  const harness = createWorkerHarness({ cachedResponse: cached, networkResponse: () => { throw new Error("offline"); } });
  const response = await harness.fetch(new Request("https://literacy.guide/audio/sound-seekers/campaign/stage-meadow-01-problem.mp3",
    { headers: { Range: "bytes=0-511" } }));
  assert.equal(response, cached);
  assert.equal((await response.arrayBuffer()).byteLength, 2222);
  assert.equal(harness.cacheWrites.length, 0);
});

test("painted question and banner images warm once and remain available without a network", async () => {
  let online=true;
  const harness=createWorkerHarness({networkResponse:()=>{if(!online)throw new Error('offline');return new Response(new Uint8Array([82,73,70,70]),{status:200});}});
  const urls=['/images/sound-seekers/questions/towel-example.webp','/game-assets/sound-seekers/question-art/landscape-day.webp'];
  await harness.message({type:'LP_WARM_QUEST_ASSETS',urls:[...urls,'/api/student_progress','https://foreign.example/images/sound-seekers/questions/private.webp']});
  assert.equal(harness.cacheWrites.length,urls.length);
  online=false;
  for(const url of urls)assert.equal((await harness.fetch(new Request('https://literacy.guide'+url))).status,200);
});

 test("offline precache follows selected v2 runtime without reviving emitted legacy chunks", async () => {
  const {selectQuestExecutablePolicy}=await import("../../tools/checkQuestOffline.mjs");
  const chunk=(fileName,imports=[],extra={})=>({type:"chunk",fileName,imports,dynamicImports:[],code:"",...extra});
  const bundle={
    "assets/main.js":chunk("assets/main.js",[],{isEntry:true}),
    "assets/SoundSeekersRoute-new.js":chunk("assets/SoundSeekersRoute-new.js",[],{dynamicImports:["assets/ActiveStage-new.js"]}),
    "assets/ActiveStage-new.js":chunk("assets/ActiveStage-new.js"),
    "assets/QuestRoot-old.js":chunk("assets/QuestRoot-old.js",["assets/QuestPixelWorld-old.js"]),
    "assets/QuestPixelWorld-old.js":chunk("assets/QuestPixelWorld-old.js")
  };
  const build=source=>{const emitted=[];questOfflinePlugin().generateBundle.handler.call({emitFile:item=>emitted.push(item)}, {}, source);return JSON.parse(emitted.find(item=>item.fileName==="offline-build.json").source);};
  const current=build(bundle);
  assert.ok(!current.precache.includes("/assets/ActiveStage-new.js"));
  assert.ok(current.questExecutable.assets.includes("/assets/ActiveStage-new.js"));
  assert.ok(!current.precache.some(url=>/QuestRoot|QuestPixelWorld/.test(url)));
  assert.equal(selectQuestExecutablePolicy(current.precache,current.questExecutable).mode,"v2");
  const legacy={...bundle};delete legacy["assets/SoundSeekersRoute-new.js"];delete legacy["assets/ActiveStage-new.js"];
  const old=build(legacy);assert.equal(selectQuestExecutablePolicy(old.precache,old.questExecutable).mode,"legacy");
  const explicitPreview=build({...bundle,"assets/preview.js":chunk("assets/preview.js",["assets/QuestRoot-old.js"],{isEntry:true})});
  assert.throws(()=>selectQuestExecutablePolicy(explicitPreview.precache,explicitPreview.questExecutable),/legacy QuestRoot/);
 });

test("activity code and styles stay deferred while Home includes its own styles", () => {
  const chunk = (fileName, extra = {}) => ({ type: "chunk", fileName, imports: [], dynamicImports: [], code: "", ...extra });
  const emitted = [];
  questOfflinePlugin().generateBundle.handler.call({ emitFile: item => emitted.push(item) }, {}, {
    "assets/main.js": chunk("assets/main.js", { isEntry: true }),
    "assets/home.js": chunk("assets/home.js", {
      modules: { "/src/components/StudentHomePage.jsx": {} },
      viteMetadata: { importedCss: new Set(["assets/home.css"]) }
    }),
    "assets/home.css": { type: "asset", fileName: "assets/home.css", source: "" },
    "assets/teacher.css": { type: "asset", fileName: "assets/teacher.css", source: "" },
    "assets/SoundSeekersRoute-now.js": chunk("assets/SoundSeekersRoute-now.js", {
      viteMetadata: { importedCss: new Set(["assets/quest.css"]) }
    }),
    "assets/quest.css": { type: "asset", fileName: "assets/quest.css", source: "" }
  });
  const build = JSON.parse(emitted.find(item => item.fileName === "offline-build.json").source);
  assert.ok(build.precache.includes("/assets/home.js"));
  assert.ok(build.precache.includes("/assets/home.css"));
  assert.ok(!build.precache.includes("/assets/teacher.css"));
  assert.ok(!build.precache.includes("/assets/quest.css"));
  assert.ok(build.questExecutable.assets.includes("/assets/quest.css"));
});

test("only an explicit Quest visit warms its build-matched executable pack", async () => {
  const harness = createWorkerHarness({
    networkResponse: () => new Response(new Uint8Array([1]), { status: 200 }),
    questAssets: ["https://literacy.guide/assets/quest.js", "https://literacy.guide/assets/quest.css"]
  });
  await harness.message({ type: "LP_OFFLINE_STATUS" });
  assert.equal(harness.cacheWrites.length, 0);
  await harness.message({ type: "LP_WARM_QUEST_EXECUTABLE" });
  assert.equal(harness.cacheWrites.length, 2);
  assert.equal(harness.messages.at(-1).type, "LP_QUEST_EXECUTABLE_READY");
  assert.equal(harness.messages.at(-1).failed, 0);
});

test("failed route warmups never report offline readiness", async () => {
  const harness = createWorkerHarness({
    networkResponse: () => { throw new Error("offline"); },
    questAssets: ["https://literacy.guide/assets/quest.js"]
  });
  await harness.message({ type: "LP_WARM_QUEST_EXECUTABLE" });
  assert.equal(harness.messages.at(-1).failed, 1);
});

test("every offline assessment pack includes the pupil route even when its code and CSS split from the questions", () => {
  const emitted = [];
  questOfflinePlugin().generateBundle.handler.call({ emitFile: row => emitted.push(row) }, {}, {
    "assets/main.js": { type: "chunk", isEntry: true, fileName: "assets/main.js", imports: [], modules: {}, code: "shell" },
    "assets/route.js": { type: "chunk", fileName: "assets/route.js", imports: ["assets/mock.js"],
      modules: { "/src/components/progress/ProgressCheckPage.jsx": {} },
      viteMetadata: { importedCss: new Set(["assets/route.css"]) }, code: "route" },
    "assets/route.css": { type: "asset", fileName: "assets/route.css", source: "styles" },
    "assets/mock.js": { type: "chunk", fileName: "assets/mock.js", imports: [],
      modules: { "/src/components/progress/LiteracyMockPage.jsx": {} }, code: "questions" }
  });
  const { mockExecutable } = JSON.parse(emitted.find(row => row.fileName === "offline-build.json").source);
  for (const pack of [mockExecutable.assets, ...Object.values(mockExecutable.byVersion), ...Object.values(mockExecutable.mixedByVersion)]) {
    for (const path of ["/assets/route.js", "/assets/route.css", "/assets/mock.js"]) assert.ok(pack.includes(path), path);
  }
});

test('assessment offline packs retain current assessment code, bank and styles without eagerly downloading older banks',()=>{
 const emitted=[];
 questOfflinePlugin().generateBundle.handler.call({emitFile:row=>emitted.push(row)}, {}, {
  'assets/main.js':{type:'chunk',isEntry:true,fileName:'assets/main.js',imports:[],modules:{},code:'shell'},
  'assets/mock.js':{type:'chunk',fileName:'assets/mock.js',imports:['assets/helper.js'],dynamicImports:['assets/old-bank.js'],modules:{'/src/components/progress/LiteracyMockPage.jsx':{}},viteMetadata:{importedCss:new Set(['assets/mock.css'])},code:'mock'},
  'assets/helper.js':{type:'chunk',fileName:'assets/helper.js',imports:[],modules:{},code:'helpers'},
  'assets/current-bank.js':{type:'chunk',fileName:'assets/current-bank.js',imports:[],modules:{'/src/data/generated/literacyMockRuntimeV12.generated.js':{}},code:'current'},
  'assets/v11-mixed.js':{type:'chunk',fileName:'assets/v11-mixed.js',imports:[],modules:{'/src/data/generated/literacyMockRuntimeV11.generated.js':{}},code:'retained v11'},
  'assets/v10-mixed.js':{type:'chunk',fileName:'assets/v10-mixed.js',imports:[],modules:{'/src/data/generated/literacyMockRuntimeV10.generated.js':{}},code:'retained v10'},
  'assets/full-bank.js':{type:'chunk',fileName:'assets/full-bank.js',imports:[],modules:{'/src/data/literacyMockBank.js':{}},code:'full publications'},
  ...Object.fromEntries([
   ['skill','v3/banks/digraphs.v3.generated'],['games','learnGamesData'],['beats','drumTrailContent'],
   ['cycle','generated/cyclePracticeInstructionAudio.generated'],['map','generated/adventureMapInstructionAudio.generated'],
   ...[15,16,17,18].map(version=>['edition-'+version, 'literacyMockV'+version])
  ].map(([name,source])=>{
   const fileName='assets/'+name+'.js';
   return [fileName,{type:'chunk',fileName,imports:[],modules:{['/src/data/'+source+'.js']:{}},code:source}];
  })),
  'assets/v3-bank.js':{type:'chunk',fileName:'assets/v3-bank.js',imports:[],modules:{'/src/data/generated/literacyMockV3.generated.js':{}},code:'v3'},
  'assets/old-bank.js':{type:'chunk',fileName:'assets/old-bank.js',imports:[],modules:{'/src/data/generated/literacyMockV1.generated.js':{}},code:'old'},
  'assets/mock.css':{type:'asset',fileName:'assets/mock.css',source:'styles'}
 });
 const manifest=JSON.parse(emitted.find(row=>row.fileName==='offline-build.json').source);
 assert.equal(manifest.mockExecutable.contentVersion,LITERACY_MOCK_VERSION);
 assert.deepEqual(Object.keys(manifest.mockExecutable.byVersion),LITERACY_MOCK_VERSIONS);
 assert.deepEqual(manifest.mockExecutable.assets,['/assets/current-bank.js','/assets/helper.js','/assets/mock.css','/assets/mock.js']);
 assert.deepEqual(mockExecutableAssets(manifest,{contentVersion:'literacy-mock-v12',mixed:true}),manifest.mockExecutable.assets);
 assert.ok(mockExecutableAssets(manifest,{contentVersion:'literacy-mock-v12',mixed:false}).includes('/assets/full-bank.js'));
 for(const version of [10,11]) {
  const assets=mockExecutableAssets(manifest,{contentVersion:`literacy-mock-v${version}`,mixed:true});
  assert.ok(assets.includes(`/assets/v${version}-mixed.js`));
  assert.ok(!assets.includes('/assets/current-bank.js'));
  assert.ok(!assets.includes('/assets/full-bank.js'));
 }
 const activities=emitted.find(row=>row.fileName.startsWith('assets/offline-activities-'));
 assert.ok(manifest.precache.includes('/'+activities.fileName));
 assert.deepEqual(JSON.parse(activities.source).mockAssets,manifest.mockExecutable.assets);
 for(const version of LITERACY_MOCK_VERSIONS){
  const edition=Number(version.split('-v')[1]);
  const full=mockExecutableAssets(manifest,{contentVersion:version,mixed:false});
  for(const name of ['skill','games','beats','cycle','map']){
   const path='/assets/'+name+'.js';
   assert.equal(full.includes(path),edition>=4,version+' '+name);
   assert.ok(!manifest.precache.includes(path));
   for(const pack of Object.values(manifest.mockExecutable.mixedByVersion))assert.ok(!pack.includes(path));
  }
  for(const v of [15,16,17,18])assert.equal(full.includes('/assets/edition-'+v+'.js'),v<=edition,version+' '+v);
 }
 assert.ok(manifest.mockExecutable.byVersion['literacy-mock-v3'].includes('/assets/v3-bank.js'));
 assert.ok(!manifest.mockExecutable.byVersion['literacy-mock-v3'].includes('/assets/old-bank.js'));
 assert.ok(manifest.mockExecutable.byVersion['literacy-mock-v1'].includes('/assets/old-bank.js'));
 assert.ok(!manifest.precache.includes('/assets/mock.js'));
});

test('assessment and cold-start caches retain the lazy auth and RPC validators needed after a disconnected reload',()=>{
 const emitted=[];
 questOfflinePlugin().generateBundle.handler.call({emitFile:row=>emitted.push(row)}, {}, {
  'assets/main.js':{type:'chunk',isEntry:true,fileName:'assets/main.js',imports:[],modules:{},code:'shell'},
  'assets/mock.js':{type:'chunk',fileName:'assets/mock.js',imports:[],modules:{'/src/components/progress/LiteracyMockPage.jsx':{}},code:'mock'},
  'assets/client.js':{type:'chunk',fileName:'assets/client.js',imports:['assets/schema.js'],modules:{'/src/data/boundaries/client.js':{}},code:'rpc validators'},
  'assets/auth.js':{type:'chunk',fileName:'assets/auth.js',imports:['assets/schema.js'],modules:{'/src/data/boundaries/auth.js':{}},code:'auth validator'},
  'assets/auth-entry.js':{type:'chunk',fileName:'assets/auth-entry.js',imports:['assets/auth.js'],modules:{},facadeModuleId:'/src/data/boundaries/auth.js',code:'auth re-export'},
  'assets/schema.js':{type:'chunk',fileName:'assets/schema.js',imports:[],modules:{},code:'schema'},
  'assets/old-bank.js':{type:'chunk',fileName:'assets/old-bank.js',imports:[],modules:{'/src/data/generated/literacyMockV1.generated.js':{}},code:'historical bank'}
 });
 const manifest=JSON.parse(emitted.find(row=>row.fileName==='offline-build.json').source);
 for(const path of ['/assets/client.js','/assets/auth.js','/assets/auth-entry.js','/assets/schema.js']) {
  assert.ok(manifest.precache.includes(path),`Cold-start validator absent: ${path}`);
  assert.ok(manifest.mockExecutable.assets.includes(path),`Assessment validator absent: ${path}`);
 }
 assert.ok(!manifest.mockExecutable.assets.includes('/assets/old-bank.js'));
});

test('the English assessment pack retains its actual Latin font faces without downloading every script and fallback format',()=>{
 const emitted=[];
 const fonts=['reader-latin-400-normal.woff2','reader-latin-400-normal.woff','reader-devanagari-400-normal.woff2','unrelated-latin-700-normal.woff2','andika-latin-400-normal-hash.woff2'];
 const bundle={
  'assets/app.js':{type:'chunk',isEntry:true,fileName:'assets/app.js',imports:[],modules:{},viteMetadata:{importedCss:new Set(['assets/app.css'])},code:'app'},
  'assets/app.css':{type:'asset',fileName:'assets/app.css',source:'@font-face{font-family:Andika;src:url(/assets/andika-latin-400-normal-hash.woff2)}@font-face{font-family:other;src:url(/assets/unrelated-latin-700-normal.woff2)}'},
  'assets/mock.js':{type:'chunk',fileName:'assets/mock.js',imports:[],modules:{'/src/components/progress/LiteracyMockPage.jsx':{}},viteMetadata:{importedCss:new Set(['assets/mock.css'])},code:'mock'},
  'assets/mock.css':{type:'asset',fileName:'assets/mock.css',source:'@font-face{font-family:reader;src:url(/assets/reader-latin-400-normal.woff2) format("woff2"),url(/assets/reader-latin-400-normal.woff) format("woff");unicode-range:U+0000-00FF,U+0131;}@font-face{font-family:reader;src:url(/assets/reader-devanagari-400-normal.woff2);unicode-range:U+0900-097F;}'}
 };
 for(const file of fonts)bundle['assets/'+file]={type:'asset',fileName:'assets/'+file,source:'font'};
 questOfflinePlugin().generateBundle.handler.call({emitFile:row=>emitted.push(row)},{},bundle);
 const pack=JSON.parse(emitted.find(row=>row.fileName==='offline-build.json').source).mockExecutable.assets;
 assert.ok(pack.includes('/assets/reader-latin-400-normal.woff2'));
 assert.ok(pack.includes('/assets/andika-latin-400-normal-hash.woff2'));
 assert.ok(!pack.some(path=>/devanagari|unrelated|\.woff$/.test(path)),pack.join('\n'));
});

test("the installed worker reads pinned image and activity tables on a cold offline restart", async () => {
  const emitted = [];
  const roots = Array.from({ length: 400 }, (_, index) => 'assets/deferred-game-module-' + index + '.js');
  const entry = 'assets/SoundSeekersRoute-test.js';
  const chunk = fileName => ({ fileName, type: 'chunk', imports: [], dynamicImports: [], code: '' });
  questOfflinePlugin().generateBundle.handler.call({ emitFile: item => emitted.push(item) }, {}, {
    [entry]: { ...chunk(entry), dynamicImports: roots },
    ...Object.fromEntries(roots.map(file => [file, chunk(file)]))
  });
  const shell = emitted.find(item => item.fileName === 'sw.js').source;
  const build = JSON.parse(emitted.find(item => item.fileName === 'offline-build.json').source);
  assert.ok(Buffer.byteLength(shell) <= 16_000);
  const files = new Map();
  for (const item of emitted.filter(asset => asset.fileName.startsWith('assets/offline-'))) {
    const path = '/' + item.fileName;
    const digest = createHash('sha256').update(item.source).digest();
    assert.ok(build.precache.includes(path));
    assert.ok(path.endsWith('-' + digest.toString('hex').slice(0, 16) + '.json'));
    assert.ok(shell.includes('sha256-' + digest.toString('base64')));
    files.set(path, item.source);
  }
  assert.equal(files.size, 2);
  const table = name => JSON.parse([...files].find(([path]) => path.startsWith('/assets/offline-' + name + '-'))[1]);
  assert.deepEqual(table('activities').questAssets, build.questExecutable.assets);
  const [image, revision] = Object.entries(table('pictures').repaired)[0];
  const origin = 'https://literacy.guide';
  const messages = [], listeners = new Map(), lookups = [];
  const cache = {
    async match(value) {
      const url = typeof value === 'string' ? value : value.url;
      lookups.push(url);
      if (files.has(url)) return new Response(files.get(url));
      if (url === origin + image + '?v=' + revision) return new Response('reviewed');
      if (build.questExecutable.assets.includes(url)) return new Response('retained');
      throw Error('unexpected cache lookup ' + url);
    }
  };
  runInNewContext(shell, {
    Request, URL, caches: { async open() { return cache; } },
    fetch: () => { throw Error('offline'); },
    self: { location: { origin }, addEventListener: (type, handler) => listeners.set(type, handler) }
  });
  const receive = new Promise((resolve, reject) => listeners.get('message')({
    data: { type: 'LP_WARM_QUEST_EXECUTABLE' },
    source: { postMessage: message => messages.push(message) },
    waitUntil: p => p.then(resolve, reject)
  }));
  await receive;
  assert.equal(messages[0].failed, 0);
  assert.deepEqual(lookups.filter(url => url.endsWith('.js')), build.questExecutable.assets);
  for (const suffix of ['', '?v=old']) {
    const response = await new Promise(resolve => listeners.get('fetch')({
      request: new Request(origin + image + suffix), respondWith: resolve
    }));
    assert.equal(await response.text(), 'reviewed');
  }
  assert.equal(lookups.filter(path => files.has(path)).length, 2, 'each table loaded once');
});

test('a full offline preview installs the exact campaign once within the worker size budget', async () => {
  const emitted = [];
  const files = Array.from({ length: 500 }, (_, i) => 'assets/scene-companion-' + i + '-a1b2c3d4.js');
  const entry = 'assets/SoundSeekersRoute-a1b2c3d4.js';
  const chunk = fileName => ({ fileName, type: 'chunk', imports: [], dynamicImports: [], code: '' });
  questOfflinePlugin({ includeQuestPreview: true }).generateBundle.handler.call(
    { emitFile: item => emitted.push(item) }, {}, {
      [entry]: { ...chunk(entry), dynamicImports: files },
      ...Object.fromEntries(files.map(file => [file, chunk(file)]))
    }
  );
  const content = path => emitted.find(item => '/' + item.fileName === path)?.source;
  const shell = content('/sw.js');
  const build = JSON.parse(content('/offline-build.json'));
  assert.equal(build.questExecutable.assets.length, files.length + 1);
  assert.ok(Buffer.byteLength(shell) <= 16_000, 'full campaign exceeded 16 KB');
  const listeners = new Map(), writes = [], messages = [], fetched = [];
  const origin = 'https://literacy.guide';
  const cache = {
    async match() { return undefined; },
    async put(url) { writes.push(url); }
  };
  runInNewContext(shell, {
    URL, caches: { async open() { return cache; } },
    Request: class extends Request {
      constructor(url, options) { super(new URL(url, origin), options); }
    },
    async fetch(request) {
      const path = new URL(request.url).pathname;
      fetched.push(path);
      const body = content(path);
      if (path.startsWith('/assets/offline-')) {
        assert.equal(request.integrity, 'sha256-' + createHash('sha256').update(body).digest('base64'));
      }
      return new Response(body || 'executable');
    },
    self: { location: { origin }, addEventListener: (type, handler) => listeners.set(type, handler) }
  });
  let installing;
  listeners.get('install')({ waitUntil: work => { installing = work; } });
  await installing;
  assert.deepEqual(fetched.sort(), build.precache);
  assert.deepEqual(writes.sort(), build.precache);
  listeners.get('message')({ data: { type: 'LP_OFFLINE_STATUS' }, source: { postMessage: m => messages.push(m) } });
  assert.equal(messages[0].precached, build.precache.length);
});
