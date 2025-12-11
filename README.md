# 🍅 Pomodoro Timer

一个美观且功能完整的番茄钟计时器，基于 React 和 Vite 构建，帮助您保持专注并提高工作效率。

![Pomodoro Timer](https://img.shields.io/badge/React-19.2.0-blue) ![Vite](https://img.shields.io/badge/Vite-7.2.4-purple) ![ESLint](https://img.shields.io/badge/ESLint-9.39.1-green)

## ✨ 功能特点

### 🎯 核心功能

- **25/5 工作循环**: 标准番茄工作法，25 分钟专注工作，5 分钟休息放松
- **自动切换**: 计时结束后自动在工作和休息模式间切换
- **可视化沙漏**: 动态沙漏动画直观显示时间流逝
- **进度显示**: 实时倒计时显示 (MM:SS 格式)

### 🎨 视觉设计

- **双主题配色**:
  - 🔴 工作模式：红色渐变，营造专注氛围
  - 🟢 休息模式：绿色渐变，帮助放松身心
- **平滑动画**: 流畅的过渡效果和按钮交互
- **响应式设计**: 适配各种屏幕尺寸
- **自定义图标**: 纯 CSS 实现播放、暂停、重置图标

### 🛠️ 便捷操作

- **开始/暂停**: 一键控制计时器运行
- **重置功能**: 随时重置回 25 分钟工作模式
- **调试模式**: 开发者可通过 `?debug=1` URL 参数启用调试功能
  - ⚡ 速度切换：1x / 10x / 60x 时间流速，便于测试和演示

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

在浏览器中打开 [http://localhost:5173](http://localhost:5173)

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

### 代码检查

```bash
npm run lint
```

## 📋 使用说明

1. **开始计时**: 点击 "开始" 按钮，25 分钟工作计时开始
2. **暂停/继续**: 计时期间可随时点击 "暂停" 暂停计时，或再次点击 "开始" 继续
3. **重置**: 点击 "重置" 按钮返回初始状态（25 分钟工作模式）
4. **自动切换**: 25 分钟结束后自动切换到 5 分钟休息模式；休息结束后自动回到工作模式
5. **调试模式**: 在 URL 后添加 `?debug=1` 启用调试功能，可切换时间流速

## 🏗️ 技术栈

- **前端框架**: React 19.2.0
- **构建工具**: Vite 7.2.4
- **样式**: 纯 CSS (无 CSS 框架)
- **代码质量**: ESLint 9.39.1 + React Hooks 规则
- **React 编译器**: 启用 React Compiler 优化性能

## 📁 项目结构

```
pomodoro-timer/
├── src/
│   ├── App.jsx          # 主应用组件 (计时器逻辑 & UI)
│   ├── App.css          # 组件样式 (动画、主题、控件)
│   ├── main.jsx         # React 入口文件
│   └── index.css        # 全局样式
├── index.html           # HTML 模板
├── vite.config.js       # Vite 配置
├── eslint.config.js     # ESLint 配置
└── package.json         # 项目配置
```

## 💡 实现细节

### 状态管理

- `timeLeft`: 剩余时间（秒）
- `isActive`: 计时器运行状态
- `mode`: 当前模式 ('work' | 'break')
- `speedMultiplier`: 调试模式下的时间流速倍数

### 计时器逻辑

使用 `useEffect` 和 `setInterval` 实现每秒更新：

```javascript
// 核心计时逻辑
useEffect(() => {
  if (isActive) {
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        const newTime = prev - speedMultiplier;
        if (newTime <= 0) {
          // 切换模式并重置时间
          if (mode === 'work') {
            setMode('break');
            return 5 * 60;
          } else {
            setMode('work');
            return 25 * 60;
          }
        }
        return newTime;
      });
    }, 1000);
  } else {
    clearInterval(intervalRef.current);
  }
  return () => clearInterval(intervalRef.current);
}, [isActive, mode, speedMultiplier]);
```

## 🎨 主题系统

应用支持两种视觉主题，通过 CSS 类动态切换：

- **工作模式** (`.mode-work`): 红色渐变背景 + 金黄色沙子
- **休息模式** (`.mode-break`): 绿色渐变背景 + 青色沙子

## 📝 开发说明

- 本项目使用 **JavaScript**（非 TypeScript）
- 使用 **flat config** 格式的 ESLint 配置
- React 编译器已启用，可提升运行时性能
- 所有样式使用 **CSS Modules**（直接导入 .css 文件）

## 📄 许可证

本项目基于 MIT 许可证开源。

---

**享受您的专注时光！** 🎉
