// Set this to your live site before publishing the extension.
const DASHBOARD_URL = 'https://launchlist.com/dashboard'

function line(text, small) {
  const span = document.createElement(small ? 'span' : 'strong')
  span.textContent = text || ''
  if (small) span.style.fontSize = '11px'
  return span
}

document.addEventListener('DOMContentLoaded', async () => {
  const profileEl = document.getElementById('profile')
  const result = await chrome.storage.local.get(['launchlist_profile'])
  const profile = result.launchlist_profile
  profileEl.textContent = ''
  if (profile) {
    // textContent, never innerHTML: profile values are user data.
    profileEl.append(line(profile.name), document.createElement('br'), line(profile.url, true), document.createElement('br'), line(profile.tagline, true))
  } else {
    profileEl.append('No profile found.', document.createElement('br'), line('Open your LaunchList dashboard and save your profile, then it will sync here.', true))
  }

  document.getElementById('fill').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    chrome.tabs.sendMessage(tab.id, { action: 'fill' })
    window.close()
  })

  document.getElementById('open').addEventListener('click', () => {
    chrome.tabs.create({ url: DASHBOARD_URL })
  })
})
