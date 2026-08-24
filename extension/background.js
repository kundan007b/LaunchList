// Background service worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('LaunchList extension installed')
})

// Sync profile from LaunchList website localStorage to chrome.storage when user visits dashboard
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url && tab.url.includes('launchlist')) {
    chrome.scripting.executeScript({
      target: { tabId },
      func: () => {
        const profile = localStorage.getItem('launchlist_profile')
        if (profile) {
          return profile
        }
        return null
      }
    }).then(results => {
      if (results && results[0] && results[0].result) {
        chrome.storage.local.set({ launchlist_profile: JSON.parse(results[0].result) })
      }
    })
  }
})
