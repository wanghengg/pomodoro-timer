// 导入React核心hook和样式文件
import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

// 导入自定义Hook和组件
import { useTimerSettings } from './hooks/useTimerSettings';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import SettingsModal from './components/SettingsModal';
import Toast from './components/Toast';
import './components/SettingsModal.css';

// 导入音频管理器
import audioManager from './utils/audioManager';

// 定义App组件
function App() {
  // 🐛 检测调试模式：通过URL参数debug=1启用
  const isDebugMode = new URLSearchParams(window.location.search).get('debug') === '1';

  // Toast 状态
  const [toast, setToast] = useState(null); // { message, type }

  // 📋 使用设置Hook
  const {
    settings,
    isSettingsOpen,
    presetOptions,
    updateWorkMinutes,
    updateBreakMinutes,
    applyPreset,
    toggleSound,
    toggleNotification,
    updateSelectedSound,
    resetToDefault,
    openSettings,
    closeSettings
  } = useTimerSettings();

  // ⏱️ 状态定义
  // timeLeft: 剩余时间（秒），从设置中获取
  const [timeLeft, setTimeLeft] = useState(settings.workMinutes * 60);
  // isActive: 计时器是否正在运行
  const [isActive, setIsActive] = useState(false);
  // mode: 当前模式，'work'表示工作模式，'break'表示休息模式
  const [mode, setMode] = useState('work'); // 'work' | 'break'
  // speedMultiplier: 时间流速倍数，用于调试
  const [speedMultiplier, setSpeedMultiplier] = useState(1); // 时间流速倍数
  // 用于跟踪应该设置的时间值
  const nextTimeLeftRef = useRef(settings.workMinutes * 60);

  // ❗用 useRef 存 interval ID，避免闭包问题
  const intervalRef = useRef(null);
  // 存储上一个模式，用于检测模式变化
  // const previousModeRef = useRef(mode);

  // 📢 浏览器通知功能
  const showNotification = useCallback((title, body) => {
    // 1. 总是显示页面内 Toast (保证可见性)
    setToast({ message: `${title}: ${body}`, type: 'info' });

    // 2. 尝试发送系统通知
    // 检查浏览器是否支持通知
    if (!('Notification' in window)) {
      console.log('此浏览器不支持桌面通知');
      return;
    }

    console.log(`尝试发送通知: ${title}, 权限状态: ${Notification.permission}`);

    // 如果权限已授予，直接发送通知
    if (Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body: body,
          requireInteraction: false // 简化参数以提高兼容性
        });
        
        notification.onclick = function() {
          window.focus(); // 点击通知聚焦窗口
          this.close();
        };
      } catch (e) {
        console.error('发送通知失败:', e);
      }
    } 
    // 如果权限未被拒绝，尝试请求权限（注意：通常需要在用户交互中请求）
    else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          try {
            new Notification(title, {
              body: body,
              requireInteraction: false
            });
          } catch (e) {
            console.error('发送通知失败:', e);
          }
        }
      });
    }
  }, []);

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
            // 时间到！切换模式并播放提示音
            if (mode === 'work') {
              // 工作模式结束，切换到休息模式
              setMode('break');
              nextTimeLeftRef.current = settings.breakMinutes * 60; // 使用设置的休息时间
              
              // 播放提示音和通知
              if (settings.soundEnabled) {
                audioManager.playSound(settings.selectedSound || 'default');
              }
              if (settings.notificationEnabled) {
                showNotification('工作时间结束', '该休息一下了！');
              }
            } else {
              // 休息模式结束，切换到工作模式
              setMode('work');
              nextTimeLeftRef.current = settings.workMinutes * 60; // 使用设置的工作时间
              
              // 播放提示音和通知
              if (settings.soundEnabled) {
                audioManager.playBreakEnd();
              }
              if (settings.notificationEnabled) {
                showNotification('休息结束', '继续专注工作吧！');
              }
            }
            // 返回新的时间（取决于切换后的模式）
            return nextTimeLeftRef.current;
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
  }, [isActive, mode, speedMultiplier, settings.workMinutes, settings.breakMinutes, settings.soundEnabled, settings.notificationEnabled, settings.selectedSound, showNotification]); // 依赖项：包括所有使用的状态

  // 🔄 当设置变化时，更新当前时间
  useEffect(() => {
    nextTimeLeftRef.current = mode === 'work' ? settings.workMinutes * 60 : settings.breakMinutes * 60;
    setTimeLeft(nextTimeLeftRef.current);
  }, [settings.workMinutes, settings.breakMinutes, mode]);

  // 🎵 初始化音频管理器
  useEffect(() => {
    // 请求音频权限（某些浏览器需要用户交互）
    audioManager.requestAudioPermission();
    // 预加载音频文件
    audioManager.preloadAllSounds();
  }, []);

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
  const handleStart = useCallback(() => {
    setIsActive(true);
    // 播放点击音效
    if (settings.soundEnabled) {
      audioManager.playClick();
    }
  }, [settings.soundEnabled]);

  // 暂停按钮点击处理函数
  const handlePause = useCallback(() => {
    setIsActive(false);
    // 播放点击音效
    if (settings.soundEnabled) {
      audioManager.playClick();
    }
  }, [settings.soundEnabled]);

  // 重置按钮点击处理函数
  const handleReset = useCallback(() => {
    // 停止计时器
    setIsActive(false);
    // 重置为工作模式
    setMode('work');
    // 重置时间为设置的工作时间
    setTimeLeft(settings.workMinutes * 60);
    // 播放点击音效
    if (settings.soundEnabled) {
      audioManager.playClick();
    }
  }, [settings.workMinutes, settings.soundEnabled]);

  // 🐛 调试：切换速度
  const toggleSpeed = useCallback(() => {
    if (speedMultiplier === 1) {
      setSpeedMultiplier(10); // 切换到10倍速
    } else if (speedMultiplier === 10) {
      setSpeedMultiplier(60); // 切换到60倍速
    } else {
      setSpeedMultiplier(1); // 恢复正常速度
    }
  }, [speedMultiplier]);

  // ⌨️ 集成键盘快捷键
  useKeyboardShortcuts({
    onStart: handleStart,
    onPause: handlePause,
    onReset: handleReset,
    onOpenSettings: openSettings,
    onCloseSettings: closeSettings,
    isSettingsOpen,
    isDebugMode,
    onToggleSpeed: toggleSpeed,
    isActive
  });

  // 📊 计算进度百分比（用于沙漏动画）
  // 根据当前模式获取总时间
  const totalTime = mode === 'work' ? settings.workMinutes * 60 : settings.breakMinutes * 60;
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

        {/* 设置按钮 */}
        <button onClick={openSettings} className="btn btn-settings">
          <span className="btn-icon icon-settings"></span>
          <span className="btn-text">设置</span>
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

      {/* 设置模态框 */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={closeSettings}
        settings={settings}
        onUpdateWorkMinutes={updateWorkMinutes}
        onUpdateBreakMinutes={updateBreakMinutes}
        onApplyPreset={applyPreset}
        onToggleSound={toggleSound}
        onToggleNotification={toggleNotification}
        onUpdateSelectedSound={updateSelectedSound}
        onResetToDefault={resetToDefault}
        presetOptions={presetOptions}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

// 导出App组件
export default App;