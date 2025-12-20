import { useState } from 'react';

const STORAGE_KEY = 'pomodoro-timer-settings';
const DEFAULT_SETTINGS = {
  workMinutes: 25,
  breakMinutes: 5,
  soundEnabled: true,
  notificationEnabled: true,
  selectedSound: 'default'
};

const PRESET_OPTIONS = [
  { name: '经典番茄钟', workMinutes: 25, breakMinutes: 5 },
  { name: '延长专注', workMinutes: 45, breakMinutes: 10 },
  { name: '短时冲刺', workMinutes: 15, breakMinutes: 3 },
  { name: '深度工作', workMinutes: 50, breakMinutes: 10 },
  { name: '自定义', workMinutes: 0, breakMinutes: 0 }
];

// 从 localStorage 加载设置的辅助函数
const loadSettingsFromStorage = () => {
  try {
    const savedSettings = localStorage.getItem(STORAGE_KEY);
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch (error) {
    console.warn('Failed to load settings from localStorage:', error);
  }
  return DEFAULT_SETTINGS;
};

export function useTimerSettings() {
  // 直接从localStorage初始化状态，避免在effect中同步调用setState
  const [settings, setSettings] = useState(loadSettingsFromStorage);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // 不再需要在effect中加载设置，因为已经在初始化时加载了

  // 保存设置到 localStorage
  const saveSettings = (newSettings) => {
    try {
      const updatedSettings = { ...settings, ...newSettings };
      setSettings(updatedSettings);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedSettings));
    } catch (error) {
      console.warn('Failed to save settings to localStorage:', error);
    }
  };

  // 更新工作时长
  const updateWorkMinutes = (minutes) => {
    if (minutes >= 1 && minutes <= 60) {
      saveSettings({ workMinutes: minutes });
    }
  };

  // 更新休息时长
  const updateBreakMinutes = (minutes) => {
    if (minutes >= 1 && minutes <= 30) {
      saveSettings({ breakMinutes: minutes });
    }
  };

  // 应用预设
  const applyPreset = (preset) => {
    if (preset.workMinutes > 0 && preset.breakMinutes > 0) {
      saveSettings({
        workMinutes: preset.workMinutes,
        breakMinutes: preset.breakMinutes
      });
    }
  };

  // 切换声音开关
  const toggleSound = () => {
    saveSettings({ soundEnabled: !settings.soundEnabled });
  };

  // 切换通知开关
  const toggleNotification = () => {
    saveSettings({ notificationEnabled: !settings.notificationEnabled });
  };

  // 更新选中的声音
  const updateSelectedSound = (sound) => {
    saveSettings({ selectedSound: sound });
  };

  // 重置为默认设置
  const resetToDefault = () => {
    saveSettings(DEFAULT_SETTINGS);
  };

  // 打开/关闭设置面板
  const openSettings = () => setIsSettingsOpen(true);
  const closeSettings = () => setIsSettingsOpen(false);

  return {
    settings,
    isSettingsOpen,
    presetOptions: PRESET_OPTIONS,
    updateWorkMinutes,
    updateBreakMinutes,
    applyPreset,
    toggleSound,
    toggleNotification,
    updateSelectedSound,
    resetToDefault,
    openSettings,
    closeSettings
  };
}