export const ICON_SIZE = 256; // 保存する画像の一辺（px）
export const ICON_BYTES_MAX = 200 * 1024;

// JPEG として保存できるデータか（画面側で JPEG に変換して送る）
export const isValidIcon = (data: Uint8Array) =>
  data.length > 3 &&
  data.length <= ICON_BYTES_MAX &&
  data[0] === 0xff &&
  data[1] === 0xd8 &&
  data[2] === 0xff;

// 画像を変えると URL も変わるので、ブラウザに長く保存しておける
export const iconUrl = (userId: string, version: Date | string) =>
  `/api/icon/${encodeURIComponent(userId)}?v=${new Date(version).getTime()}`;
