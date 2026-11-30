# Chrome Web Store listing

What to enter in the Chrome Web Store developer dashboard
(https://chrome.google.com/webstore/devconsole). Package: `sh tools/package-chrome.sh`.
Images: `node tools/store-images.mjs` writes them to `assets/chrome-store/`.

## Store listing

**Description**

Cookie Decliner answers cookie banners with "no" for you: it clicks "reject", or turns off every optional setting and saves, so websites track you less and the pop-ups go away.

It never clicks "accept". Before each click it reads the button text and skips buttons such as "Accept", "Agree" or "OK".

Some sites only let you pay or accept tracking. The extension hides that banner without answering it, then deletes the site's cookies and stored data when you close its last tab or 3 minutes after you leave. Coming back within 3 minutes keeps your session. This means the site and its partners can't use them to recognise you on your next visit.

It also sends the Global Privacy Control signal (Sec-GPC: 1).

It has no account, no ads and no tracking of its own, sends nothing to any server and stores only your two settings.

The banner rules come from the open-source DuckDuckGo autoconsent project. Source code: https://github.com/bearwithme17/cookie-decliner

**Category:** Privacy & Security
**Language:** English

**Store icon (128x128):** `extension/icons/icon-128.png`
**Screenshots (1280x800):** `assets/chrome-store/screenshot-1.png`, `assets/chrome-store/screenshot-2.png`
**Small promo tile (440x280):** `assets/chrome-store/promo-small.png`

**Homepage URL:** https://github.com/bearwithme17/cookie-decliner
**Support URL:** https://github.com/bearwithme17/cookie-decliner/issues

## Privacy practices

**Single purpose**

Declines cookie consent banners on websites for the user, and optionally deletes the cookies of sites that cannot be declined after the user leaves them.

**Permission justifications**

- `scripting`: Runs the consent-platform functions from the packaged autoconsent library inside the page's own context, where some consent banners (for example Sourcepoint and consentmanager) can only be answered through their JavaScript API. Also reads the origins of a pay-or-accept page's frames, so their site storage can be deleted too. Only functions packaged with the extension are run; no remote code.
- `declarativeNetRequestWithHostAccess`: Adds the Global Privacy Control header (Sec-GPC: 1) to requests, using one static rule file packaged with the extension.
- `cookies`: Deletes the cookies of a pay-or-accept site after the user leaves it (and of every site, if the user turns on that option). The extension only reads cookies to find the ones to delete; it never stores or sends them.
- `browsingData`: Deletes the site storage (localStorage, IndexedDB, cache storage, service workers) of the same sites, so they can't recognise the user on the next visit.
- `storage`: Saves the user's two settings, and keeps the list of sites waiting to be cleaned in session memory (cleared when the browser closes).
- `alarms`: Cleans a site 3 minutes after the user leaves it, even if the browser has unloaded the extension's service worker in the meantime.
- Host permission `*://*/*`: Cookie banners appear on any website, so the content scripts that find and decline them must run on every site. The same access is needed to delete a site's cookies and storage.

**Are you using remote code?** No. All JavaScript is packaged with the extension.

**Data usage:** Tick none of the data types. Certify all three statements (no selling, no unrelated use, no creditworthiness use).

**Privacy policy URL:** https://github.com/bearwithme17/cookie-decliner/blob/main/PRIVACY.md

## Distribution

Visibility: Public. Regions: all.
