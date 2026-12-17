import { festive, fredoka, loadCanvasFonts, nunito } from "../editor/fonts";
import { stampInfo, stampKinds } from "./stamps";

const count = ["zero", "one", "two", "three", "four", "five", "six"];

const W = 1600;
const H = 1130;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Draw the "all stamps" certificate and return it as a PNG data URL.
 *  `kinds` are the stamps to show: all of them, or the original four for an older certificate. */
export async function drawCertificate(name: string, earnedOn: Date, kinds = stampKinds) {
  await loadCanvasFonts();
  const [rudy, ...stamps] = await Promise.all([loadImage("/images/rudy-wave.png"), ...kinds.map((k) => loadImage(stampInfo[k].image))]);

  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const display = fredoka.style.fontFamily;
  const fancy = festive.style.fontFamily;
  const body = nunito.style.fontFamily;

  // Paper + snow dots
  ctx.fillStyle = "#FFF8ED";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(201,228,242,.55)";
  for (let i = 0; i < 90; i++) {
    ctx.beginPath();
    ctx.arc((i * 337) % W, (i * 211) % H, 3 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }

  // Candy-stripe outer frame, gold inner line
  ctx.save();
  roundRect(ctx, 24, 24, W - 48, H - 48, 48);
  ctx.lineWidth = 28;
  ctx.setLineDash([34, 34]);
  ctx.strokeStyle = "#E85D5D";
  ctx.stroke();
  ctx.restore();
  roundRect(ctx, 70, 70, W - 140, H - 140, 32);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#F5C66A";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#39765A";
  ctx.font = `600 34px ${display}`;
  ctx.fillText("CHRISTMAS WONDERLAND", W / 2, 160);

  ctx.fillStyle = "#E85D5D";
  ctx.font = `700 92px ${fancy}`;
  ctx.fillText("Certificate of Christmas Magic", W / 2, 270);

  ctx.fillStyle = "#8A7568";
  ctx.font = `600 34px ${body}`;
  ctx.fillText("This certifies that", W / 2, 350);

  // Name, shrunk to fit
  const who = name.trim() || "A Wonderful Elf";
  let size = 96;
  do {
    ctx.font = `600 ${size}px ${display}`;
    size -= 4;
  } while (ctx.measureText(who).width > 1100 && size > 40);
  ctx.fillStyle = "#59443A";
  ctx.fillText(who, W / 2, 460);
  ctx.fillStyle = "#F5C66A";
  ctx.fillRect(W / 2 - 300, 488, 600, 6);

  ctx.fillStyle = "#8A7568";
  ctx.font = `600 34px ${body}`;
  ctx.fillText(`collected all ${count[kinds.length] ?? kinds.length} Christmas Passport stamps and is an`, W / 2, 560);
  ctx.fillText("official North Pole Creator!", W / 2, 606);

  // The stamps, centred in a row
  // Five stamps sit a little left and closer together so the last label clears Rudy.
  const five = kinds.length > 4;
  const gap = five ? 220 : 250;
  const mid = five ? W / 2 - 70 : W / 2;
  kinds.forEach((k, i) => {
    const cx = mid + (i - (kinds.length - 1) / 2) * gap;
    const cy = 760;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((i % 2 ? 1 : -1) * 6 * Math.PI) / 180);
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = stampInfo[k].ring;
    ctx.stroke();
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.drawImage(stamps[i], -62, -62, 124, 124);
    ctx.restore();
    ctx.fillStyle = "#59443A";
    ctx.font = `600 ${five ? 20 : 24}px ${display}`;
    ctx.fillText(stampInfo[k].name, cx, cy + 135);
  });

  // Date + Rudy's "signature"
  ctx.textAlign = "left";
  ctx.fillStyle = "#8A7568";
  ctx.font = `600 26px ${body}`;
  ctx.fillText(earnedOn.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }), 140, 1010);
  ctx.textAlign = "right";
  ctx.font = `700 44px ${fancy}`;
  ctx.fillStyle = "#39765A";
  ctx.fillText("Rudy the Reindeer", W - 330, 1010);
  ctx.drawImage(rudy, W - 320, H - 330, 240, 240);

  return c.toDataURL("image/png");
}
