# A Little Promise ♡

A personal, five-year friendship keepsake made with HTML, CSS, and JavaScript. No build step, account, backend, or API key needed.

## Make it yours

1. Open `index.html` in your browser.
2. Click **Make it personal** to enter your names, start date, and a note for her.
3. Read the six promises together. Each person types their own name and checks their own consent box on the same device.
4. Click **Seal our promise**, then **Print / save as PDF** for a keepsake.

The end date is five calendar years after the start date. A February 29 start ends on February 28 five years later. The agreement stays readable after that date so you can look back and choose whether to renew it. An expired chapter cannot be newly signed; choose a new start date to renew.

## Put it on GitHub Pages

1. Create a GitHub repository, then upload `index.html`, `style.css`, `script.js`, and the `assets` folder to its root. Keep `assets/her-photo.png` in that folder so the portrait loads. You can also include this README and `.nojekyll`.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, select your branch (usually `main`) and **/ (root)**, and save.
4. Open the website URL GitHub provides once deployment finishes.
5. Personalize the published page, then click **Share this little promise** at the bottom. Copy that personalized link and send it to her as the surprise.

These steps follow [GitHub’s publishing-source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site). A GitHub Pages website is public, so include only details you are comfortable sharing.

If you prefer the names and note to appear for everyone at the plain website URL, edit the `defaults()` function near the top of `script.js` before uploading. Set `start` to a date such as `'2026-12-24'` instead of `localDate()` if you want a fixed start date for every new visitor.

## What gets saved

- Names, date, note, and completed signatures are saved in this browser’s local storage. Unfinished signatures are not saved.
- Personalized links include the names, start date, and note. These details are readable by anyone who has the link; the encoding is not encryption. Signatures are excluded.
- Signatures do not sync between devices. Both people sign together on one device. A typed name is a personal keepsake, not verified identity.
- Clearing browser data, using a different browser, or using private browsing can remove your saved copy. Keep the PDF if it matters to you.
- Opening a different personalized link replaces the active local copy. Save a signed PDF before opening a different promise.
- No signature data is sent to a server. Google Fonts loads the typefaces; system fonts are used if it is unavailable.

The text celebrates closeness while preserving each person’s choice and respecting future relationships. It is a personal expression of care.

## Her photo

The hero uses your supplied photo at `assets/her-photo.png`, in a paper keepsake frame. The original image file is preserved. CSS fits it inside the frame, with the focus toward the top so her face stays visible on small screens. To replace it later, save another photo at the same path or change the image source in `index.html`. The photo will be visible to visitors when you publish the site.

## Local preview

You can open the HTML directly, or serve the folder with:

```sh
python3 -m http.server 8080
```

Then open `http://localhost:8080`. Clipboard access may need HTTPS or localhost; the share dialog also lets you copy the link manually. Native browser dialogs, local storage, date inputs, and printing are used. The page supports small screens, keyboard navigation, and reduced motion.
