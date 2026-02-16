# 雷霆战机 - APK构建说明

---

## 📦 已生成的文件

本项目已配置好Capacitor移动应用框架，可以构建Android和iOS应用。

### 项目结构
```
app/
├── android/          # Android项目（已配置）
├── ios/              # iOS项目（已配置）
├── resources/        # 图标和启动图
│   ├── icon.png      # 应用图标
│   └── splash.png    # 启动图
├── dist/             # Web构建输出
├── capacitor.config.ts  # Capacitor配置
└── ...
```

---

## 🤖 Android APK构建

### 方式一：使用Android Studio（推荐）

1. **安装依赖**
   ```bash
   # 确保已安装
   - Android Studio
   - Android SDK (API 21-34)
   - Java JDK 11+
   ```

2. **打开项目**
   ```bash
   # 用Android Studio打开android文件夹
   open /mnt/okcomputer/output/app/android
   ```

3. **构建APK**
   - 点击菜单 Build → Build Bundle(s) / APK(s) → Build APK(s)
   - 或点击 Build → Generate Signed Bundle / APK（发布版）

4. **输出位置**
   ```
   android/app/build/outputs/apk/debug/app-debug.apk
   android/app/build/outputs/apk/release/app-release.apk
   ```

### 方式二：命令行构建

```bash
# 进入Android项目目录
cd /mnt/okcomputer/output/app/android

# 构建Debug APK
./gradlew assembleDebug

# 构建Release APK（需要签名）
./gradlew assembleRelease
```

### 签名Release APK

```bash
# 生成密钥库
keytool -genkey -v -keystore thunder-fighter.keystore -alias thunder -keyalg RSA -keysize 2048 -validity 10000

# 签名APK
jarsigner -verbose -sigalg SHA1withRSA -digestalg SHA1 -keystore thunder-fighter.keystore app-release.apk thunder

# 优化APK
zipalign -v 4 app-release.apk thunder-fighter-signed.apk
```

---

## 🍎 iOS IPA构建

### 前提条件
- macOS系统
- Xcode 14+
- Apple Developer账号（发布需要）

### 构建步骤

1. **打开项目**
   ```bash
   open /mnt/okcomputer/output/app/ios/App/App.xcworkspace
   ```

2. **配置签名**
   - 在Xcode中选择项目
   - 配置Team和Bundle Identifier
   - 配置Provisioning Profile

3. **构建运行**
   - 选择目标设备/模拟器
   - 点击 Run 按钮

4. **导出IPA**
   - Product → Archive
   - 选择 Archive → Distribute App
   - 选择 Ad Hoc 或 App Store

---

## 📱 快速测试

### Android测试

```bash
# 连接手机，开启USB调试
adb devices

# 安装APK
adb install android/app/build/outputs/apk/debug/app-debug.apk

# 查看日志
adb logcat | grep Thunder
```

### iOS测试

```bash
# 使用ios-deploy（需要安装）
ios-deploy --bundle ios/App/App.ipa
```

---

## 🔧 常见问题

### Android构建失败

**问题1：Gradle同步失败**
```bash
# 解决方案
cd android
./gradlew clean
./gradlew build
```

**问题2：依赖下载慢**
```bash
# 修改 android/build.gradle，添加阿里云镜像
allprojects {
    repositories {
        maven { url 'https://maven.aliyun.com/repository/public' }
        maven { url 'https://maven.aliyun.com/repository/google' }
        google()
        mavenCentral()
    }
}
```

**问题3：内存不足**
```bash
# 修改 gradle.properties
org.gradle.jvmargs=-Xmx4096m
```

### iOS构建失败

**问题1：Pod安装失败**
```bash
cd ios/App
pod install --repo-update
```

**问题2：签名错误**
- 检查Apple Developer账号
- 检查Bundle Identifier
- 重新下载Provisioning Profile

---

## 📦 发布包准备

### 发布前检查清单

- [ ] APK/IPA文件已签名
- [ ] 应用图标所有尺寸已准备
- [ ] 启动图已配置
- [ ] 版本号已更新
- [ ] 测试无崩溃
- [ ] 隐私政策链接有效

### 需要的文件

| 文件 | 用途 | 位置 |
|------|------|------|
| app-release.apk | Android发布 | android/app/build/outputs/apk/release/ |
| Thunder Fighter.ipa | iOS发布 | ios/build/ |
| icon.png | 应用图标 | resources/ |
| screenshot*.png | 应用截图 | 需额外准备 |

---

## 🚀 一键构建脚本

### Android构建脚本 (build-android.sh)

```bash
#!/bin/bash

# 构建Android APK
echo "开始构建Android APK..."

cd /mnt/okcomputer/output/app

# 构建Web
npm run build

# 同步到Android
npx cap sync android

# 构建APK
cd android
./gradlew assembleDebug

echo "构建完成！"
echo "APK位置: android/app/build/outputs/apk/debug/app-debug.apk"
```

### iOS构建脚本 (build-ios.sh)

```bash
#!/bin/bash

# 构建iOS IPA
echo "开始构建iOS IPA..."

cd /mnt/okcomputer/output/app

# 构建Web
npm run build

# 同步到iOS
npx cap sync ios

echo "请在Xcode中打开项目进行构建"
echo "open ios/App/App.xcworkspace"
```

---

## 📞 技术支持

如遇到构建问题，可以：

1. 查看Capacitor官方文档：https://capacitorjs.com/docs
2. 查看Android开发文档：https://developer.android.com
3. 查看iOS开发文档：https://developer.apple.com

---

**祝你构建顺利！** 🎉
