import { festive, fredoka, loadCanvasFonts } from "../editor/fonts";
import type { Creation } from "./store";

const W = 1600;
const blobImage = (b: Blob) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const url = URL.createObjectURL(b);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });

/** Polaroid-style memory collage of 2–6 creations on a festive red board. Returns a PNG data URL. */
export async function drawCollage(items: Creation[]) {
  await loadCanvasFonts();
  const imgs = await Promise.all(items.map((c) => blobImage(c.image)));
  const cols = items.length <= 2 ? 2 : items.length === 4 ? 2 : 3;
  const rows = Math.ceil(items.length / cols);
  const pad = 70;
  const head = 275;
  const cell = (W - pad * (cols + 1)) / cols;
  const H = head + rows * (cell + 70) + (rows - 1) * 30 + pad;

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#E85D5D";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.16)";
  for (let y = 20; y < H; y += 60)
    for (let x = (y / 60) % 2 ? 50 : 20; x < W; x += 60) {
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
    }

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFF8ED";
  ctx.font = `700 110px ${festive.style.fontFamily}`;
  ctx.fillText("Our Christmas Memories", W / 2, 140);
  ctx.font = `600 36px ${fredoka.style.fontFamily}`;
  ctx.fillStyle = "#F5C66A";
  ctx.fillText(`Christmas ${new Date().getFullYear()}`, W / 2, 195);

  // Center a short last row.
  items.forEach((item, i) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? items.length - row * cols : cols;
    const col = i % cols;
    const x0 = (W - (inRow * cell + (inRow - 1) * pad)) / 2;
    const x = x0 + col * (cell + pad);
    const y = head + row * (cell + 100);

    ctx.save();
    ctx.translate(x + cell / 2, y + cell / 2);
    ctx.rotate((((i * 7) % 5) - 2) * 0.02);
    ctx.shadowColor = "rgba(89,68,58,.35)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-cell / 2 - 16, -cell / 2 - 16, cell + 32, cell + 90);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#FFF8ED";
    ctx.fillRect(-cell / 2, -cell / 2, cell, cell);
    const img = imgs[i];
    const k = Math.min(cell / img.width, cell / img.height);
    ctx.drawImage(img, -(img.width * k) / 2, -(img.height * k) / 2, img.width * k, img.height * k);
    ctx.fillStyle = "#59443A";
    ctx.font = `600 34px ${fredoka.style.fontFamily}`;
    let title = item.title;
    while (ctx.measureText(title).width > cell - 20 && title.length > 4) title = title.slice(0, -2) + "…";
    ctx.fillText(title, 0, cell / 2 + 54);
    ctx.restore();
  });

  return c.toDataURL("image/png");
}
