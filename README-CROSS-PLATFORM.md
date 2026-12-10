# My IELTS 跨平台构建

此分支保留原 Vue 3 + Vite 页面和学习资料，增加 Tauri 2 原生容器及 GitHub Actions 云端构建。

## 当前阶段
- Windows：GitHub 托管 Windows runner 构建 MSI / NSIS 安装包。
- iOS：GitHub 托管 macOS runner 生成 Xcode 工程、编译 iOS Simulator App，并在 iPhone 模拟器中安装启动。
- TestFlight：手动工作流，需要 Apple Developer Program、已注册 Bundle ID 和 App Store Connect API Key。
- 网页版：保留 GitHub Pages 的 /ielts/ 路径。

## 运行云端构建
进入仓库 Actions 页面，运行 **My IELTS - Windows and iOS simulator**。向 app-port 分支推送也会触发。成功后可下载：
- MyIELTS-Windows-installers
- MyIELTS-iOS-Simulator-app

iOS Simulator .app 不能直接安装到实体 iPhone。

## TestFlight
在 Settings → Secrets and variables → Actions 添加 APPLE_API_ISSUER、APPLE_API_KEY、APPLE_API_KEY_P8_BASE64（.p8 私钥 Base64）、APPLE_DEVELOPMENT_TEAM。私钥只放 GitHub Secrets，不要提交到仓库或发送到聊天。App Store Connect 的 Bundle ID 必须与 src-tauri/tauri.conf.json 的 com.xfh5669.myielts 一致；如无法注册，需要两处同步修改。

## 本地 Windows 开发
安装 Node.js 22、pnpm 10、Rust stable 和 Visual Studio C++ Build Tools，然后运行：
```powershell
corepack enable
corepack prepare pnpm@10.13.1 --activate
pnpm install
pnpm tauri dev
```

iOS 原生构建需要 macOS + Xcode；没有 Mac 时使用 GitHub Actions。

## 离线能力
Tauri 会将 dist 和 public 静态资源嵌入应用。原项目音频体积较大，完整离线安装包可能达到数百 MB；Bilibili、词典外链等在线内容仍需要网络。当前提交先建立原生构建链路，跨设备学习进度同步尚未接入，后续独立实现并验证。
