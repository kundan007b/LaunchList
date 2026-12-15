# LaunchList Chrome Extension

Scaffold for auto-filling directory forms.

## How it works
- Reads profile from `chrome.storage.local.launchlist_profile`
- Syncs from `localStorage.launchlist_profile` when you visit launchlist.com/dashboard (via background.js)
- Content script fills common selectors: name, url, tagline, description
- Popup shows profile + Fill button + Open Dashboard

## Install locally
1. Go to chrome://extensions, enable Developer Mode
2. Load unpacked -> select `extension/` folder
3. Go to launchlist.com/dashboard, save profile
4. Visit any directory submit page (e.g. betalist.com/submit) - it auto-fills or click extension icon -> Auto-fill

## Future
- Support 100+ specific selectors per directory (use paramMapping from lib/directories.ts)
- Add context menu: right-click -> Fill with LaunchList
- Add badge count of filled forms
- Publish to Chrome Web Store

Icons (icon16/48/128.png) are resized from app/icon.png. Before publishing, set your live domain in `background.js` (LAUNCHLIST_ORIGINS) and `popup.js` (DASHBOARD_URL).
