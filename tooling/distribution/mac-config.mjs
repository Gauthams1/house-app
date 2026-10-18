import { resolve } from 'node:path';

export function macConfig(release) {
  return {
    appId: 'com.house.architecture',
    productName: 'House',
    directories: { app: '.packaging/app', output: 'release' },
    files: ['package.json', 'apps/desktop/dist/**', 'packages/editor-ui/dist/**'],
    asar: true,
    forceCodeSigning: release,
    npmRebuild: false,
    electronDist: resolve('node_modules/electron/dist'),
    artifactName: 'House-${version}-${arch}.${ext}',
    fileAssociations: [{ ext: 'house', name: 'House Project', role: 'Editor' }],
    mac: {
      category: 'public.app-category.graphics-design',
      icon: resolve('build/icon.icns'),
      identity: release ? process.env.HOUSE_SIGN_IDENTITY : '-',
      hardenedRuntime: true,
      entitlements: resolve(
        release ? 'build/entitlements.release.plist' : 'build/entitlements.mac.plist',
      ),
      entitlementsInherit: resolve(
        release ? 'build/entitlements.release.plist' : 'build/entitlements.mac.plist',
      ),
      notarize: release,
    },
    dmg: {
      title: 'House ${version}',
      backgroundColor: '#f0f1ee',
      window: { width: 600, height: 380 },
      contents: [
        { x: 150, y: 170 },
        { x: 450, y: 170, type: 'link', path: '/Applications' },
      ],
    },
  };
}
