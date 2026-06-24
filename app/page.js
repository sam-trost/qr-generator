"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";

export default function Home() {
  const [text, setText] = useState("https://vercel.com");
  const [size, setSize] = useState(400);
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [logoSrc, setLogoSrc] = useState(null);
  const [logoScale, setLogoScale] = useState(22); // % of QR width
  const [error, setError] = useState("");

  const canvasRef = useRef(null);
  const logoImgRef = useRef(null);

  const handleLogoChange = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoSrc(e.target.result);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const draw = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!text.trim()) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    try {
      // High error correction so the centered logo doesn't break scanning.
      await QRCode.toCanvas(canvas, text, {
        width: size,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: fgColor, light: bgColor },
      });
      setError("");

      if (logoSrc) {
        const ctx = canvas.getContext("2d");
        const logo = logoImgRef.current;
        if (logo && logo.complete && logo.naturalWidth) {
          const logoSize = (canvas.width * logoScale) / 100;
          const x = (canvas.width - logoSize) / 2;
          const y = (canvas.height - logoSize) / 2;
          const pad = logoSize * 0.12;

          // White rounded backing so the logo stays legible over the modules.
          ctx.save();
          ctx.fillStyle = bgColor;
          roundRect(
            ctx,
            x - pad,
            y - pad,
            logoSize + pad * 2,
            logoSize + pad * 2,
            logoSize * 0.18
          );
          ctx.fill();
          ctx.drawImage(logo, x, y, logoSize, logoSize);
          ctx.restore();
        }
      }
    } catch (err) {
      setError(err?.message || "Failed to generate QR code.");
    }
  }, [text, size, fgColor, bgColor, logoSrc, logoScale]);

  // Redraw when inputs change. If a logo is set, wait for it to load first.
  useEffect(() => {
    if (!logoSrc) {
      draw();
      return;
    }
    const img = new Image();
    img.onload = () => {
      logoImgRef.current = img;
      draw();
    };
    img.src = logoSrc;
  }, [draw, logoSrc]);

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "qrcode.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="container">
      <div className="header">
        <h1>QR Code Generator</h1>
        <p>Create a QR code and drop your own image in the center.</p>
      </div>

      <div className="grid">
        <div className="panel">
          <div className="field">
            <label htmlFor="text">Content (URL or text)</label>
            <textarea
              id="text"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://example.com"
            />
          </div>

          <div className="row">
            <div className="field">
              <label htmlFor="size">Size (px)</label>
              <input
                id="size"
                type="number"
                min={128}
                max={1024}
                step={16}
                value={size}
                onChange={(e) => setSize(Number(e.target.value) || 400)}
              />
            </div>
            <div className="field">
              <label htmlFor="logoScale">Logo size ({logoScale}%)</label>
              <input
                id="logoScale"
                type="range"
                min={10}
                max={30}
                value={logoScale}
                onChange={(e) => setLogoScale(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="row">
            <div className="field">
              <label>Foreground</label>
              <div className="color-row">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                />
                <input
                  type="text"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                />
              </div>
            </div>
            <div className="field">
              <label>Background</label>
              <div className="color-row">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                />
                <input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label>Center image (optional)</label>
            <label
              className="file-drop"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleLogoChange(e.dataTransfer.files?.[0]);
              }}
            >
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleLogoChange(e.target.files?.[0])}
              />
              Click to upload or drag an image here
            </label>
            {logoSrc && (
              <div className="logo-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoSrc} alt="logo preview" />
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setLogoSrc(null);
                    logoImgRef.current = null;
                  }}
                >
                  Remove
                </button>
              </div>
            )}
            <p className="hint">
              Uses high error correction so the QR stays scannable with a logo.
              Keep the logo under ~30% for reliable scanning.
            </p>
          </div>

          {error && <p className="error">{error}</p>}
        </div>

        <div className="panel preview">
          {text.trim() ? (
            <>
              <div className="canvas-wrap">
                <canvas ref={canvasRef} />
              </div>
              <div className="preview-actions">
                <button className="btn btn-primary" onClick={download}>
                  Download PNG
                </button>
              </div>
            </>
          ) : (
            <p className="empty">Enter some content to generate a QR code.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
