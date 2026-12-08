import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const sourceRoot = path.join(root, 'public', 'android-icons');
const targetRoot = path.join(root, 'android', 'app', 'src', 'main', 'res');
const densities = ['mipmap-mdpi', 'mipmap-hdpi', 'mipmap-xhdpi', 'mipmap-xxhdpi', 'mipmap-xxxhdpi'];

if (!fs.existsSync(targetRoot)) {
  throw new Error('Android project not found. Run `npx cap add android` first.');
}

for (const density of densities) {
  const source = path.join(sourceRoot, density);
  const target = path.join(targetRoot, density);
  fs.mkdirSync(target, { recursive: true });
  for (const file of ['ic_launcher.png', 'ic_launcher_round.png']) {
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  }
}
// Also create Android adaptive icons (Android 8+), which are preferred over
// legacy mipmap PNGs when the Capacitor template includes adaptive resources.
const adaptiveDir = path.join(targetRoot, 'mipmap-anydpi-v26');
const drawableDir = path.join(targetRoot, 'drawable-nodpi');
const valuesDir = path.join(targetRoot, 'values');
fs.mkdirSync(adaptiveDir, { recursive: true });
fs.mkdirSync(drawableDir, { recursive: true });
fs.mkdirSync(valuesDir, { recursive: true });
fs.copyFileSync(
  path.join(root, 'public', 'icons', 'icon-512.png'),
  path.join(drawableDir, 'ic_launcher_foreground.png')
);
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`;
fs.writeFileSync(path.join(adaptiveDir, 'ic_launcher.xml'), adaptiveXml);
fs.writeFileSync(path.join(adaptiveDir, 'ic_launcher_round.xml'), adaptiveXml);
const colorsPath = path.join(valuesDir, 'ic_launcher_background.xml');
fs.writeFileSync(colorsPath, `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0D3435</color>
</resources>
`);
console.log('Applied Rabies Dose Planner launcher icons.');
