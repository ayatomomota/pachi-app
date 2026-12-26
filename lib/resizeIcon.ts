import { ICON_SIZE } from "./icon";

// 選んだ画像の中央を正方形に切り抜き、縮小して JPEG にする（ブラウザ専用）。
// 描き直すので、撮影場所などの付加情報は送信されない。画像として読めなければ例外を投げる
export const resizeIcon = async (file: File): Promise<Blob> => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = ICON_SIZE;
    const context = canvas.getContext("2d");
    if (!context || side === 0) throw new Error("画像を描画できません。");
    context.imageSmoothingQuality = "high";
    // JPEG は透過できないので、透明な部分は白にする
    context.fillStyle = "#fff";
    context.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
    context.drawImage(
      image,
      (image.naturalWidth - side) / 2,
      (image.naturalHeight - side) / 2,
      side,
      side,
      0,
      0,
      ICON_SIZE,
      ICON_SIZE
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
    if (!blob) throw new Error("画像を変換できません。");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
};
