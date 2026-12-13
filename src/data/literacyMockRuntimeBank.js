import { LITERACY_MOCK_VERSION } from '../policy/literacyMockVersions.js';
export { literacyMockTutorialIdsForVersion, scoreLiteracyMockResponse } from './literacyMockRuntimeContract.js';

const pending = new Map();
/** The mixed V10 route needs its published eligible items, not every legacy
 * authoring input. Fresh checks and historical sessions retain the full bank. */
export async function loadLiteracyMockRuntimeBank({contentVersion = LITERACY_MOCK_VERSION, mixed = false} = {}) {
  const key = `${contentVersion}:${mixed}`;
  if (!pending.has(key)) pending.set(key, (async()=>{
    if (mixed && contentVersion === 'literacy-mock-v18') {
      const { LITERACY_MOCK_RUNTIME_V18 } = await import('./generated/literacyMockRuntimeV18.generated.js');
      return LITERACY_MOCK_RUNTIME_V18.filter(item => item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v17') {
      const { LITERACY_MOCK_RUNTIME_V17 } = await import('./generated/literacyMockRuntimeV17.generated.js');
      return LITERACY_MOCK_RUNTIME_V17.filter(item => item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v16') {
      const { LITERACY_MOCK_RUNTIME_V16 } = await import('./generated/literacyMockRuntimeV16.generated.js');
      return LITERACY_MOCK_RUNTIME_V16.filter(item => item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v15') {
      const { LITERACY_MOCK_RUNTIME_V15 } = await import('./generated/literacyMockRuntimeV15.generated.js');
      return LITERACY_MOCK_RUNTIME_V15.filter(item => item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v14') {
      const { LITERACY_MOCK_RUNTIME_V14 } = await import('./generated/literacyMockRuntimeV14.generated.js');
      return LITERACY_MOCK_RUNTIME_V14.filter(item => item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v13') {
      const {LITERACY_MOCK_RUNTIME_V13} = await import('./generated/literacyMockRuntimeV13.generated.js');
      return LITERACY_MOCK_RUNTIME_V13.filter(item=>item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v12') {
      const {LITERACY_MOCK_RUNTIME_V12} = await import('./generated/literacyMockRuntimeV12.generated.js');
      return LITERACY_MOCK_RUNTIME_V12.filter(item=>item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v11') {
      const {LITERACY_MOCK_RUNTIME_V11} = await import('./generated/literacyMockRuntimeV11.generated.js');
      return LITERACY_MOCK_RUNTIME_V11.filter(item=>item.mediaReady);
    }
    if (mixed && contentVersion === 'literacy-mock-v10') {
      const { LITERACY_MOCK_RUNTIME_V10 } = await import('./generated/literacyMockRuntimeV10.generated.js');
      return LITERACY_MOCK_RUNTIME_V10.filter(item=>item.mediaReady);
    }
    const {loadLiteracyMockBank} = await import('./literacyMockBank.js');
    return loadLiteracyMockBank({contentVersion});
  })().catch(error=>{pending.delete(key);throw error;}));
  return pending.get(key);
}
