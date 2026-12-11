# KAIROS for Android and iOS

The mobile storefront uses Expo SDK 58 and React Native. It shares product, airline, and store data with the Vite site in `../src/data.js`.

## Run locally

With Node.js 22 LTS installed, run from the repository root:

```sh
cd mobile
npm install
npm start
```

Scan the QR code on a device running Expo Go for SDK 58. Use `npm run android` for an Android emulator or `npm run ios` for an iOS simulator on macOS. Run `npm run check` to export the JavaScript bundles for both native platforms.

Browse a collection, customize a case, add it to the bag, and place a demo order with sample contact details. The bag, demo orders, account, warranties, and Smart Tag pairs are stored locally on the device. Prices, inventory, checkout, service requests, and tag registration are demonstrations.
