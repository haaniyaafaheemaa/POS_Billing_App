# Café POS Billing Application

A production-quality Point of Sale (POS) Billing Application developed in **React Native CLI** using **TypeScript**, **Redux Toolkit**, **React Navigation**, and **AsyncStorage**. The application features a premium, minimalist design system inspired by payment dashboards like Stripe and Shopify POS, implementing pure business calculations, type-safe data modeling, and robust local persistence.

---

## 🏗️ Architecture Design & Flow

This application is built on a unidirectional data flow and clean separation of concerns, decoupling the presentation layer (UI) from core business logic and local storage.

### System Architecture Flow Diagram

```mermaid
graph TD
    UI[React Native View Components] -->|Dispatches Typed Actions| Redux[Redux Toolkit Store]
    Navigation[React Navigation tab/stack] -->|Triggers Route Transitions| UI
    Redux -->|Computations & Math| BizLogic[Business Logic & Utilities]
    Redux -->|Subscribes & Auto-persists| Storage[AsyncStorage wrapper]
    Storage -->|Hydrates state on launch| Redux
    UI -->|Uses configurable props| ReuseComp[Reusable UI Components]
```

### Flow Breakdown
1. **User Interface (UI)**: Custom screens built with design system tokens and generic reusable UI components.
2. **Navigation Router**: Bottom tab bar navigating between Register, Invoices, and Settings. Detail pages (Receipt Preview) are stacked on top as modals.
3. **State Management (Redux)**: Independent slices managing cart checkout state (`billingSlice`), active configs (`settingsSlice`), and historical logs (`invoiceSlice`).
4. **Business Logic & Math**: Pure utility functions handle mathematical operations (GST, discounts, totals). Components do not calculate figures directly.
5. **Persistence (AsyncStorage)**: A lightweight store subscription automatically serializes and writes settings and history to AsyncStorage on modification, which are hydrated back on application startup.

---

## 📂 Project Folder Structure

The project conforms to a scalable enterprise folder hierarchy under `src/`:

```
src/
├── assets/         # Static visual resources (icons, assets)
├── components/     # Generic, configurable UI components (Button, Cards, Steppers)
├── config/         # Routing routes and build parameters
├── constants/      # Pre-populated inventory databases (SAMPLE_PRODUCTS)
├── hooks/          # Typed react-redux hook wrappers (useAppDispatch, useAppSelector)
├── models/         # TypeScript database definitions
├── navigation/     # Tab & Stack navigators and typed route parameter lists
├── screens/        # Main screens (Billing, History, Receipt, Settings)
├── storage/        # AsyncStorage wrapper for reading/writing data
├── store/          # Redux Store configuration and state slices
├── theme/          # Centralized theme (Colors, Spacing, Typography tokens)
├── types/          # Global TypeScript interfaces
└── utils/          # Pure calculators and currency/date formatters
```

---

## ⚙️ Setup & Installation

Follow these steps to run the application locally on your computer:

### 1. Prerequisites
- **Node.js**: v22.11.0 or higher
- **npm**: v10.0.0 or higher
- **JDK**: Java 17 (for Android compilation)
- **Android Studio / Xcode**: Formally configured SDKs and emulators

### 2. Dependency Installation
Initialize packages and link styles (using `--legacy-peer-deps` for React 19 compliance):
```bash
npm install --legacy-peer-deps
```

### 3. Running the App
Start the Metro bundler and run the application on your target simulator:
```bash
# Start Metro Bundler
npm start

# Run on Android Emulator
npm run android

# Run on iOS Simulator (MacOS only)
npm run ios
```

---

## 📦 APK Compilation Steps

To compile a release APK for Android deployment:

1. **Generate a keystore file** (if you don't have one):
   ```bash
   keytool -genkey -v -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   ```
2. **Configure gradle variables**:
   Move `my-upload-key.keystore` to `android/app/` and edit `android/gradle.properties`:
   ```properties
   MYAPP_UPLOAD_STORE_FILE=my-upload-key.keystore
   MYAPP_UPLOAD_KEY_ALIAS=my-key-alias
   MYAPP_UPLOAD_STORE_PASSWORD=*****
   MYAPP_UPLOAD_KEY_PASSWORD=*****
   ```
3. **Compile the APK**:
   Navigate to the `android` folder and trigger the assemble release task:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
   The generated APK will be output at:
   `android/app/build/outputs/apk/release/app-release.apk`

---

## 🚀 Key Implementation Highlights

- **Stock Alert Badges**: Product inventory alerts warn cashiers of low-stock thresholds (<= 10) and automatically disable selections for out-of-stock items.
- **Dotted Receipt Mockups**: Thermal-printer emulation styling with dashes, itemization rows, barcode lines, and clipboard copy operations.
- **Auto-Hydration**: State loads instantly on app launch and saves continuously behind-the-scenes on every transaction.
- **Zero Inline Styles**: All layout styling properties are moved to stylesheets to optimize rendering and comply with ESLint constraints.
- **TypeScript Compliance**: Full compilation support with zero type assertions (`any`).
