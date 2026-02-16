# 雷霆战机 - 移动游戏项目

---

## 📱 项目概述

雷霆战机是一款经典飞行射击游戏的现代化重制版，包含5款独特战机、3个关卡、炫酷大招系统和排行榜功能。

**在线试玩**: https://yy55l5fob7ew4.ok.kimi.link

---

## 📦 交付内容

### 1. 源代码
```
app/
├── src/              # React + TypeScript 源代码
├── android/          # Android项目（Capacitor）
├── ios/              # iOS项目（Capacitor）
├── resources/        # 图标和启动图
├── dist/             # Web构建输出
└── package.json      # 依赖配置
```

### 2. 文档
- `发布信息.md` - 应用商店发布文案、关键词、截图说明
- `运营指南.md` - 完整的运营策略和推广方案
- `APK构建说明.md` - Android/iOS构建详细教程

### 3. 素材
- `resources/icon.png` - 应用图标 (1024x1024)
- `resources/splash.png` - 启动图 (2:3比例)

---

## 🚀 快速开始

### Web版本
```bash
cd app
npm install
npm run dev
```

### Android APK构建
```bash
cd app
npm install
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

### iOS IPA构建
```bash
cd app
npm install
npm run build
npx cap sync ios
# 用Xcode打开 ios/App/App.xcworkspace
```

---

## 🎮 游戏特色

| 特性 | 说明 |
|------|------|
| 5款战机 | 雷霆战机、毁灭者、闪电、堡垒、光子 |
| 3个关卡 | 星际边境、陨石带、敌舰核心 |
| 大招系统 | 每款战机独特大招技能 |
| 排行榜 | 本地存储最高记录 |
| 道具系统 | 生命包、能量、护盾、加速 |

---

## 📋 技术栈

- **前端**: React 18 + TypeScript + Vite
- **UI组件**: shadcn/ui + Tailwind CSS
- **移动框架**: Capacitor 6
- **状态管理**: React Hooks

---

## 📱 应用信息

| 项目 | 内容 |
|------|------|
| 应用名称 | 雷霆战机 |
| 包名 | com.thunderfighter.game |
| 版本 | 1.0.0 |
| 最低Android | 5.0 (API 21) |
| 最低iOS | 13.0 |

---

## 📄 文档索引

1. **发布信息.md** - 应用商店上架所需的所有文案和素材规格
2. **运营指南.md** - 从推广到变现的完整运营方案
3. **APK构建说明.md** - 详细的构建教程和常见问题

---

## 📞 联系方式

如有问题或建议，欢迎联系：
- 邮箱: support@thunderfighter.game
- 网站: https://thunderfighter.game

---

**祝你游戏开发和运营顺利！** 🚀
