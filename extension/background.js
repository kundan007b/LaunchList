// Background service worker

// Only these sites may hand their saved profile to the extension. Add your live domain here.
const LAUNCHLIST_ORIGINS = ['https://launchlist.com', 'http://localhost:3000']

chrome.runtime.onInstalled.addListener(() => {
  console.log('LaunchList extension installed')
})

// Sync profile from the LaunchList website's localStorage to chrome.storage when the user visits it
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete' || !tab.url) return
  let origin
  try { origin = new URL(tab.url).origin } catch { return }
  if (!LAUNCHLIST_ORIGINS.includes(origin)) return
  chrome.scripting.executeScript({
    target: { tabId },
    func: () => localStorage.getItem('launchlist_profile'),
  }).then(results => {
    const raw = results && results[0] && results[0].result
    if (!raw) return
    try {
      chrome.storage.local.set({ launchlist_profile: JSON.parse(raw) })
    } catch {}
  }).catch(() => {})
})
