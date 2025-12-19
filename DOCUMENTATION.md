# 🍅 番茄时钟 - 详细项目文档

## 📋 目录

1. [项目概述](#项目概述)
2. [功能详解](#功能详解)
3. [技术架构](#技术架构)
4. [开发指南](#开发指南)
5. [部署说明](#部署说明)
6. [API参考](#api参考)
7. [常见问题](#常见问题)
8. [贡献指南](#贡献指南)

---

## 项目概述

番茄时钟是一个基于 React 19 和 Vite 构建的时间管理应用，采用经典的番茄工作法（Pomodoro Technique）帮助用户提高专注力和工作效率。

### 🎯 设计理念

- **简洁高效**: 无干扰的界面设计，专注于时间管理核心功能
- **视觉反馈**: 通过颜色和动画提供直观的时间流逝感知
- **响应式交互**: 流畅的用户体验和即时反馈
- **可扩展性**: 模块化代码结构，便于功能扩展

### 🌟 核心价值

- 提升工作专注度
- 培养良好工作习惯
- 防止过度劳累
- 提高时间利用效率

---

## 功能详解

### ⏱️ 计时功能

#### 工作模式
- **时长**: 25分钟
- **视觉**: 红色渐变背景，营造专注氛围
- **提示**: "专注工作 🧠"
- **用途**: 专注完成重要任务

#### 休息模式
- **时长**: 5分钟
- **视觉**: 绿色渐变背景，营造放松氛围
- **提示**: "放松休息 ☕"
- **用途**: 短暂休息，恢复精力

#### 自动切换机制
```javascript
// 工作模式结束 → 休息模式
if (mode === 'work' && timeLeft <= 0) {
  setMode('break');
  setTimeLeft(5 * 60);
}

// 休息模式结束 → 工作模式  
if (mode === 'break' && timeLeft <= 0) {
  setMode('work');
  setTimeLeft(25 * 60);
}
```

### 🎨 视觉系统

#### 沙漏动画
- **上半部分**: 显示剩余时间（沙子逐渐减少）
- **下半部分**: 显示已用时间（沙子逐渐增加）
- **进度计算**: `((totalTime - timeLeft) / totalTime) * 100`

#### 主题配色
- **工作主题**: `linear-gradient(135deg, #ef4444 0%, #dc2626 100%)`
- **休息主题**: `linear-gradient(135deg, #10b981 0%, #059669 100%)`

#### 按钮状态
- **开始按钮**: 绿色，播放图标
- **暂停按钮**: 橙色，暂停图标
- **重置按钮**: 灰色，重置图标

### 🛠️ 控制功能

#### 基本控制
- **开始/暂停**: 切换计时器运行状态
- **重置**: 恢复到初始工作状态
- **状态保持**: 刷新页面后状态重置

#### 调试功能（开发模式）
- **启用方式**: URL添加 `?debug=1` 参数
- **速度控制**: 1x → 10x → 60x 循环切换
- **用途**: 快速测试功能演示

---

## 技术架构

### 🏗️ 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | 19.2.0 | 前端框架 |
| Vite | 7.2.4 | 构建工具 |
| ESLint | 9.39.1 | 代码检查 |
| React Compiler | 1.0.0 | 性能优化 |

### 📁 项目结构

```
pomodoro-timer/
├── public/                 # 静态资源
│   └── vite.svg           # Vite 图标
├── src/                   # 源代码
│   ├── assets/           # 资源文件
│   │   └── react.svg     # React 图标
│   ├── App.jsx           # 主应用组件
│   ├── App.css           # 组件样式
│   ├── index.css         # 全局样式
│   └── main.jsx          # 应用入口
├── index.html            # HTML 模板
├── vite.config.js        # Vite 配置
├── eslint.config.js      # ESLint 配置
└── package.json          # 项目配置
```

### 🔄 数据流

```mermaid
graph TD
    A[用户操作] --> B[事件处理函数]
    B --> C[状态更新]
    C --> D[组件重新渲染]
    D --> E[UI更新]
    
    F[定时器] --> G[时间状态更新]
    G --> C
    
    H[URL参数] --> I[调试模式检测]
    I --> J[调试功能启用]
```

### 🎯 状态管理

```javascript
// 核心状态
const [timeLeft, setTimeLeft] = useState(25 * 60);     // 剩余时间
const [isActive, setIsActive] = useState(false);       // 运行状态
const [mode, setMode] = useState('work');              // 当前模式
const [speedMultiplier, setSpeedMultiplier] = useState(1); // 时间倍数
```

---

## 开发指南

### 🚀 环境准备

#### 系统要求
- Node.js >= 18.0.0
- npm >= 8.0.0

#### 安装步骤
```bash
# 克隆项目
git clone <repository-url>
cd pomodoro-timer

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 🛠️ 开发工作流

#### 代码规范
```bash
# 代码检查
npm run lint

# 自动修复
npm run lint -- --fix
```

#### 构建部署
```bash
# 生产构建
npm run build

# 预览构建结果
npm run preview
```

### 📝 开发规范

#### 代码风格
- 使用 2 空格缩进
- 使用单引号
- 组件使用 PascalCase
- 函数使用 camelCase
- 常量使用 UPPER_SNAKE_CASE

#### 注释规范
```javascript
// 🐛 检测调试模式：通过URL参数debug=1启用
const isDebugMode = new URLSearchParams(window.location.search).get('debug') === '1';

// ⏱️ 状态定义
const [timeLeft, setTimeLeft] = useState(25 * 60);

// 🔁 倒计时核心逻辑
useEffect(() => {
  // 实现逻辑
}, [dependencies]);
```

---

## 部署说明

### 🌐 静态部署

#### 构建生产版本
```bash
npm run build
```

#### 部署到静态托管
1. 将 `dist/` 目录上传到静态托管服务
2. 配置 SPA 路由（如需要）
3. 确保支持 HTTPS

#### Vercel 部署
```bash
# 安装 Vercel CLI
npm i -g vercel

# 部署
vercel --prod
```

#### Netlify 部署
1. 连接 GitHub 仓库
2. 设置构建命令: `npm run build`
3. 设置发布目录: `dist`

### 🐳 Docker 部署

```dockerfile
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

---

## API参考

### 🔧 组件API

#### App组件
主应用组件，包含所有计时器逻辑。

**状态属性**
```javascript
{
  timeLeft: number,        // 剩余时间（秒）
  isActive: boolean,       // 是否运行中
  mode: 'work' | 'break', // 当前模式
  speedMultiplier: number  // 时间倍数（调试用）
}
```

**方法**
```javascript
handleStart()     // 开始计时
handlePause()     // 暂停计时  
handleReset()     // 重置计时器
toggleSpeed()     // 切换调试速度
formatTime(seconds) // 格式化时间显示
```

### 🎨 样式API

#### CSS类名
```css
.app              /* 主容器 */
.mode-work        /* 工作模式 */
.mode-break       /* 休息模式 */
.timer-display    /* 时间显示 */
.hourglass        /* 沙漏容器 */
.controls         /* 控制按钮组 */
.btn              /* 按钮基础样式 */
```

#### 自定义变量
```css
:root {
  --primary-color: #ef4444;
  --secondary-color: #10b981;
  --transition-duration: 0.5s;
}
```

---

## 常见问题

### ❓ 使用问题

**Q: 如何自定义工作/休息时间？**
A: 目前版本使用固定的25/5分钟设置。可通过修改 `App.jsx` 中的常量来调整：
```javascript
const WORK_TIME = 25 * 60;  // 修改工作时长
const BREAK_TIME = 5 * 60;  // 修改休息时长
```

**Q: 计时器声音提醒如何添加？**
A: 可在计时结束时播放音频：
```javascript
const playSound = () => {
  const audio = new Audio('/notification.mp3');
  audio.play();
};
```

**Q: 如何保存计时记录？**
A: 可使用 localStorage 保存历史记录：
```javascript
localStorage.setItem('pomodoro-history', JSON.stringify(history));
```

### 🐛 技术问题

**Q: 页面刷新后状态丢失？**
A: 这是正常设计，每次刷新都重新开始。如需持久化，可实现状态保存。

**Q: 移动端适配问题？**
A: 项目已包含响应式设计，如遇问题可检查媒体查询设置。

**Q: 调试模式无法启用？**
A: 确保URL参数正确：`http://localhost:5173?debug=1`

---

## 贡献指南

### 🤝 参与贡献

#### 开发流程
1. Fork 项目仓库
2. 创建功能分支: `git checkout -b feature/new-feature`
3. 提交更改: `git commit -am 'Add new feature'`
4. 推送分支: `git push origin feature/new-feature`
5. 提交 Pull Request

#### 代码规范
- 遵循现有代码风格
- 添加必要的注释
- 确保通过 ESLint 检查
- 测试功能正常工作

#### 提交规范
```
feat: 新功能
fix: 修复bug
docs: 文档更新
style: 代码格式调整
refactor: 代码重构
test: 测试相关
chore: 构建过程或辅助工具的变动
```

### 📋 TODO 列表

- [ ] 添加自定义时间设置
- [ ] 实现声音提醒功能
- [ ] 添加统计和历史记录
- [ ] 支持多种番茄工作法模式
- [ ] 添加番茄钟统计图表
- [ ] 实现数据同步功能
- [ ] 添加团队协作功能

---

## 📄 许可证

本项目基于 MIT 许可证开源，详情请参阅 [LICENSE](LICENSE) 文件。

---

**感谢使用番茄时钟！** 🎉

如有问题或建议，欢迎提交 Issue 或 Pull Request。