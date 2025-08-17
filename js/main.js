import './render.js'; // 初始化Canvas
import { canvas } from './render.js'; // 导入canvas
import Kangaroo from './player/kangaroo.js'; // 导入袋鼠类
import Platform from './objects/platform.js'; // 导入平台类
import BackGround from './runtime/background.js'; // 导入背景类
import GameInfo from './runtime/gameinfo.js'; // 导入游戏UI类
import Music from './runtime/music.js'; // 导入音乐类
import DataBus from './databus.js'; // 导入数据类，用于管理游戏状态和数据

const PLATFORM_GENERATE_DISTANCE = 200; // 平台生成间距（横版游戏减小间距）
const ctx = GameGlobal.ctx; // 获取canvas的2D绘图上下文

GameGlobal.databus = new DataBus(); // 全局数据管理，用于管理游戏状态和数据
GameGlobal.musicManager = new Music(); // 全局音乐管理实例

/**
 * 袋鼠跳一跳游戏主函数
 */
export default class Main {
  aniId = 0; // 用于存储动画帧的ID
  bg = new BackGround(); // 创建背景
  kangaroo = new Kangaroo(); // 创建袋鼠
  gameInfo = new GameInfo(); // 创建游戏UI显示
  isCharging = false; // 是否正在蓄力
  chargeStartTime = 0; // 蓄力开始时间
  maxChargeTime = 2000; // 最大蓄力时间(毫秒)

  constructor() {
    // 当开始游戏被点击时，重新开始游戏
    this.gameInfo.on('restart', this.start.bind(this));
    
    // 初始化触摸事件
    this.initTouchEvents();

    // 开始游戏
    this.start();
  }

  /**
   * 初始化触摸事件处理
   */
  initTouchEvents() {
    wx.onTouchStart((e) => {
      if (GameGlobal.databus.isGameOver || this.kangaroo.isJumping) {
        return;
      }
      
      this.isCharging = true;
      this.chargeStartTime = Date.now();
      this.kangaroo.startCharging();
    });

    wx.onTouchEnd((e) => {
      if (GameGlobal.databus.isGameOver || !this.isCharging) {
        return;
      }
      
      const chargeTime = Math.min(Date.now() - this.chargeStartTime, this.maxChargeTime);
      const jumpPower = chargeTime / this.maxChargeTime; // 0-1之间的跳跃力度
      
      this.kangaroo.jump(jumpPower);
      this.isCharging = false;
      
      GameGlobal.musicManager.playJump(); // 播放跳跃音效
    });
  }

  /**
   * 开始或重启游戏
   */
  start() {
    GameGlobal.databus.reset(); // 重置数据
    this.kangaroo.init(); // 重置袋鼠状态
    this.generateInitialPlatforms(); // 生成初始平台
    
    // 启动背景音乐
    GameGlobal.musicManager.startBGM();
    
    cancelAnimationFrame(this.aniId); // 清除上一局的动画
    this.aniId = requestAnimationFrame(this.loop.bind(this)); // 开始新的动画循环
  }

  /**
   * 生成初始平台
   */
  generateInitialPlatforms() {
    // 清空现有平台
    GameGlobal.databus.platforms = [];
    
    // 生成起始平台（横版游戏，在左下角）
    const startPlatform = GameGlobal.databus.pool.getItemByClass('platform', Platform);
    startPlatform.init(50, GameGlobal.screenHeight - 100, 120, 25);
    GameGlobal.databus.platforms.push(startPlatform);
    
    // 生成后续平台
    for (let i = 1; i < 15; i++) {
      this.generateNextPlatform();
    }
  }

  /**
   * 生成下一个平台（横版游戏优化）
   */
  generateNextPlatform() {
    const lastPlatform = GameGlobal.databus.platforms[GameGlobal.databus.platforms.length - 1];
    if (!lastPlatform) return;
    
    // 横版游戏平台参数
    const minDistance = 120 + Math.min(GameGlobal.databus.score * 1.5, 100); // 随分数增加难度，但有上限
    const maxDistance = 220 + Math.min(GameGlobal.databus.score * 2, 150);
    const distance = Math.random() * (maxDistance - minDistance) + minDistance;
    
    const platformWidth = Math.random() * 60 + 70; // 70-130px宽度
    const platformHeight = 25;
    
    // 横版游戏：主要向右延伸，高度变化较小
    const x = lastPlatform.x + distance;
    const maxHeight = GameGlobal.screenHeight - 150;
    const minHeight = 100;
    const y = Math.max(minHeight, Math.min(maxHeight, 
      lastPlatform.y + (Math.random() * 80 - 40))); // 高度变化减小
    
    const platform = GameGlobal.databus.pool.getItemByClass('platform', Platform);
    platform.init(x, y, platformWidth, platformHeight);
    GameGlobal.databus.platforms.push(platform);
  }

  /**
   * 碰撞检测
   */
  collisionDetection() {
    // 检测袋鼠与平台的碰撞
    for (let i = 0; i < GameGlobal.databus.platforms.length; i++) {
      const platform = GameGlobal.databus.platforms[i];
      
      if (this.kangaroo.isLandingOn(platform)) {
        this.kangaroo.landOnPlatform(platform);
        
        // 计算得分（平台越小得分越高）
        const baseScore = 10;
        const sizeBonus = Math.floor((200 - platform.width) / 10);
        const score = Math.max(baseScore + sizeBonus, baseScore);
        
        GameGlobal.databus.score += score;
        GameGlobal.musicManager.playScore(); // 播放得分音效
        
        // 生成新平台
        this.generateNextPlatform();
        
        // 移除过远的平台
        this.cleanupPlatforms();
        
        break;
      }
    }
    
    // 检测袋鼠是否掉落
    if (this.kangaroo.y > canvas.height + 100) {
      GameGlobal.databus.gameOver();
      GameGlobal.musicManager.playGameOver();
    }
  }

  /**
   * 清理过远的平台
   */
  cleanupPlatforms() {
    const kangarooX = this.kangaroo.x;
    GameGlobal.databus.platforms = GameGlobal.databus.platforms.filter(platform => {
      if (platform.x < kangarooX - 800) {
        GameGlobal.databus.pool.recover('platform', platform);
        return false;
      }
      return true;
    });
  }

  /**
   * canvas重绘函数
   */
  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 计算相机偏移（跟随袋鼠，但确保袋鼠在屏幕内）
    const cameraX = Math.max(0, this.kangaroo.x - GameGlobal.screenWidth / 4);
    
    ctx.save();
    ctx.translate(-cameraX, 0);
    
    this.bg.render(ctx); // 绘制背景
    
    // 绘制所有平台
    GameGlobal.databus.platforms.forEach(platform => platform.render(ctx));
    
    this.kangaroo.render(ctx); // 绘制袋鼠
    
    ctx.restore();
    
    // 绘制UI（不受相机影响）
    this.gameInfo.render(ctx);
    
    // 绘制蓄力指示器
    if (this.isCharging) {
      this.renderChargeIndicator(ctx);
    }
  }

  /**
   * 绘制蓄力指示器
   */
  renderChargeIndicator(ctx) {
    const chargeTime = Math.min(Date.now() - this.chargeStartTime, this.maxChargeTime);
    const chargeRatio = chargeTime / this.maxChargeTime;
    
    const barWidth = 200;
    const barHeight = 20;
    const x = (canvas.width - barWidth) / 2;
    const y = 50;
    
    // 绘制背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(x, y, barWidth, barHeight);
    
    // 绘制蓄力条
    const fillWidth = barWidth * chargeRatio;
    const hue = (1 - chargeRatio) * 120; // 从绿色到红色
    ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
    ctx.fillRect(x, y, fillWidth, barHeight);
    
    // 绘制边框
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, barWidth, barHeight);
  }

  /**
   * 游戏逻辑更新
   */
  update() {
    GameGlobal.databus.frame++;
    
    if (GameGlobal.databus.isGameOver) {
      return;
    }
    
    // 计算相机位置并传递给背景
    const cameraX = this.kangaroo.x - GameGlobal.screenWidth / 2;
    this.bg.update(cameraX);
    this.kangaroo.update();
    
    // 更新所有平台
    GameGlobal.databus.platforms.forEach(platform => platform.update());
    
    this.collisionDetection();
  }

  /**
   * 游戏主循环
   */
  loop() {
    this.update();
    this.render();
    
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }
}