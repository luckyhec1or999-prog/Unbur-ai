# UNBLUR AI — Beginner Website

A small browser-based image enhancer and OCR reader. It runs locally in your browser; there is no backend or account required.

## What it does
- Opens image files (JPG, PNG, WEBP).
- Opens video files and lets you choose a frame.
- Adjusts brightness and contrast.
- Applies a simple sharpening filter.
- Downloads the adjusted image as PNG.
- Uses Tesseract.js OCR to read text that is visible in the image.

## Important limitation
This is an enhancement and text-reading tool, not a true recovery tool. If text has been deliberately pixelated, blurred beyond recognition, covered, or removed, the original details are not present in the pixels. Sharpening or AI cannot reliably recover them. OCR can also misread characters.

## Run it on a computer
1. Download and unzip `unblur-ai-website.zip`.
2. Open the folder.
3. Start a local web server in that folder:
   - Windows: open Terminal/Command Prompt in the folder and run `py -m http.server 8000`
   - macOS: open Terminal in the folder and run `python3 -m http.server 8000`
4. Open `http://localhost:8000` in your browser.

You can also open `index.html` directly for basic image editing. For best OCR compatibility, use a local web server and an internet connection (Tesseract.js is loaded from a public CDN).

## Put it online with GitHub Pages
1. Sign in to GitHub and create a new public repository, e.g. `unblur-ai`.
2. Upload `index.html`, `styles.css`, and `app.js` to the repository's main/root folder.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Choose the `main` branch and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish your site. Open the URL shown on the Pages screen.

## Use it on iPhone
You can host it with GitHub Pages using the steps above, then open the published website in Safari. Tap Share → Add to Home Screen if you want an app-like shortcut.

## Privacy
The image editing itself runs in the browser. The OCR library and language data are downloaded from the Tesseract.js CDN when OCR is used. The image is processed in your browser and is not sent to an UNBLUR AI server.
