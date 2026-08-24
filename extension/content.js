// LaunchList Content Script - Auto-fills forms
// This is scaffold - reads profile from chrome.storage and fills common fields

async function getProfile() {
  return new Promise(resolve => {
    chrome.storage.local.get(['launchlist_profile'], result => {
      resolve(result.launchlist_profile || null)
    })
  })
}

function fillField(selectors, value) {
  for (const sel of selectors) {
    const el = document.querySelector(sel)
    if (el && value) {
      el.focus()
      el.value = value
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
      console.log(`[LaunchList] Filled ${sel} with ${value.substring(0,20)}`)
      return true
    }
  }
  return false
}

async function autoFill() {
  const profile = await getProfile()
  if (!profile) {
    console.log('[LaunchList] No profile found in storage')
    return
  }

  // Common field selectors across directories
  const mappings = {
    name: ['input[name="name"]', 'input[name="title"]', 'input[name="product_name"]', '#name', '#title'],
    url: ['input[name="url"]', 'input[name="website"]', 'input[name="link"]', 'input[type="url"]', '#url', '#website'],
    tagline: ['input[name="tagline"]', 'input[name="pitch"]', 'input[name="slogan"]', '#tagline', '#pitch'],
    description: ['textarea[name="description"]', 'textarea[name="desc"]', 'textarea[name="pitch"]', '#description', '#desc'],
  }

  fillField(mappings.name, profile.name)
  fillField(mappings.url, profile.url)
  fillField(mappings.tagline, profile.tagline)
  fillField(mappings.description, profile.description)

  // Show badge
  const badge = document.createElement('div')
  badge.textContent = `✨ LaunchList filled ${profile.name} - Save 20h`
  badge.style.cssText = 'position:fixed;top:10px;right:10px;background:black;color:white;padding:8px 12px;border-radius:8px;z-index:999999;font-family:sans-serif;font-size:12px;'
  document.body.appendChild(badge)
  setTimeout(() => badge.remove(), 5000)
}

// Run on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', autoFill)
} else {
  autoFill()
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === 'fill') {
    autoFill().then(() => sendResponse({ ok: true }))
    return true
  }
})
