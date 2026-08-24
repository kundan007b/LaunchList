document.addEventListener('DOMContentLoaded', async () => {
  const profileEl = document.getElementById('profile')
  const result = await chrome.storage.local.get(['launchlist_profile'])
  const profile = result.launchlist_profile
  if (profile) {
    profileEl.innerHTML = `<strong>${profile.name}</strong><br><span style="font-size:11px">${profile.url}<br>${profile.tagline}</span>`
  } else {
    profileEl.innerHTML = `No profile found. <br><span style="font-size:11px">Go to launchlist.com/dashboard and save your profile, then it will sync here.</span>`
  }

  document.getElementById('fill').addEventListener('click', async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    chrome.tabs.sendMessage(tab.id, { action: 'fill' })
    window.close()
  })

  document.getElementById('open').addEventListener('click', () => {
    chrome.tabs.create({ url: 'https://launchlist.com/dashboard' })
  })
})
