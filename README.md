# 🖥️ MatrixRunner Desktop Companion

Cross-platform Desktop Companion application built with **Tauri v2**, **Rust**, **React**, and **Tailwind CSS**.

MatrixRunner Desktop runs locally on the user's workstation, detects their local Docker engine, and allows seamless control of isolated container matrix sandboxes paired with [**https://www.thrivesolution.ro**](https://www.thrivesolution.ro).

---

## 🌟 Key Features

- **⚡ Native Docker Engine Detection**: Connects directly to local Docker socket (`//./pipe/docker_engine` on Windows or `/var/run/docker.sock` on macOS/Linux).
- **🚦 Dynamic Reverse Proxy Routing**: Live monitoring of all `*.localhost` microservices and ports.
- **🔒 Zero Source Code Exposure**: Microservice builds and sandboxes run locally on the client's hardware.
- **🌐 Cloud Web UI Pairing**: Pairs with `thrivesolution.ro` for unified control plane workflows.
- **📦 Multi-Platform Packaging**: Builds into Windows `.exe` / `.msi`, macOS `.dmg`, and Linux `.deb` / `.AppImage`.

---

## 🚀 Quickstart for Development

### 1. Install Prerequisites
- **Node.js**: v18+ or v20+
- **Rust & Cargo**: [https://rustup.rs](https://rustup.rs)

### 2. Install Dependencies & Run
```bash
npm install
npm run tauri dev
```

---

## 📦 Build Native Installers

```bash
# Build native installer for your OS
npm run tauri build
```

The output installers will be generated in `src-tauri/target/release/bundle/`:
- **Windows**: `.msi` and `.exe` (NSIS)
- **macOS**: `.dmg` and `.app`
- **Linux**: `.deb` and `.AppImage`

---

## 📄 License
MIT © Ciobanu Robert Valentino ([ThriveSolution](https://thrivesolution.ro))
