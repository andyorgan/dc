// Pure review only: no dispatch, authorization or browser APIs.
const deny = reason => ({reviewPassed:false, executionAllowed:false, reason});
export function reviewTarget(expected, observed) {
  if (!expected || !observed || observed.leaseHeld !== true) return deny('LEASE_MISSING');
  if (typeof expected.windowId !== 'string' || !expected.windowId ||
      typeof expected.tabId !== 'string' || !expected.tabId ||
      observed.windowId !== expected.windowId || observed.selectedTabId !== expected.tabId ||
      observed.foreground !== true) return deny('TARGET_CHANGED');
  if (!Number.isFinite(observed.ageMs) || observed.ageMs < 0 || observed.ageMs > 500 ||
      observed.freshHostObservation !== true) return deny('OBSERVATION_STALE');
  if (observed.modal !== false || observed.coordinateCalibrationPassed !== true)
    return deny('UNVERIFIED_UI');
  let url;
  try { url = new URL(observed.url); } catch { return deny('ORIGIN_MISMATCH'); }
  if (!['https://beyourlover.com','https://www.beyourlover.com'].includes(url.origin) ||
      !['/test_crontab2/kod','/test_crontab2/kod/'].includes(url.pathname) ||
      url.username || url.password) return deny('ORIGIN_MISMATCH');
  if (expected.folder !== 'qd202612127f3b' || observed.folder !== expected.folder)
    return deny('FOLDER_MISMATCH');
  if (expected.file !== 'qd202612127f3b.txt' || observed.file !== expected.file ||
      observed.fileMatchCount !== 1) return deny('FILE_MISMATCH');
  if (expected.phase !== 'select' && expected.phase !== 'download') return deny('UNSUPPORTED_PHASE');
  if (expected.phase === 'download' &&
      (!Array.isArray(observed.selectedFiles) || observed.selectedFiles.length !== 1 ||
       observed.selectedFiles[0] !== expected.file || observed.downloadControlCount !== 1))
    return deny('SELECTION_UNVERIFIED');
  return {reviewPassed:true, executionAllowed:false, reason:'REVIEW_ONLY'};
}
