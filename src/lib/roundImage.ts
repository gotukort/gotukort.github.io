// Draws the image cropped to a circle, with a 2 px white border, for map.addImage.
export async function loadRoundImage(url: string, sizePx: number, pixelRatio: number): Promise<ImageData> {
  const img = new Image();
  img.src = url;
  await img.decode();

  const size = sizePx * pixelRatio;
  const r = size / 2;
  const border = 2 * pixelRatio;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(r, r, r, 0, 2 * Math.PI);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(r, r, r - border, 0, 2 * Math.PI);
  ctx.clip();
  // Cover the circle with the image's centered square.
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const inner = size - 2 * border;
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, border, border, inner, inner);

  return ctx.getImageData(0, 0, size, size);
}
