// 导入React核心hook和样式文件
import { useState, useEffect, useRef } from 'react';
import './App.css';

// 定义App组件
function App() {
  // 🐛 检测调试模式：通过URL参数debug=1启用
  const isDebugMode = new URLSearchParams(window.location.search).get('debug') === '1';

  // ⏱️ 状态定义
  // timeLeft: 剩余时间（秒），默认25分钟
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 默认 25 分钟（单位：秒）
  // isActive: 计时器是否正在运行
  const [isActive, setIsActive] = useState(false);
  // mode: 当前模式，'work'表示工作模式，'break'表示休息模式
  const [mode, setMode] = useState('work'); // 'work' | 'break'
  // speedMultiplier: 时间流速倍数，用于调试
  const [speedMultiplier, setSpeedMultiplier] = useState(1); // 时间流速倍数

  // ❗用 useRef 存 interval ID，避免闭包问题
  const intervalRef = useRef(null);

  // 🔁 倒计时核心逻辑
  useEffect(() => {
    // 如果计时器处于活动状态
    if (isActive) {
      // 设置定时器，每秒执行一次
      intervalRef.current = setInterval(() => {
        // 更新剩余时间
        setTimeLeft(prev => {
          // 计算新的剩余时间，考虑速度倍数
          const newTime = prev - speedMultiplier;
          // 如果时间到了
          if (newTime <= 0) {
            // 时间到！切换模式
            if (mode === 'work') {
              // 工作模式结束，切换到休息模式
              setMode('break');
              setTimeLeft(5 * 60); // 休息 5 分钟
            } else {
              // 休息模式结束，切换到工作模式
              setMode('work');
              setTimeLeft(25 * 60); // 回到工作 25 分钟
            }
            // 返回新的时间（取决于切换后的模式）
            return mode === 'work' ? 5 * 60 : 25 * 60;
          }
          // 返回新的剩余时间
          return newTime;
        });
      }, 1000); // 每秒执行一次
    } else {
      // 如果计时器不活动，清除定时器
      clearInterval(intervalRef.current);
    }

    // 清理副作用：组件卸载或依赖项变化时清除定时器
    return () => clearInterval(intervalRef.current);
  }, [isActive, mode, speedMultiplier]); // 依赖项：isActive, mode, speedMultiplier

  // 🎯 格式化时间显示：00:00
  const formatTime = (seconds) => {
    // 计算分钟数
    const mins = Math.floor(seconds / 60);
    // 计算秒数
    const secs = seconds % 60;
    // 格式化为两位数显示
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 🎮 按钮操作
  // 开始按钮点击处理函数
  const handleStart = () => setIsActive(true);
  // 暂停按钮点击处理函数
  const handlePause = () => setIsActive(false);
  // 重置按钮点击处理函数
  const handleReset = () => {
    // 停止计时器
    setIsActive(false);
    // 重置为工作模式
    setMode('work');
    // 重置时间为25分钟
    setTimeLeft(25 * 60);
  };

  // 🐛 调试：切换速度
  const toggleSpeed = () => {
    if (speedMultiplier === 1) {
      setSpeedMultiplier(10); // 切换到10倍速
    } else if (speedMultiplier === 10) {
      setSpeedMultiplier(60); // 切换到60倍速
    } else {
      setSpeedMultiplier(1); // 恢复正常速度
    }
  };

  // 📊 计算进度百分比（用于沙漏动画）
  // 根据当前模式获取总时间
  const totalTime = mode === 'work' ? 25 * 60 : 5 * 60;
  // 计算进度百分比
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  // 返回组件的JSX结构
  return (
    // 主容器，根据模式添加不同的CSS类
    <div className={`app ${mode === 'work' ? 'mode-work' : 'mode-break'}`}>
      {/* 标题 */}
      <h1>🍅 番茄时钟</h1>

      {/* 显示当前模式 */}
      <div className="mode-badge">
        {/* 根据当前模式显示不同的文本和表情 */}
        {mode === 'work' ? '专注工作 🧠' : '放松休息 ☕'}
      </div>

      {/* 倒计时和沙漏容器 */}
      <div className="timer-container">
        {/* 倒计时显示 */}
        <div className="timer-display">
          {/* 显示格式化后的剩余时间 */}
          {formatTime(timeLeft)}
        </div>

        {/* 沙漏动画 */}
        <div className="hourglass">
          {/* 沙漏上半部分 */}
          <div className="hourglass-top">
            {/* 上半部分的沙子，高度随时间减少 */}
            <div className="sand-top" style={{ height: `${100 - progress}%` }}></div>
          </div>
          {/* 沙漏中间部分 */}
          <div className="hourglass-middle"></div>
          {/* 沙漏下半部分 */}
          <div className="hourglass-bottom">
            {/* 下半部分的沙子，高度随时间增加 */}
            <div className="sand-bottom" style={{ height: `${progress}%` }}></div>
          </div>
        </div>
      </div>

      {/* 控制按钮 */}
      <div className="controls">
        {/* 根据计时器状态显示开始或暂停按钮 */}
        {!isActive ? (
          // 开始按钮
          < button onClick={handleStart} className="btn btn-start">
            <span className="btn-icon icon-play"></span>
            <span className="btn-text">开始</span>
          </button>
        ) : (
          // 暂停按钮 
          <button onClick={handlePause} className="btn btn-pause">
            <span className="btn-icon icon-pause"></span>
            <span className="btn-text">暂停</span>
          </button>
        )}
        {/* 重置按钮 */}
        <button onClick={handleReset} className="btn btn-reset">
          <span className="btn-icon icon-reset"></span>
          <span className="btn-text">重置</span>
        </button>

        {/* 调试按钮：仅在 debug=1 时显示 */}
        {isDebugMode && (
          <button onClick={toggleSpeed} className="btn btn-debug">
            <span className="btn-icon">⚡</span>
            {/* 显示当前速度倍数 */}
            <span className="btn-text">{speedMultiplier === 1 ? '1x' : speedMultiplier === 10 ? '10x' : '60x'}</span>
          </button>
        )}
      </div>
    </div >
  );
}

// 导出App组件
export default App;