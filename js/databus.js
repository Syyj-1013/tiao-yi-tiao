import Pool from './base/pool.js';

let instance;

/**
 * 全局状态管理器
 * 负责管理袋鼠跳一跳游戏的状态，包括帧数、分数、平台、动画等
 */
export default class DataBus {
  // 直接在类中定义实例属性
  platforms = []; // 存储平台
  animations = []; // 存储动画
  frame = 0; // 当前帧数
  score = 0; // 当前分数
  bestScore = 0; // 历史最高分
  isGameOver = false; // 游戏是否结束
  pool = new Pool(); // 初始化对象池
  gameStartTime = 0; // 游戏开始时间
  gameTime = 0; // 游戏进行时间（秒）
  jumpCount = 0; // 跳跃次数
  perfectJumps = 0; // 完美跳跃次数

  constructor() {
    // 确保单例模式
    if (instance) return instance;

    instance = this;
    
    // 从本地存储加载最高分
    this.loadBestScore();
  }

  /**
   * 从本地存储加载最高分
   */
  loadBestScore() {
    try {
      const savedScore = wx.getStorageSync('kangaroo_best_score');
      if (savedScore) {
        this.bestScore = parseInt(savedScore) || 0;
      }
    } catch (e) {
      console.log('加载最高分失败:', e);
      this.bestScore = 0;
    }
  }

  /**
   * 保存最高分到本地存储
   */
  saveBestScore() {
    try {
      wx.setStorageSync('kangaroo_best_score', this.bestScore.toString());
    } catch (e) {
      console.log('保存最高分失败:', e);
    }
  }

  /**
   * 更新分数
   * @param {number} points - 要增加的分数
   */
  addScore(points) {
    this.score += points;
    
    // 检查是否创造新纪录
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveBestScore();
    }
  }

  /**
   * 更新游戏时间
   */
  updateGameTime() {
    if (!this.isGameOver && this.gameStartTime > 0) {
      this.gameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
    }
  }

  /**
   * 记录跳跃
   * @param {boolean} isPerfect - 是否为完美跳跃
   */
  recordJump(isPerfect = false) {
    this.jumpCount++;
    if (isPerfect) {
      this.perfectJumps++;
      this.addScore(10); // 完美跳跃额外得分
    } else {
      this.addScore(5); // 普通跳跃得分
    }
  }

  // 重置游戏状态
  reset() {
    this.frame = 0; // 当前帧数
    this.score = 0; // 当前分数
    this.platforms = []; // 存储平台
    this.animations = []; // 存储动画
    this.isGameOver = false; // 游戏是否结束
    this.gameStartTime = Date.now();
    this.gameTime = 0;
    this.jumpCount = 0;
    this.perfectJumps = 0;
  }

  // 游戏结束
  gameOver() {
    this.isGameOver = true;
    
    // 检查并保存最高分
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.saveBestScore();
    }
  }

  /**
   * 回收平台，进入对象池
   * 此后不进入帧循环
   * @param {Object} platform - 要回收的平台对象
   */
  removePlatform(platform) {
    const index = this.platforms.indexOf(platform);
    if (index > -1) {
      this.platforms.splice(index, 1);
      this.pool.recover('platform', platform); // 回收平台到对象池
    }
  }

  /**
   * 获取当前游戏统计信息
   */
  getGameStats() {
    return {
      currentScore: this.score,
      bestScore: this.bestScore,
      platformCount: this.platforms.length,
      frame: this.frame,
      isGameOver: this.isGameOver
    };
  }

  /**
   * 清理过远的平台（性能优化）
   * @param {number} kangarooX - 袋鼠的X坐标
   */
  cleanupPlatforms(kangarooX) {
    const cleanupDistance = 1000; // 清理距离
    
    this.platforms = this.platforms.filter(platform => {
      if (platform.x < kangarooX - cleanupDistance) {
        this.pool.recover('platform', platform);
        return false;
      }
      return true;
    });
  }

  /**
   * 获取袋鼠附近的平台（用于碰撞检测优化）
   * @param {number} kangarooX - 袋鼠的X坐标
   * @param {number} range - 检测范围
   */
  getNearbyPlatforms(kangarooX, range = 500) {
    return this.platforms.filter(platform => {
      return Math.abs(platform.x - kangarooX) <= range;
    });
  }
}