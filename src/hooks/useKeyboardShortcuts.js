import { useEffect, useCallback } from 'react';

export function useKeyboardShortcuts({
  onStart,
  onPause,
  onReset,
  onOpenSettings,
  onCloseSettings,
  isSettingsOpen,
  isDebugMode,
  onToggleSpeed,
  isActive
}) {
  // 处理键盘事件
  const handleKeyDown = useCallback((event) => {
    // 如果焦点在输入框中，不处理快捷键
    const activeElement = document.activeElement;
    if (activeElement && (
      activeElement.tagName === 'INPUT' ||
      activeElement.tagName === 'TEXTAREA' ||
      activeElement.contentEditable === 'true'
    )) {
      return;
    }

    const key = event.key.toLowerCase();
    const ctrlKey = event.ctrlKey || event.metaKey;
    const shiftKey = event.shiftKey;
    const altKey = event.altKey;

    // 防止与浏览器默认快捷键冲突
    let preventDefault = false;

    switch (key) {
      // 空格键：开始/暂停
      case ' ':
        if (!ctrlKey && !shiftKey && !altKey) {
          event.preventDefault();
          preventDefault = true;
          if (isActive && onPause) {
            onPause();
          } else if (!isActive && onStart) {
            onStart();
          }
        }
        break;

      // R键：重置
      case 'r':
        if (!ctrlKey && !shiftKey && !altKey && onReset) {
          event.preventDefault();
          preventDefault = true;
          onReset();
        }
        break;

      // S键：设置
      case 's':
        if (!ctrlKey && !shiftKey && !altKey) {
          event.preventDefault();
          preventDefault = true;
          if (isSettingsOpen && onCloseSettings) {
            onCloseSettings();
          } else if (!isSettingsOpen && onOpenSettings) {
            onOpenSettings();
          }
        }
        break;

      // ESC键：关闭设置
      case 'escape':
        if (isSettingsOpen && onCloseSettings) {
          event.preventDefault();
          preventDefault = true;
          onCloseSettings();
        }
        break;

      // 数字键1-9：快速设置时间（仅在调试模式下）
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
      case '6':
      case '7':
      case '8':
      case '9':
        if (isDebugMode && !ctrlKey && !shiftKey && !altKey) {
          event.preventDefault();
          preventDefault = true;
          const minutes = parseInt(key) * 5; // 5分钟递增
          console.log(`调试模式：快速设置工作时间为 ${minutes} 分钟`);
          // 这里可以添加快速设置时间的逻辑
        }
        break;

      // 调试模式快捷键
      case 'd':
        if (ctrlKey && shiftKey && !altKey) {
          event.preventDefault();
          preventDefault = true;
          console.log('调试模式切换');
          // 这里可以添加调试模式切换逻辑
        }
        break;

      // 速度切换（调试模式）
      case 'f':
        if (isDebugMode && !ctrlKey && !shiftKey && !altKey && onToggleSpeed) {
          event.preventDefault();
          preventDefault = true;
          onToggleSpeed();
        }
        break;

      // 帮助快捷键
      case 'h':
      case '?':
        if (!ctrlKey && !shiftKey && !altKey) {
          event.preventDefault();
          preventDefault = true;
          showHelp();
        }
        break;
    }

    // 如果需要阻止默认行为
    if (preventDefault) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, [
    onStart,
    onPause,
    onReset,
    onOpenSettings,
    onCloseSettings,
    isSettingsOpen,
    isDebugMode,
    onToggleSpeed,
    isActive
  ]);

  // 显示帮助信息
  const showHelp = useCallback(() => {
    const helpText = `
🍅 番茄时钟快捷键帮助：

基础操作：
  空格键    - 开始/暂停计时
  R键       - 重置计时器
  S键       - 打开/关闭设置
  ESC键     - 关闭设置面板
  H/?键     - 显示此帮助信息

${isDebugMode ? `
调试模式：
  F键       - 切换时间流速 (1x → 10x → 60x)
  1-9键     - 快速设置工作时间 (5-45分钟)
  Ctrl+Shift+D - 切换调试模式
` : ''}
    `;
    
    console.log(helpText);
    
    // 可以考虑显示一个临时的提示框
    const helpElement = document.createElement('div');
    helpElement.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 20px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 14px;
      max-width: 400px;
      z-index: 10000;
      white-space: pre-line;
      animation: fadeIn 0.3s ease;
    `;
    helpElement.textContent = helpText;
    document.body.appendChild(helpElement);

    // 3秒后自动移除
    setTimeout(() => {
      if (helpElement.parentNode) {
        helpElement.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
          if (helpElement.parentNode) {
            document.body.removeChild(helpElement);
          }
        }, 300);
      }
    }, 3000);
  }, [isDebugMode]);

  // 添加键盘事件监听
  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 返回快捷键状态和帮助函数
  return {
    showHelp
  };
}

// 快捷键配置常量
export const SHORTCUTS = {
  SPACE: { key: ' ', description: '开始/暂停计时' },
  RESET: { key: 'R', description: '重置计时器' },
  SETTINGS: { key: 'S', description: '打开/关闭设置' },
  ESCAPE: { key: 'ESC', description: '关闭设置面板' },
  HELP: { key: 'H/?', description: '显示帮助信息' },
  DEBUG_SPEED: { key: 'F', description: '切换时间流速 (调试模式)' },
  DEBUG_QUICK_TIME: { key: '1-9', description: '快速设置时间 (调试模式)' }
};

// 检查是否支持键盘快捷键
export function isKeyboardShortcutsSupported() {
  return typeof document !== 'undefined' && 
         typeof document.addEventListener === 'function';
}