import { resolveLiteracyMockAudioPath, publishedAssessmentAudioPath } from '../../src/data/literacyMockAudioDelivery.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createMockOfflineMedia,prepareMockOfflineMedia,mockOfflineMediaPaths,mockOfflineMediaAssetLimit,MOCK_OFFLINE_MEDIA_MAX_ASSETS } from '../../src/utils/literacyMockOfflineMedia.js';
import { loadLiteracyMockBank } from '../../src/data/literacyMockBank.js';
import { withRepairedImageVersion } from '../../src/utils/repairedImageVersion.js';
import { readFile } from 'node:fs/promises';
test('word corrections retain the published cue identity and never replay a superseded cached take', async () => {
 const env = environment();
 const path = '/audio/production/en-US/isolated_word/fit-1257b065e3.mp3';
 const repaired = resolveLiteracyMockAudioPath(path);
 assert.equal(repaired, '/audio/production/en-US/isolated_word/fit-77a429110b.mp3');
 assert.equal(publishedAssessmentAudioPath(repaired), path);
 assert.equal(publishedAssessmentAudioPath(path), path);
 assert.equal(resolveLiteracyMockAudioPath('blob:retained'), 'blob:retained');
 assert.equal(resolveLiteracyMockAudioPath('/audio/fit.mp3'), '/audio/fit.mp3');
 env.entries.set(path, new Response(new Uint8Array([8]), {headers:{'content-type':'audio/mpeg'}}));
 const online = await prepareMockOfflineMedia([path], env.options);
 assert.deepEqual(env.fetched.map(row => row.path), [repaired]);
 assert.equal(online.has([path]), true);
 assert.equal(online.bytes, 3);
 assert.match(online.resolve(path), /^blob:/);
 online.dispose();
 const offline = await prepareMockOfflineMedia([path], {...env.options, fetcher: async () => { throw Error('offline'); }});
 assert.equal(offline.has([path]), true);
 assert.equal(offline.bytes, 3);
 offline.dispose();
});
function environment({failPut=false}={}) {
 const entries=new Map(), fetched=[], revoked=[];let created=0;
 return {fetched,revoked,entries,options:{
  cacheStorage:{open:async()=>({match:async key=>entries.get(key)?.clone(),put:async(key,value)=>{if(failPut)throw Error('quota');entries.set(key,value.clone());}})},
  fetcher:async(path,options)=>{fetched.push({path,options});return new Response(new Uint8Array([1,2,3]),{headers:{'content-type':path.includes('/audio/')?'audio/mpeg':'image/png'}});},
  createObjectURL:()=>`blob:fixture-${++created}`,revokeObjectURL:url=>revoked.push(url)
 }};
}
test('the exact public media pack reads back before readiness, reuses retained bytes offline and keeps atlas/audio identities original',async()=>{
 const env=environment(), paths=mockOfflineMediaPaths([{requiredAudioPaths:['/audio/a.mp3'],requiredImagePaths:['/images/atlas.png#sprite=4']}]);
 assert.deepEqual(paths,['/audio/a.mp3','/images/atlas.png']);
 const first=await prepareMockOfflineMedia(paths,env.options);assert.equal(first.assets,2);assert.equal(first.bytes,6);
 assert.match(first.resolve('/images/atlas.png#sprite=4'),/^blob:fixture-\d+#%2Fimages%2Fatlas.png$/);
 first.resolve('/audio/a.mp3');
 assert.ok(env.fetched.every(row=>row.options.credentials==='omit'));first.dispose();assert.equal(env.revoked.length,2);
 const again=await prepareMockOfflineMedia(paths,{...env.options,fetcher:()=>{throw Error('offline');}});assert.equal(again.assets,2);again.dispose();
});
test('storage failure, missing media and private URLs never authorize an offline question',async()=>{
 const denied=environment({failPut:true});await assert.rejects(()=>prepareMockOfflineMedia(['/audio/a.mp3'],denied.options),/quota/);
 const missing=environment();await assert.rejects(()=>prepareMockOfflineMedia(['/audio/a.mp3'],{...missing.options,fetcher:async()=>new Response('missing',{status:404})}),/unavailable/);
 for(const path of ['/api/student','https://elsewhere/audio/a.mp3','/images/../private']) await assert.rejects(()=>prepareMockOfflineMedia([path],missing.options),/unavailable/);
 assert.equal(missing.fetched.length,0);
});

test('a repaired image ignores old canonical cache bytes, retains exact new bytes and reloads offline under canonical caller keys',async()=>{
 const path='/media/initial-sounds/images/t/table.webp',transport=withRepairedImageVersion(path);
 assert.notEqual(transport,path,'This regression requires the reviewed repair to have an explicit transport revision');
 const env=environment(),oldBytes=new Uint8Array([9,8,7]);
 const currentBytes=await readFile(new URL('../../public'+path,import.meta.url));
 env.entries.set(path,new Response(oldBytes,{headers:{'content-type':'image/webp'}}));
 let served;
 const media=await prepareMockOfflineMedia([path],{...env.options,
  fetcher:async(url,options)=>{env.fetched.push({path:url,options});return new Response(currentBytes,{headers:{'content-type':'image/webp'}});},
  createObjectURL:blob=>{served=blob;return 'blob:reviewed-table';}});
 assert.deepEqual(env.fetched.map(row=>row.path),[transport]);
 assert.equal(media.has([path]),true);assert.equal(media.assets,1);
 assert.equal(media.resolve(path),'blob:reviewed-table#'+encodeURIComponent(path));
 assert.deepEqual(Buffer.from(await served.arrayBuffer()),currentBytes);
 assert.deepEqual(Buffer.from(await env.entries.get(transport).clone().arrayBuffer()),currentBytes);
 assert.deepEqual(new Uint8Array(await env.entries.get(path).clone().arrayBuffer()),oldBytes,'Unrelated legacy storage is not rewritten as approved');
 media.dispose();
 const reload=await prepareMockOfflineMedia([path],{...env.options,fetcher:()=>{throw Error('offline');}});
 assert.equal(reload.has([path]),true);reload.dispose();
});

test('old canonical repaired-image bytes cannot authorize readiness when the current revision is unavailable',async()=>{
 const env=environment(),path='/media/initial-sounds/images/t/table.webp';
 env.entries.set(path,new Response(new Uint8Array([9,8,7]),{headers:{'content-type':'image/webp'}}));
 let created=0;
 const media=await createMockOfflineMedia([path],{...env.options,fetcher:async()=>new Response('offline',{status:503}),createObjectURL:()=>{created++;return 'blob:old';}});
 await assert.rejects(()=>media.ensure([path]),/unavailable/);
 assert.equal(media.has([path]),false);assert.equal(media.assets,0);assert.equal(media.bytes,0);
 assert.equal(media.resolve(path),path);assert.equal(created,0,'Stale bytes never become question evidence');
 media.dispose();
});
test('an aborted media warmup disposes all created object URLs and cannot produce readiness',async()=>{
 const env=environment(), controller=new AbortController();controller.abort();
 await assert.rejects(()=>prepareMockOfflineMedia(['/audio/a.mp3'],{...env.options,signal:controller.signal}),/cancelled/);
 assert.equal(env.fetched.length,0);
});

test('a retained pack does not rewrite cached bytes or allocate hundreds of idle media URLs',async()=>{
 const env=environment();let writes=0,created=0;
 const open=env.options.cacheStorage.open;
 env.options.cacheStorage.open=async()=>{const cache=await open();return {...cache,put:async(...args)=>{writes++;await cache.put(...args);}};};
 env.options.createObjectURL=()=>`blob:lazy-${++created}`;
 const paths=['/audio/a.mp3','/audio/b.mp3','/images/picture.png'];
 const first=await prepareMockOfflineMedia(paths,env.options);
 assert.equal(created,0,'Preparing a large offline pool must not create a live URL for every possible question');
 const source=first.resolve(paths[0]);assert.equal(created,1);assert.equal(first.resolve(paths[0]),source);first.dispose();
 assert.equal(writes,3);
 const cached=await prepareMockOfflineMedia(paths,{...env.options,fetcher:()=>{throw Error('offline');}});
 assert.equal(writes,3,'Verified cache hits must not write every asset again');cached.dispose();
});

test('a stalled download times out, aborts its request and never declares the device ready',async()=>{
 const env=environment();let aborted=false;
 await assert.rejects(()=>prepareMockOfflineMedia(['/audio/stalled.mp3'],{...env.options,timeoutMs:20,
  fetcher:(_path,{signal})=>new Promise((_,reject)=>signal.addEventListener('abort',()=>{aborted=true;reject(Error('aborted'));},{once:true}))}),/timed out/);
 assert.equal(aborted,true);
});

test('an exhausted object-URL allocator falls back to the exact source without crashing question rendering',async()=>{
 const env=environment(),path='/audio/a.mp3';
 const pack=await prepareMockOfflineMedia([path],{...env.options,createObjectURL:()=>{throw Error('Device URL allocation failed');}});
 assert.equal(pack.resolve(path),path);pack.dispose();
});

test('a slow download that keeps receiving bytes does not time out as a frozen request',async()=>{
 const env=environment();let sent=0;
 const pack=await prepareMockOfflineMedia(['/audio/slow.mp3'],{...env.options,timeoutMs:30,
  fetcher:async()=>new Response(new ReadableStream({async pull(controller){await new Promise(resolve=>setTimeout(resolve,10));controller.enqueue(new Uint8Array([++sent]));if(sent===8)controller.close();}}),{headers:{'content-type':'audio/mpeg'}})});
 assert.equal(pack.bytes,8);pack.dispose();
});
test('reviewed legacy picture directories can be retained for the new material, while other media routes stay private',async()=>{
 const env=environment(),paths=['/media/vocabulary/images/towel.webp','/media/initial-sounds/images/t/table.webp','/media/final-sounds/images/b/cob.webp','/media/rhyming/images/tag.webp'];
 const pack=await prepareMockOfflineMedia(paths,env.options);assert.equal(pack.assets,4);pack.dispose();
 for(const path of ['/media/student/profile','/media/vocabulary/private/towel.webp','/media/vocabulary/images/../private'])
  await assert.rejects(()=>prepareMockOfflineMedia([path],env.options),/unavailable/);
});

test('every current V9 deliverable media path crosses the actual offline cache boundary',async()=>{
 const bank=(await loadLiteracyMockBank({contentVersion:'literacy-mock-v9'})).filter(item=>item.adaptiveMixedEligible || item.tutorialOnly);
 const paths=mockOfflineMediaPaths(bank);
 assert.ok(paths.includes('/media/final-sounds/images/b/cob.webp'),'The approved reading picture that blocked live preparation is covered.');
 for(let offset=0;offset<paths.length;offset+=MOCK_OFFLINE_MEDIA_MAX_ASSETS){
  const batch=paths.slice(offset,offset+MOCK_OFFLINE_MEDIA_MAX_ASSETS),env=environment();
  const pack=await prepareMockOfflineMedia(batch,env.options);
  assert.equal(pack.assets,batch.length);assert.equal(env.fetched.length,batch.length);
  for(const path of batch)pack.resolve(path);
  pack.dispose();assert.equal(env.revoked.length,batch.length);
 }
});


test('offline asset admission is selected only by the exact assigned publication',()=>{
 assert.equal(mockOfflineMediaAssetLimit('literacy-mock-v12'),1024);
 assert.equal(mockOfflineMediaAssetLimit('literacy-mock-v11'),1024);
 assert.equal(mockOfflineMediaAssetLimit('literacy-mock-v10'),768);
 assert.equal(mockOfflineMediaAssetLimit(),768);
});

const assetPaths=count=>Array.from({length:count},(_,index)=>`/audio/bounded-${index}.mp3`);
test('a replacement can admit its exact canonical paths while only a confirmed missing asset names a failed source', async () => {
 const env=environment(), missing='/audio/missing.mp3', transient='/audio/transient.mp3', itemPath='/images/replacement.webp';
 const media=await createMockOfflineMedia([missing,transient],{...env.options,fetcher:async(path,options)=>{
  if(path===missing)return new Response('',{status:404});
  if(path===transient)return new Response('',{status:503});
  return env.options.fetcher(path,options);
 }});
 await assert.rejects(()=>media.ensure([missing]),error=>error.missingPath===missing);
 await assert.rejects(()=>media.ensure([transient]),error=>error.missingPath===undefined);
 await assert.rejects(()=>media.ensure([itemPath]),/outside the authorized reserve/);
 assert.equal(media.admit(['/private/stimulus.png']),false);
 assert.equal(media.admit([`${itemPath}#mock-cell=4`]),true);
 await media.ensure([itemPath]);
 assert.equal(media.has([`${itemPath}#mock-cell=4`]),true);
 media.dispose();
 assert.equal(media.admit([itemPath]),false);
});

test('historical and unknown publications keep the 768-asset admission bound',async()=>{
 for(const contentVersion of [undefined,'literacy-mock-v1','literacy-mock-v9','literacy-mock-v10','literacy-mock-unknown']){
  const env=environment();
  const allowed=await createMockOfflineMedia(assetPaths(768),{...env.options,contentVersion});allowed.dispose();
  await assert.rejects(()=>createMockOfflineMedia(assetPaths(769),{...env.options,contentVersion}),/unavailable/);
  assert.equal(env.fetched.length,0,'Rejected reserves cannot launch a download');
 }
});

for(const contentVersion of ['literacy-mock-v11','literacy-mock-v12','literacy-mock-v13'])test(`${contentVersion} admits at most 1024 authorized small assets`,async()=>{
 const env=environment(),paths=assetPaths(1024);
 const media=await createMockOfflineMedia(paths,{...env.options,contentVersion});
 await media.ensure([paths[0],paths.at(-1)]);
 assert.equal(media.assets,2);assert.equal(media.bytes,6);
 await media.ensure(paths);
 assert.equal(media.assets,1024);assert.equal(media.bytes,3072);
 await assert.rejects(()=>media.ensure(['/audio/not-authorized.mp3']),/authorized/);
 assert.equal(media.admit(['/audio/exceeds-admission.mp3']),false);
 media.dispose();
 await assert.rejects(()=>createMockOfflineMedia(assetPaths(1025),{...env.options,contentVersion}),/unavailable/);
});

for(const contentVersion of ['literacy-mock-v10','literacy-mock-v11','literacy-mock-v12','literacy-mock-v13'])test(`${contentVersion} retains the exact 4-MiB file and 48-MiB total byte bounds`,async()=>{
 const env=environment(),headers={'content-type':'audio/mpeg'};
 await assert.rejects(()=>prepareMockOfflineMedia(['/audio/oversized.mp3'],{...env.options,contentVersion,
  fetcher:async()=>new Response(new Uint8Array(4*1024*1024+1),{headers})}),/exceeds/);
 // Cache hits enforce the same limits as downloads. Use real bounded blobs;
 // thirteen files of exactly 4 MiB cannot fit the unchanged 48-MiB pack.
 const cached={...env.options,contentVersion,cacheStorage:{open:async()=>({match:async()=>new Response(new Uint8Array(4*1024*1024),{headers})})}};
 const accepted=await prepareMockOfflineMedia(assetPaths(12),cached);
 assert.equal(accepted.bytes,48*1024*1024);accepted.dispose();
 await assert.rejects(()=>prepareMockOfflineMedia(assetPaths(13),cached),/exceeds/);
});

test('the audio resolver exposes only retained original bytes and releases that access on disposal',async()=>{
 const env=environment(),path='/audio/a.mp3';
 const media=await createMockOfflineMedia([path],env.options);
 assert.equal(media.resolve.readBlob(path),undefined);
 await media.ensure([path]);
 assert.deepEqual([...new Uint8Array(await media.resolve.readBlob(path).arrayBuffer())],[1,2,3]);
 assert.equal(media.resolve.readBlob('/audio/not-authorized.mp3'),undefined);
 assert.equal(env.revoked.length,0,'Reading bytes does not allocate an unnecessary object URL');
 media.dispose();assert.equal(media.resolve.readBlob(path),null);
});
