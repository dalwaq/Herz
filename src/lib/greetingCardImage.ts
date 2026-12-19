import { TEMPLATE_PX } from "./cropPhoto";

/**
 * The finished digital greeting card as one picture, ready to send or save: the card's drawing with
 * its message on a white pill near the bottom, laid out like the card on screen (see StickerArt).
 */
export async function greetingCardImage(src: string, text = ""): Promise<Blob | null> {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous"; // so the canvas can be saved (as in storyCardImage)
    img.src = src;
    await img.decode();
    const { w: W, h: H } = TEMPLATE_PX["card-digital"];
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    // Cover the card, centred, like object-cover on screen.
    const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);

    const message = text.trim();
    if (message) {
      // On screen the card is 240 wide with a 15px caption, 12px in from each side, 12% up from the bottom.
      const k = W / 240;
      const inset = 12 * k;
      const maxW = W - inset * 2;
      let size = 15 * k;
      const family = getComputedStyle(document.body).fontFamily || "sans-serif";
      ctx.font = `600 ${size}px ${family}`;
      while (ctx.measureText(message).width > maxW - 24 * k && size > 8 * k) {
        size -= k;
        ctx.font = `600 ${size}px ${family}`;
      }
      const padY = 4 * k;
      const pillH = size * 1.25 + padY * 2;
      const bottom = H * 0.88;
      ctx.fillStyle = "rgba(255,255,255,.85)";
      ctx.beginPath();
      ctx.roundRect(inset, bottom - pillH, maxW, pillH, pillH / 2);
      ctx.fill();
      ctx.fillStyle = "#15152a";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.direction = /[؀-ۿ]/.test(message) ? "rtl" : "ltr";
      ctx.fillText(message, W / 2, bottom - pillH / 2, maxW - 24 * k);
    }
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  } catch {
    return null;
  }
}
