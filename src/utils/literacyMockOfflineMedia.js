import { resolveLiteracyMockAudioPath } from '../data/literacyMockAudioDelivery.js';
import { readMockAssetBlob } from './mockAssetDownload.js';
import { withRepairedImageVersion } from './repairedImageVersion.js';
import { resolveLiteracyMockImagePath } from '../data/literacyMockImageDelivery.js';

const CACHE_NAME = 'lp-mock-public-media-v1';
export const MOCK_OFFLINE_MEDIA_MAX_ASSETS = 768;
export const MOCK_OFFLINE_MEDIA_V11_MAX_ASSETS = 1024;
// The longer V11 route reserves more small recordings. Historical publications
// retain their original admission limit; all versions share the same byte caps.
export const mockOfflineMediaAssetLimit = contentVersion => ['literacy-mock-v11','literacy-mock-v12','literacy-mock-v13','literacy-mock-v14','literacy-mock-v15','literacy-mock-v16','literacy-mock-v17','literacy-mock-v18'].includes(contentVersion)
  ? MOCK_OFFLINE_MEDIA_V11_MAX_ASSETS : MOCK_OFFLINE_MEDIA_MAX_ASSETS;

function validMockMediaPath(path) {
  return /^\/(?:audio|images|media\/(?:vocabulary|initial-sounds|final-sounds|rhyming)\/images)\/[A-Za-z0-9_./%-]+$/.test(path)
    && !path.includes('..');
}

export function mockOfflineMediaPaths(items, extras = []) {
  return [...new Set([...items.flatMap(item => [...item.requiredAudioPaths,...item.requiredImagePaths]),...extras]
    .map(path => path.split('#')[0]))];
}

/** Retain exact authorized assets on demand; queued alternatives never delay the current question. */
export async function createMockOfflineMedia(paths, { cacheStorage = globalThis.caches, fetcher = globalThis.fetch,
  signal, timeoutMs = 15000, onProgress, contentVersion,
  createObjectURL = blob => URL.createObjectURL(blob), revokeObjectURL = url => URL.revokeObjectURL(url) } = {}) {
  const assetLimit = mockOfflineMediaAssetLimit(contentVersion);
  if (!cacheStorage || !paths.length || paths.some(path => !validMockMediaPath(path)) || paths.length > assetLimit) throw new Error('Device media cache unavailable');
  const cache = await cacheStorage.open(CACHE_NAME), urls = new Map(), blobs = new Map();
  const allowed = new Set(paths), jobs = new Map(), active = new Set();
  let disposed = false, bytes = 0, backgroundActive = 0;
  async function retain(path, controller) {
    let timer, abort, renew;
    // Caller/allow-list identities stay canonical. Repaired media may only
    // reuse the cache entry for its current reviewed revision, never old bytes
    // retained under the canonical key by an earlier publication.
    const transportPath = path.startsWith('/audio/')
      ? resolveLiteracyMockAudioPath(path)
      : withRepairedImageVersion(resolveLiteracyMockImagePath(path));
    try {
      return await Promise.race([(async () => {
        let response = await cache.match(transportPath);
        const cached = response?.ok;
        if (!cached) {
          response = await fetcher(transportPath,{credentials:'omit',signal:controller.signal});
          if ([404, 410].includes(response.status)) throw Object.assign(new Error('Required media unavailable'), { missingPath: path });
          if (!response.ok || response.redirected) throw new Error('Required media unavailable');
        }
        const type = response.headers.get('content-type') || '';
        const requiredType = path.startsWith('/audio/') ? 'audio/' : 'image/';
        if (!type.startsWith(requiredType)) throw Object.assign(new Error('Required media has the wrong type'), cached ? {} : { missingPath: path });
        const blob = cached ? await response.blob() : await readMockAssetBlob(response,{maxBytes:4*1024*1024,signal:controller.signal,onProgress:()=>renew?.()});
        if (!blob.size || blob.size > 4*1024*1024) throw new Error('Required media exceeds device cache limits');
        if (disposed || controller.signal.aborted) throw new Error('Device media preparation cancelled');
        if (!cached) {
          // WebKit can miss a same-key record after reload but still keep its
          // storage entry. An overwrite then silently fails. Remove that stale
          // record only after the exact replacement bytes have arrived.
          await cache.delete?.(transportPath);
          await cache.put(transportPath,new Response(blob,{headers:{'content-type':type}}));
          const retained = await cache.match(transportPath);
          const retainedSize=retained?.ok ? (await retained.blob()).size : -1;
          if (retainedSize !== blob.size) throw new Error('Required media could not be retained');
        }
        return blob;
      })(),new Promise((_,reject) => {
        abort=()=>{controller.abort();reject(new Error('Device media preparation cancelled'));};
        signal?.addEventListener('abort',abort,{once:true});
        renew=()=>{clearTimeout(timer);timer=setTimeout(()=>{controller.abort();reject(new Error('Required media download timed out'));},timeoutMs);};
        renew();
        if(signal?.aborted)abort();
      })]);
    } finally { clearTimeout(timer);signal?.removeEventListener('abort',abort); }
  }
  function drain() {
    if (disposed) return;
    while (active.size < 4) {
      const job = [...jobs.values()].filter(row => !row.started && (row.priority > 1 || backgroundActive < 2))
        .sort((a, b) => b.priority - a.priority)[0];
      if (!job) break;
      job.started = true; job.background = job.priority <= 1;
      active.add(job); if (job.background) backgroundActive++;
      void retain(job.path, job.controller).then(blob => {
        if (disposed || job.controller.signal.aborted) throw new Error('Device media preparation cancelled');
        if (bytes + blob.size > 48*1024*1024) throw new Error('Required media exceeds device cache limits');
        bytes += blob.size; blobs.set(job.path, blob);
        onProgress?.({completed:blobs.size,total:allowed.size,bytes});
      }).then(() => finish(), error => finish(error));
      function finish(error) {
        jobs.delete(job.path); active.delete(job); if (job.background) backgroundActive--;
        if (error && !error.missingPath) {
          // An outage must not launch hundreds of doomed background requests.
          for (const queued of jobs.values()) if (!queued.started && (job.priority >= 2 || queued.priority < 2)) {
            jobs.delete(queued.path); queued.reject(error);
          }
        }
        drain();
        if (error) job.reject(error); else job.resolve();
      }
    }
  }
  function dispose() {
    if (disposed) return;
    disposed = true; signal?.removeEventListener('abort', dispose);
    for (const job of jobs.values()) {
      job.controller.abort(); job.reject(new Error('Device media preparation cancelled'));
    }
    jobs.clear();
    for (const row of urls.values()) revokeObjectURL(row.objectUrl);
    urls.clear(); blobs.clear();
  }
  signal?.addEventListener('abort', dispose, {once:true});
  if (signal?.aborted) dispose();
  const resolve = path => {
      const key=path.split('#')[0];
      if (!urls.has(key) && blobs.has(key)) {
        try {
          const objectUrl=createObjectURL(blobs.get(key));
          urls.set(key,{objectUrl,source:`${objectUrl}#${encodeURIComponent(key)}`});
        } catch { return resolveLiteracyMockImagePath(path); } // Playback/image receipts still gate the exact source.
      }
      return urls.get(key)?.source || resolveLiteracyMockImagePath(path);
  };
  // Audio preparation reads retained bytes directly. Fetching a blob URL is
  // disallowed by the production connect-src policy. Image callers still use
  // the ordinary source URL from this same resolver.
  resolve.readBlob = path => disposed ? null : blobs.get(path.split('#')[0]);
  return {
    get bytes() { return bytes; }, get assets() { return blobs.size; },
    has: requested => !disposed && requested.every(path => blobs.has(path.split('#')[0])),
    admit(requested) {
      const keys = new Set([...allowed, ...requested.map(path => path.split('#')[0])]);
      if (disposed || keys.size > assetLimit || [...keys].some(path => !validMockMediaPath(path))) return false;
      for (const path of keys) allowed.add(path);
      return true;
    },
    async ensure(requested, {priority = 2} = {}) {
      if (disposed) throw new Error('Device media preparation cancelled');
      const keys = [...new Set(requested.map(path => path.split('#')[0]))];
      if (keys.some(path => !allowed.has(path))) throw new Error('Required media is outside the authorized reserve');
      const waiting = keys.map(path => {
        if (blobs.has(path)) return Promise.resolve();
        let job = jobs.get(path);
        if (job) job.priority = Math.max(job.priority, priority);
        else {
          job = {path, priority, controller:new AbortController(), started:false};
          job.promise = new Promise((resolve, reject) => { job.resolve = resolve; job.reject = reject; });
          jobs.set(path, job);
        }
        return job.promise;
      });
      drain(); await Promise.all(waiting);
    },
    resolve, dispose,
  };
}

/** Full-pack compatibility for callers that explicitly require complete offline readiness. */
export async function prepareMockOfflineMedia(paths, options = {}) {
  const media = await createMockOfflineMedia(paths, options);
  try { await media.ensure(paths); return media; }
  catch (error) { media.dispose(); throw error; }
}
