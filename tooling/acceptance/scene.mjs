import { sleep } from './input.mjs';
export function canvasBox(client) {
  return client.evaluate(`(() => {
    const r = document.querySelector('.three-host canvas').getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  })()`);
}
/** Centroid (CSS px) of canvas pixels matching `test`, an expression over r, g, b. */
export async function findColor(client, box, test) {
  const clip = {
    x: box.left,
    y: box.top,
    width: box.width,
    height: box.height,
    scale: 1,
  };
  const shot = await client.send('Page.captureScreenshot', { format: 'png', clip });
  const found = await client.evaluate(`(async () => {
    const img = new Image();
    img.src = 'data:image/png;base64,${shot.data}';
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    let n = 0, sx = 0, sy = 0;
    for (let i = 0; i < px.length; i += 4) {
      const r = px[i], g = px[i + 1], b = px[i + 2];
      if (${test}) { n += 1; sx += (i / 4) % c.width; sy += Math.floor(i / 4 / c.width); }
    }
    return n ? { x: sx / n / img.width, y: sy / n / img.height, n } : null;
  })()`);
  if (!found) return null;
  return {
    x: box.left + found.x * box.width,
    y: box.top + found.y * box.height,
    n: found.n,
  };
}
/** Waits until camera motion stops, then returns where the matching colour sits. */
export async function settledColor(client, box, test) {
  let last = null;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    const now = await findColor(client, box, test);
    if (now && last && Math.hypot(now.x - last.x, now.y - last.y) < 1.5) return now;
    last = now;
    await sleep(300);
  }
  throw new Error('3D view did not settle on the expected colour');
}
