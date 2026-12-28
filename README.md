# Sakina

A Quran listening app for iPhone. Real reciters, the meaning of each verse, and passages, stories and hadith for how you are feeling.

## Get it on your iPhone (Windows, free)

**1. Build it on GitHub**
1. On github.com, create a new **private** repository called `sakina`.
2. Choose "uploading an existing file" and drag in everything inside this folder, including the `.github` folder. Press Commit.
3. Open the **Actions** tab. "Build iPhone app" starts by itself. When it turns green, open it and download **Sakina** at the bottom. Unzip it to get `Sakina.ipa`.

**2. Install it with Sideloadly**
1. Install iTunes and iCloud from Apple's website, not from the Microsoft Store. Then install Sideloadly from sideloadly.io.
2. Connect your iPhone by cable and tap Trust.
3. Drag `Sakina.ipa` into Sideloadly, enter your Apple ID, and press Start.

**3. Allow it on the iPhone (first time only)**
1. Settings > General > VPN & Device Management > your Apple ID > Trust.
2. Settings > Privacy & Security > Developer Mode > On, then restart.

The app stops opening after 7 days unless it is refreshed. Sideloadly can do this automatically while your laptop is on. If it expires, install the same file again on top. Do not delete the app first, or you lose your saved place.

If a build fails, open it in the Actions tab, copy the red error text and send it to Claude.

A private repository uses your free monthly GitHub minutes, and iPhone builds use them quickly. Every upload to the repository starts a new build.

## Good to know
- Recitation streams from everyayah.com, so listening needs internet. The Quran text, meanings and hadith are inside the app.
- Personal use only. The recordings and translations belong to their reciters and translators.
- Narrated hadith: put MP3 files in `assets/narration` and list them in `src/narration.ts`. A Listen button appears by itself.
- `scripts/build_data.py` shows exactly how verses and hadith were chosen and copied from their sources.
