let instance;

/**
 * 袋鼠跳一跳音效管理器
 */
export default class Music {
  bgmAudio = wx.createInnerAudioContext();
  jumpAudio = wx.createInnerAudioContext();
  landAudio = wx.createInnerAudioContext();
  scoreAudio = wx.createInnerAudioContext();
  gameOverAudio = wx.createInnerAudioContext();

  constructor() {
    if (instance) return instance;

    instance = this;

    // 背景音乐设置
    this.bgmAudio.loop = true; // 背景音乐循环播放
    this.bgmAudio.autoplay = false; // 需要用户交互后才能播放
    this.bgmAudio.src = 'resources/audio/bg.mp3';
    
    // 游戏音效设置
    this.jumpAudio.src = 'resources/audio/jump.mp3';
    this.landAudio.src = 'resources/audio/land.mp3';
    this.scoreAudio.src = 'resources/audio/score.mp3';
    this.gameOverAudio.src = 'resources/audio/gameover.mp3';
    
    // 音量设置
    this.jumpAudio.volume = 0.6;
    this.landAudio.volume = 0.4;
    this.scoreAudio.volume = 0.8;
    this.gameOverAudio.volume = 0.7;
  }

  /**
   * 播放跳跃音效
   */
  playJump() {
    try {
      this.jumpAudio.currentTime = 0;
      this.jumpAudio.play();
    } catch (e) {
      console.log('播放跳跃音效失败:', e);
    }
  }

  /**
   * 播放着陆音效
   */
  playLand() {
    try {
      this.landAudio.currentTime = 0;
      this.landAudio.play();
    } catch (e) {
      console.log('播放着陆音效失败:', e);
    }
  }

  /**
   * 播放得分音效
   */
  playScore() {
    try {
      this.scoreAudio.currentTime = 0;
      this.scoreAudio.play();
    } catch (e) {
      console.log('播放得分音效失败:', e);
    }
  }

  /**
   * 播放游戏结束音效
   */
  playGameOver() {
    try {
      this.gameOverAudio.currentTime = 0;
      this.gameOverAudio.play();
    } catch (e) {
      console.log('播放游戏结束音效失败:', e);
    }
  }

  /**
   * 停止背景音乐
   */
  stopBGM() {
    try {
      this.bgmAudio.pause();
    } catch (e) {
      console.log('停止背景音乐失败:', e);
    }
  }

  /**
   * 开始播放背景音乐
   */
  startBGM() {
    try {
      this.bgmAudio.play();
    } catch (e) {
      console.log('播放背景音乐失败:', e);
    }
  }

  /**
   * 设置音效开关
   * @param {boolean} enabled - 是否启用音效
   */
  setSoundEnabled(enabled) {
    const volume = enabled ? 1 : 0;
    
    this.jumpAudio.volume = enabled ? 0.6 : 0;
    this.landAudio.volume = enabled ? 0.4 : 0;
    this.scoreAudio.volume = enabled ? 0.8 : 0;
    this.gameOverAudio.volume = enabled ? 0.7 : 0;
  }

  /**
   * 设置背景音乐开关
   * @param {boolean} enabled - 是否启用背景音乐
   */
  setBGMEnabled(enabled) {
    if (enabled) {
      this.startBGM();
    } else {
      this.stopBGM();
    }
  }
}