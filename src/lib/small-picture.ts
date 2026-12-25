/**
 * A square of at most 512 pixels from the middle of a picture, made here in the browser. A phone's photo is far too
 * big for a small circle, and it can say where it was taken. Drawing it again leaves that out.
 */
export async function smallPicture(file: File): Promise<Blob> {
  const address = URL.createObjectURL(file), picture = new Image();
  try {
    picture.src = address;
    await picture.decode();
    const { naturalWidth: w, naturalHeight: h } = picture, side = Math.min(w, h), size = Math.min(side, 512);
    const canvas = document.createElement("canvas"), pen = canvas.getContext("2d");
    if (!side || !pen) throw new Error("nothing to draw");
    canvas.width = canvas.height = size;
    pen.fillStyle = "#fff"; // Behind a picture that is partly see-through.
    pen.fillRect(0, 0, size, size);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(picture, (w - side) / 2, (h - side) / 2, side, side, 0, 0, size, size);
    return await new Promise((done, fail) => canvas.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), "image/jpeg", 0.9));
  } finally {
    URL.revokeObjectURL(address);
  }
}
