import { useEffect, useRef } from 'react';

export default function SettingsModal({ 
  isOpen, 
  onClose, 
  settings, 
  onUpdateWorkMinutes, 
  onUpdateBreakMinutes, 
  onApplyPreset, 
  onToggleSound, 
  onToggleNotification,
  onUpdateSelectedSound,
  onResetToDefault,
  presetOptions 
}) {
  const modalRef = useRef(null);
  const workInputRef = useRef(null);
  const breakInputRef = useRef(null);

  // 点击模态框外部关闭
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      // ESC 键关闭
      const handleEsc = (event) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
      document.addEventListener('keydown', handleEsc);
      
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        document.removeEventListener('keydown', handleEsc);
      };
    }
  }, [isOpen, onClose]);

  // 防止背景滚动
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleWorkMinutesChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    if (value >= 1 && value <= 60) {
      onUpdateWorkMinutes(value);
    }
  };

  const handleBreakMinutesChange = (e) => {
    const value = parseInt(e.target.value) || 1;
    if (value >= 1 && value <= 30) {
      onUpdateBreakMinutes(value);
    }
  };

  const handlePresetClick = (preset) => {
    if (preset.workMinutes > 0 && preset.breakMinutes > 0) {
      onApplyPreset(preset);
    }
  };

  const handleNotificationToggle = async (e) => {
    const isEnabled = e.target.checked;
    
    if (isEnabled && 'Notification' in window) {
      if (Notification.permission !== 'granted') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          onToggleNotification();
        } else {
          // 如果用户拒绝，我们可能需要提示用户
          alert('请在浏览器设置中允许通知权限，以便接收提醒。');
          // 此时不开启开关
          return;
        }
      } else {
        onToggleNotification();
      }
    } else {
      onToggleNotification();
    }
  };

  return (
    <div className="settings-overlay">
      <div className="settings-modal" ref={modalRef}>
        <div className="settings-header">
          <h2>⚙️ 设置</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="settings-content">
          {/* 时间设置 */}
          <div className="settings-section">
            <h3>⏱️ 时间设置</h3>
            
            {/* 预设选项 */}
            <div className="preset-options">
              <label>快速预设：</label>
              <div className="preset-buttons">
                {presetOptions.map((preset, index) => (
                  <button
                    key={index}
                    className={`preset-btn ${
                      preset.workMinutes === settings.workMinutes && 
                      preset.breakMinutes === settings.breakMinutes &&
                      preset.workMinutes > 0 ? 'active' : ''
                    }`}
                    onClick={() => handlePresetClick(preset)}
                    disabled={preset.workMinutes === 0}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 自定义时间 */}
            <div className="custom-time">
              <div className="time-input-group">
                <label htmlFor="work-time">工作时长（分钟）：</label>
                <input
                  id="work-time"
                  ref={workInputRef}
                  type="number"
                  min="1"
                  max="60"
                  value={settings.workMinutes}
                  onChange={handleWorkMinutesChange}
                  className="time-input"
                />
                <span className="time-range">1-60 分钟</span>
              </div>

              <div className="time-input-group">
                <label htmlFor="break-time">休息时长（分钟）：</label>
                <input
                  id="break-time"
                  ref={breakInputRef}
                  type="number"
                  min="1"
                  max="30"
                  value={settings.breakMinutes}
                  onChange={handleBreakMinutesChange}
                  className="time-input"
                />
                <span className="time-range">1-30 分钟</span>
              </div>
            </div>
          </div>

          {/* 声音设置 */}
          <div className="settings-section">
            <h3>🔊 声音设置</h3>
            
            <div className="toggle-group">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={onToggleSound}
                />
                <span className="toggle-slider"></span>
                <span className="toggle-text">启用声音提醒</span>
              </label>
            </div>

            {settings.soundEnabled && (
              <div className="sound-options">
                <label>提示音选择：</label>
                <select
                  value={settings.selectedSound}
                  onChange={(e) => onUpdateSelectedSound(e.target.value)}
                  className="sound-select"
                >
                  <option value="default">默认提示音</option>
                  <option value="gentle">温和提示音</option>
                  <option value="urgent">紧急提示音</option>
                  <option value="nature">自然声音</option>
                </select>
              </div>
            )}
          </div>

          {/* 通知设置 */}
          <div className="settings-section">
            <h3>🔔 通知设置</h3>
            
            <div className="toggle-group">
              <label className="toggle-label">
                <input
                  type="checkbox"
                  checked={settings.notificationEnabled}
                  onChange={handleNotificationToggle}
                />
                <span className="toggle-slider"></span>
                <span className="toggle-text">启用浏览器通知</span>
              </label>
            </div>

            {settings.notificationEnabled && (
              <div className="notification-info">
                <p>💡 浏览器通知需要在页面获得焦点时才能正常工作</p>
                <button 
                  className="test-btn"
                  onClick={() => {
                    if ('Notification' in window) {
                      try {
                        new Notification('测试通知', {
                          body: '系统通知测试',
                          requireInteraction: false
                        });
                        alert('已请求发送系统通知。如果未收到，请检查系统设置或勿扰模式。');
                      } catch (e) {
                        alert('发送通知失败: ' + e.message);
                      }
                    } else {
                      alert('您的浏览器不支持系统通知');
                    }
                  }}
                  style={{
                    marginTop: '8px',
                    padding: '4px 8px',
                    fontSize: '0.85rem',
                    backgroundColor: '#f0f0f0',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  测试通知权限
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="settings-footer">
          <button className="reset-btn" onClick={onResetToDefault}>
            🔄 恢复默认设置
          </button>
          <button className="save-btn" onClick={onClose}>
            ✅ 保存并关闭
          </button>
        </div>
      </div>
    </div>
  );
}