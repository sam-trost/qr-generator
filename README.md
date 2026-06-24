# QR Code Generator

A simple website that generates QR codes and lets you overlay your own image in the center. Everything runs client-side in the browser — your content and uploaded image never leave the page.

## Features

- Generate a QR code from any URL or text
- Upload (or drag-and-drop) an image to place in the center
- Adjustable size, logo scale, and foreground/background colors
- High error correction (level H) so the code stays scannable with a logo
- Download the result as a PNG

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

This is a standard Next.js app — no extra configuration needed.

1. Push this repo to GitHub.
2. Import it at https://vercel.com/new.
3. Vercel auto-detects Next.js; just click **Deploy**.

Or with the CLI:

```bash
npm i -g vercel
vercel
```

## Built with

- [Next.js](https://nextjs.org/) (App Router)
- [qrcode](https://www.npmjs.com/package/qrcode)
