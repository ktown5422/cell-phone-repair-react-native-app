# Cell Phone Repair React Native App

An Expo React Native app for a cell phone repair workflow.

## Prerequisites

- Node.js 20 or newer
- npm
- Expo Go on a physical iOS or Android device, or a local simulator/emulator

For native simulators:

- iOS: install Xcode from the Mac App Store
- Android: install Android Studio and create an Android Virtual Device

## Install Dependencies

From the project root:

```sh
npm install
```

## Start the App

Start the Expo development server:

```sh
npm start
```

Expo will print a QR code and launch options in the terminal.

- Press `i` to open the app in an iOS simulator.
- Press `a` to open the app in an Android emulator.
- Scan the QR code with Expo Go to open it on a physical device.
- Press `w` to open the web version in a browser.

## Direct Commands

You can also start a specific target directly:

```sh
npm run ios
npm run android
npm run web
```

## Troubleshooting

If the app does not load after dependency or configuration changes, restart Expo with a cleared cache:

```sh
npx expo start --clear
```

If a physical device cannot connect, make sure the computer and device are on the same network. If that still fails, use the tunnel option from Expo Dev Tools or run:

```sh
npx expo start --tunnel
```
