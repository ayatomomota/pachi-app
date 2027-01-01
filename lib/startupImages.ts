// iPhone のホーム画面から開いたとき、最初の画面が届くまで表示する起動画面。
// iOS は、画面とぴったり同じ大きさの画像だけを使う（どれにも合わない機種では、何も表示されない）。
// 新しい大きさの機種が出たら、ここと public/splash/ の画像を増やす
export const IPHONE_SCREENS = [
  { width: 320, height: 568, ratio: 2 }, // SE（第1世代）
  { width: 375, height: 667, ratio: 2 }, // SE（第2・3世代）、8
  { width: 414, height: 736, ratio: 3 }, // 8 Plus
  { width: 375, height: 812, ratio: 3 }, // X、XS、11 Pro、12 mini、13 mini
  { width: 414, height: 896, ratio: 2 }, // XR、11
  { width: 414, height: 896, ratio: 3 }, // XS Max、11 Pro Max
  { width: 390, height: 844, ratio: 3 }, // 12、13、14、16e
  { width: 428, height: 926, ratio: 3 }, // 12 Pro Max、13 Pro Max、14 Plus
  { width: 393, height: 852, ratio: 3 }, // 14 Pro、15、15 Pro、16
  { width: 430, height: 932, ratio: 3 }, // 14 Pro Max、15 Plus、15 Pro Max、16 Plus
  { width: 402, height: 874, ratio: 3 }, // 16 Pro、17、17 Pro
  { width: 420, height: 912, ratio: 3 }, // Air
  { width: 440, height: 956, ratio: 3 }, // 16 Pro Max、17 Pro Max
];

// 画像の大きさは、画面の幅と高さに ratio を掛けたピクセル数
export const STARTUP_IMAGES = IPHONE_SCREENS.flatMap(
  ({ width, height, ratio }) =>
    ["light", "dark"].map((theme) => ({
      url: `/splash/${width * ratio}x${height * ratio}-${theme}.png`,
      media: `screen and (device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${theme})`,
    }))
);
