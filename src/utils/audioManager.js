class AudioManager {
  constructor() {
    this.audioContext = null;
    this.sounds = new Map();
    this.volume = 0.5;
    this.isInitialized = false;
    
    // 音频文件路径映射
    this.soundPaths = {
      default: '/sounds/work-end.wav',
      gentle: '/sounds/gentle-bell.wav',
      urgent: '/sounds/urgent-alarm.wav',
      nature: '/sounds/nature-chime.wav',
      click: '/sounds/click.wav'
    };

    // 默认音频参数
    this.soundConfig = {
      default: { frequency: 800, duration: 500, type: 'sine' },
      gentle: { frequency: 600, duration: 800, type: 'triangle' },
      urgent: { frequency: 1200, duration: 300, type: 'square' },
      nature: { frequency: 400, duration: 1000, type: 'sawtooth' },
      click: { frequency: 1000, duration: 100, type: 'sine' }
    };
  }

  // 初始化音频上下文
  init() {
    if (this.isInitialized) return;
    
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.isInitialized = true;
    } catch (error) {
      console.warn('音频上下文初始化失败:', error);
    }
  }

  // 播放指定类型的提示音
  async playSound(soundType = 'default') {
    if (!this.isInitialized) {
      this.init();
    }

    try {
      // 优先尝试加载音频文件
      const audioFile = await this.loadAudioFile(soundType);
      if (audioFile) {
        this.playAudioFile(audioFile);
        return;
      }
    } catch (error) {
      console.warn('音频文件加载失败，使用合成音频:', error);
    }

    // 如果音频文件加载失败，使用 Web Audio API 合成音频
    this.playSynthesizedSound(soundType);
  }

  // 加载音频文件
  async loadAudioFile(soundType) {
    const soundPath = this.soundPaths[soundType];
    if (!soundPath) return null;

    // 检查是否已经缓存
    if (this.sounds.has(soundPath)) {
      return this.sounds.get(soundPath);
    }

    try {
      const response = await fetch(soundPath);
      if (!response.ok) {
        throw new Error(`音频文件加载失败: ${response.status}`);
      }
      
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
      
      // 缓存音频数据
      this.sounds.set(soundPath, audioBuffer);
      return audioBuffer;
    } catch (error) {
      console.warn('音频文件加载失败:', error);
      return null;
    }
  }

  // 播放音频文件
  playAudioFile(audioBuffer) {
    if (!this.audioContext || !audioBuffer) return;

    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();
    
    source.buffer = audioBuffer;
    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    // 设置音量
    gainNode.gain.value = this.volume;
    
    source.start(0);
  }

  // 使用 Web Audio API 合成音频
  playSynthesizedSound(soundType) {
    if (!this.audioContext) return;

    const config = this.soundConfig[soundType] || this.soundConfig.default;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    
    // 设置音频参数
    oscillator.type = config.type;
    oscillator.frequency.value = config.frequency;
    
    // 设置音量
    gainNode.gain.value = this.volume;
    
    // 淡入淡出效果
    gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(this.volume, this.audioContext.currentTime + 0.05);
    gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + config.duration / 1000);
    
    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + config.duration / 1000);
  }

  // 设置音量
  setVolume(volume) {
    this.volume = Math.max(0, Math.min(1, volume));
  }

  // 获取当前音量
  getVolume() {
    return this.volume;
  }

  // 播放工作结束提示音
  playWorkEnd() {
    this.playSound('default');
  }

  // 播放休息结束提示音
  playBreakEnd() {
    this.playSound('gentle');
  }

  // 播放点击音效
  playClick() {
    this.playSound('click');
  }

  // 预加载所有音频文件
  async preloadAllSounds() {
    const soundTypes = Object.keys(this.soundPaths);
    const loadPromises = soundTypes.map(type => this.loadAudioFile(type));
    
    try {
      await Promise.allSettled(loadPromises);
      console.log('音频文件预加载完成');
    } catch (error) {
      console.warn('音频文件预加载部分失败:', error);
    }
  }

  // 检查浏览器音频支持
  static isSupported() {
    return !!(window.AudioContext || window.webkitAudioContext);
  }

  // 请求音频权限（某些浏览器需要用户交互）
  async requestAudioPermission() {
    if (!this.isInitialized) {
      this.init();
    }
    
    if (this.audioContext && this.audioContext.state === 'suspended') {
      try {
        await this.audioContext.resume();
        return true;
      } catch (error) {
        console.warn('音频权限请求失败:', error);
        return false;
      }
    }
    
    return true;
  }
}

// 创建全局音频管理器实例
const audioManager = new AudioManager();

export default audioManager;