// Draws one wallpaper on a canvas. The colours and fonts come from the "Domeo Brand" design system.
(function () {
  const COLOR = {
    bluDomeo: "#366FFF",
    bluProfondo: "#133168",
    bluNotte: "#1B2743",
    grigioChiaro: "#F7F7F7",
    bianco: "#FFFFFF",
    gialloAccento: "#FFC30F",
  };

  let images = null;

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  // Load the fonts and the logos one time, before the first drawing.
  async function prepare() {
    if (images) return images;
    await Promise.all(
      ["400", "600", "700", "800"].map((weight) => document.fonts.load(`${weight} 40px Inter`))
    );
    const entries = await Promise.all(
      Object.entries(window.DOMEO_BRAND_ASSETS).map(async ([name, src]) => [name, await loadImage(src)])
    );
    images = Object.fromEntries(entries);
    return images;
  }

  function setFont(ctx, weight, size) {
    ctx.font = `${weight} ${size}px Inter, "Helvetica Neue", Arial, sans-serif`;
  }

  // Split a text into lines that are not wider than maxWidth.
  function wrapLines(ctx, text, maxWidth) {
    const lines = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  // Make the font smaller until the text is on one line.
  function fitSize(ctx, text, weight, size, maxWidth) {
    setFont(ctx, weight, size);
    while (size > 10 && ctx.measureText(text).width > maxWidth) {
      size *= 0.95;
      setFont(ctx, weight, size);
    }
    return size;
  }

  // Write a text block. Return the y position under the block.
  function drawText(ctx, text, opts) {
    const { x, y, size, weight, color, maxWidth, lineHeight = 1.2, align = "left", spacing = 0 } = opts;
    setFont(ctx, weight, size);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "top";
    ctx.letterSpacing = `${spacing}px`;
    const lines = wrapLines(ctx, text, maxWidth);
    lines.forEach((line, i) => ctx.fillText(line, x, y + i * size * lineHeight));
    ctx.letterSpacing = "0px";
    return y + lines.length * size * lineHeight;
  }

  // Draw an image with a given width. Return its height.
  function drawImageWidth(ctx, image, x, y, width) {
    const height = (width * image.height) / image.width;
    ctx.drawImage(image, x, y, width, height);
    return height;
  }

  function vCard(profile) {
    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${profile.lastName};${profile.firstName};;;`,
      `FN:${profile.firstName} ${profile.lastName}`,
      `ORG:${profile.company}`,
      `TITLE:${profile.role}`,
      `EMAIL;TYPE=WORK:${profile.email}`,
      `TEL;TYPE=WORK,VOICE:${profile.phone.replace(/\s+/g, "")}`,
      `URL:https://${profile.website}`,
      "END:VCARD",
    ].join("\r\n");
  }

  // Draw a QR code in a square. Round the module edges to full pixels: then there are no gaps.
  function drawQr(ctx, text, x, y, size, color, level) {
    window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
    const qr = window.qrcode(0, level);
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const cell = size / count;
    ctx.fillStyle = color;
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (!qr.isDark(row, col)) continue;
        const x0 = Math.round(x + col * cell);
        const y0 = Math.round(y + row * cell);
        ctx.fillRect(x0, y0, Math.round(x + (col + 1) * cell) - x0, Math.round(y + (row + 1) * cell) - y0);
      }
    }
  }

  function eyebrowText(event, withDate) {
    const parts = [event.name, event.city];
    if (withDate) parts.push(event.shortDate);
    if (event.stand) parts.push(event.stand);
    return parts.join(" · ").toUpperCase();
  }

  // Layouts "Istituzionale" (dark) and "Chiaro" (light): left aligned text, QR code with contact at the bottom.
  function drawEditorial(ctx, W, H, event, profile, img, theme) {
    const u = W / 100;
    const margin = 8 * u;
    const maxWidth = W - 2 * margin;
    const dark = theme === "dark";
    const c = dark
      ? { bg: COLOR.bluProfondo, title: COLOR.bianco, text: "rgba(255,255,255,0.82)", eyebrow: COLOR.gialloAccento,
          line: COLOR.bluDomeo, cta: COLOR.gialloAccento, qr: COLOR.bluProfondo, logo: img["logo-bianco"],
          mark: img["icona-bianco"], markAlpha: 0.06 }
      : { bg: COLOR.grigioChiaro, title: COLOR.bluProfondo, text: COLOR.bluNotte, eyebrow: COLOR.bluDomeo,
          line: COLOR.gialloAccento, cta: COLOR.bluDomeo, qr: COLOR.bluProfondo, logo: img["logo-blu"],
          mark: img["icona-blu"], markAlpha: 0.05 };

    ctx.fillStyle = c.bg;
    ctx.fillRect(0, 0, W, H);

    // The Domeo mark, large and faint, behind the clock of the lock screen.
    ctx.globalAlpha = c.markAlpha;
    drawImageWidth(ctx, c.mark, W * 0.36, H * 0.05, W * 1.0);
    ctx.globalAlpha = 1;

    let y = H * 0.385;
    y += drawImageWidth(ctx, c.logo, margin, y, 30 * u) + 7 * u;

    const eyebrow = eyebrowText(event, true);
    const eyebrowSize = fitSize(ctx, eyebrow, 700, 3.3 * u, maxWidth);
    y = drawText(ctx, eyebrow, { x: margin, y, size: eyebrowSize, weight: 700, color: c.eyebrow, maxWidth: W,
      spacing: eyebrowSize * 0.08 }) + 3.5 * u;

    y = drawText(ctx, event.headline, { x: margin, y, size: 9 * u, weight: 800, color: c.title, maxWidth,
      lineHeight: 1.1 }) + 2.5 * u;
    y = drawText(ctx, event.claim, { x: margin, y, size: 3.9 * u, weight: 400, color: c.text, maxWidth: maxWidth * 0.95,
      lineHeight: 1.35 }) + 4 * u;

    ctx.fillStyle = c.line;
    ctx.fillRect(margin, y, 14 * u, 0.7 * u);
    y += 0.7 * u + 5 * u;

    // The QR code card and the contact.
    const q = 30 * u;
    ctx.save();
    if (!dark) {
      ctx.shadowColor = "rgba(19,49,104,0.12)";
      ctx.shadowBlur = 3 * u;
      ctx.shadowOffsetY = 0.8 * u;
    }
    ctx.fillStyle = COLOR.bianco;
    ctx.beginPath();
    ctx.roundRect(margin, y, q, q, 3 * u);
    ctx.fill();
    ctx.restore();
    drawQr(ctx, vCard(profile), margin + 2.4 * u, y + 2.4 * u, q - 4.8 * u, c.qr, "M");

    const x2 = margin + q + 6 * u;
    const colWidth = W - margin - x2;
    let y2 = y + 0.6 * u;
    y2 = drawText(ctx, `${profile.firstName} ${profile.lastName}`, { x: x2, y: y2, size: 5 * u, weight: 700,
      color: c.title, maxWidth: colWidth }) + 0.8 * u;
    y2 = drawText(ctx, `${profile.role}, ${profile.company}`, { x: x2, y: y2, size: 3.4 * u, weight: 400,
      color: c.text, maxWidth: colWidth, lineHeight: 1.3 }) + 3.2 * u;
    y2 = drawText(ctx, "Inquadra e salva il contatto", { x: x2, y: y2, size: 3.2 * u, weight: 600,
      color: c.cta, maxWidth: colWidth, lineHeight: 1.3 }) + 1.2 * u;
    y2 = drawText(ctx, profile.email, { x: x2, y: y2, size: 3.2 * u, weight: 400, color: c.text, maxWidth: W });
    drawText(ctx, profile.website, { x: x2, y: y2 + 0.6 * u, size: 3.2 * u, weight: 400, color: c.text, maxWidth: W });
  }

  // Layout "Networking": a large QR code in the centre, on blu-domeo.
  function drawNetworking(ctx, W, H, event, profile, img) {
    const u = W / 100;
    const cx = W / 2;
    ctx.fillStyle = COLOR.bluDomeo;
    ctx.fillRect(0, 0, W, H);

    let y = H * 0.39;
    const eyebrow = eyebrowText(event, false);
    const eyebrowSize = fitSize(ctx, eyebrow, 700, 3.3 * u, 84 * u);
    y = drawText(ctx, eyebrow, { x: cx, y, size: eyebrowSize, weight: 700, color: COLOR.bianco, maxWidth: W,
      align: "center", spacing: eyebrowSize * 0.08 }) + 3.5 * u;
    y = drawText(ctx, "Inquadra e salva il mio contatto", { x: cx, y, size: 6.8 * u, weight: 800, color: COLOR.bianco,
      maxWidth: 80 * u, align: "center", lineHeight: 1.12 }) + 5 * u;

    const q = 58 * u;
    const qx = cx - q / 2;
    ctx.fillStyle = COLOR.bianco;
    ctx.beginPath();
    ctx.roundRect(qx, y, q, q, 4 * u);
    ctx.fill();
    drawQr(ctx, vCard(profile), qx + 4 * u, y + 4 * u, q - 8 * u, COLOR.bluProfondo, "H");

    // The Domeo mark in the centre of the QR code. Error correction "H" keeps the code readable.
    const badge = 12 * u;
    const bx = cx - badge / 2;
    const by = y + q / 2 - badge / 2;
    ctx.fillStyle = COLOR.bianco;
    ctx.beginPath();
    ctx.roundRect(bx - 1.2 * u, by - 1.2 * u, badge + 2.4 * u, badge + 2.4 * u, 3 * u);
    ctx.fill();
    ctx.fillStyle = COLOR.bluDomeo;
    ctx.beginPath();
    ctx.roundRect(bx, by, badge, badge, 2.4 * u);
    ctx.fill();
    const mark = img["icona-bianco"];
    const mw = badge * 0.62;
    const mh = (mw * mark.height) / mark.width;
    ctx.drawImage(mark, cx - mw / 2, by + (badge - mh) / 2, mw, mh);
    y += q + 5.5 * u;

    y = drawText(ctx, `${profile.firstName} ${profile.lastName}`, { x: cx, y, size: 5.4 * u, weight: 700,
      color: COLOR.bianco, maxWidth: W, align: "center" }) + 1.6 * u;
    drawText(ctx, `${profile.role} · ${profile.company}`, { x: cx, y, size: 3.6 * u, weight: 400,
      color: "rgba(255,255,255,0.9)", maxWidth: W, align: "center" });
  }

  const LAYOUTS = [
    { id: "istituzionale", label: "Istituzionale", tone: "dark",
      draw: (ctx, W, H, e, p, img) => drawEditorial(ctx, W, H, e, p, img, "dark") },
    { id: "networking", label: "Networking", tone: "dark", draw: drawNetworking },
    { id: "chiaro", label: "Chiaro", tone: "light",
      draw: (ctx, W, H, e, p, img) => drawEditorial(ctx, W, H, e, p, img, "light") },
  ];

  async function render(canvas, layoutId, event, profile, phone) {
    const img = await prepare();
    const layout = LAYOUTS.find((l) => l.id === layoutId);
    canvas.width = phone.width;
    canvas.height = phone.height;
    const ctx = canvas.getContext("2d");
    layout.draw(ctx, phone.width, phone.height, event, profile, img);
  }

  window.DomeoWallpaper = { LAYOUTS, render, vCard };
})();
