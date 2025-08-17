import Animation from '../base/animation.js';

// 袋鼠相关常量
const KANGAROO_IMG_SRC = 'resources/images/kangaroo.svg';
const KANGAROO_WIDTH = 60;
const KANGAROO_HEIGHT = 80;
const GRAVITY = 0.5; // 重力加速度（减小以延长跳跃时间）
const MIN_JUMP_VELOCITY = 12; // 最小跳跃速度（增加）
const MAX_JUMP_VELOCITY = 30; // 最大跳跃速度（增加）
const HORIZONTAL_SPEED_FACTOR = 0.8; // 水平速度系数（增加横向移动）

/**
 * 袋鼠角色类
 * 实现跳跃物理效果、动画和碰撞检测
 */
export default class Kangaroo extends Animation {
  constructor() {
    super(KANGAROO_IMG_SRC, KANGAROO_WIDTH, KANGAROO_HEIGHT);
    
    this.init();
  }

  init() {
    // 初始位置（横版布局，袋鼠在左侧）
    this.x = 100; // 固定在左侧
    this.y = GameGlobal.screenHeight - 150; // 调整高度适应横版
    
    // 物理属性
    this.velocityX = 0; // 水平速度
    this.velocityY = 0; // 垂直速度
    this.isJumping = false; // 是否在跳跃中
    this.isCharging = false; // 是否在蓄力
    this.onGround = true; // 是否在地面上
    this.currentPlatform = null; // 当前所在平台
    
    // 动画状态
    this.animationState = 'idle'; // idle, charging, jumping, landing
    
    this.visible = true;
    this.isActive = true;
  }

  /**
   * 开始蓄力
   */
  startCharging() {
    if (this.isJumping || !this.onGround) return;
    
    this.isCharging = true;
    this.animationState = 'charging';
  }

  /**
   * 执行跳跃
   * @param {number} power - 跳跃力度 (0-1)
   */
  jump(power) {
    if (this.isJumping || !this.onGround) return;
    
    // 计算跳跃速度
    const jumpVelocity = MIN_JUMP_VELOCITY + (MAX_JUMP_VELOCITY - MIN_JUMP_VELOCITY) * power;
    const horizontalVelocity = jumpVelocity * HORIZONTAL_SPEED_FACTOR;
    
    this.velocityY = -jumpVelocity; // 向上跳跃（负值）
    this.velocityX = horizontalVelocity; // 向右移动
    
    this.isJumping = true;
    this.isCharging = false;
    this.onGround = false;
    this.animationState = 'jumping';
    this.currentPlatform = null;
    
    // 记录跳跃统计（根据力度判断是否完美）
    const isPerfect = power > 0.8; // 力度超过80%视为完美跳跃
    GameGlobal.databus.recordJump(isPerfect);
  }

  /**
   * 更新袋鼠状态
   */
  update() {
    if (GameGlobal.databus.isGameOver) return;
    
    // 应用重力
    if (this.isJumping) {
      this.velocityY += GRAVITY;
      
      // 更新位置
      this.x += this.velocityX;
      this.y += this.velocityY;
      
      // 水平阻力
      this.velocityX *= 0.98;
    }
    
    // 更新动画状态
    this.updateAnimationState();
  }

  /**
   * 更新动画状态
   */
  updateAnimationState() {
    if (this.isCharging) {
      this.animationState = 'charging';
    } else if (this.isJumping) {
      if (this.velocityY < 0) {
        this.animationState = 'jumping';
      } else {
        this.animationState = 'falling';
      }
    } else {
      this.animationState = 'idle';
    }
  }

  /**
   * 检测是否正在降落到平台上
   * @param {Platform} platform - 平台对象
   * @returns {boolean}
   */
  isLandingOn(platform) {
    if (!this.isJumping || this.velocityY <= 0) return false;
    
    // 检测袋鼠底部是否接触平台顶部
    const kangarooBottom = this.y + this.height;
    const kangarooLeft = this.x;
    const kangarooRight = this.x + this.width;
    
    const platformTop = platform.y;
    const platformLeft = platform.x;
    const platformRight = platform.x + platform.width;
    
    // 垂直碰撞检测
    const isVerticalCollision = kangarooBottom >= platformTop && 
                               kangarooBottom <= platformTop + platform.height + 10;
    
    // 水平碰撞检测
    const isHorizontalCollision = kangarooRight > platformLeft && 
                                 kangarooLeft < platformRight;
    
    return isVerticalCollision && isHorizontalCollision;
  }

  /**
   * 降落到平台上
   * @param {Platform} platform - 平台对象
   */
  landOnPlatform(platform) {
    this.y = platform.y - this.height;
    this.velocityY = 0;
    this.velocityX = 0;
    this.isJumping = false;
    this.onGround = true;
    this.currentPlatform = platform;
    this.animationState = 'landing';
    
    // 播放着陆音效
    GameGlobal.musicManager.playLand();
    
    // 添加轻微的落地震动效果
    wx.vibrateShort({
      type: 'light'
    });
  }

  /**
   * 渲染袋鼠
   * @param {CanvasRenderingContext2D} ctx 
   */
  render(ctx) {
    if (!this.visible) return;
    
    ctx.save();
    
    // 移动到袋鼠位置
    ctx.translate(this.x, this.y);
    
    // 根据动画状态调整渲染效果
    switch (this.animationState) {
      case 'charging':
        // 蓄力时稍微压缩袋鼠
        ctx.translate(this.width / 2, this.height);
        ctx.scale(1.1, 0.9);
        ctx.translate(-this.width / 2, -this.height);
        break;
        
      case 'jumping':
        // 跳跃时拉伸袋鼠
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(0.9, 1.1);
        ctx.translate(-this.width / 2, -this.height / 2);
        break;
        
      case 'falling':
        // 下落时稍微压缩
        ctx.translate(this.width / 2, this.height / 2);
        ctx.scale(1.05, 0.95);
        ctx.translate(-this.width / 2, -this.height / 2);
        break;
    }
    
    // 绘制袋鼠（使用矩形袋鼠设计）
    // 主体 - 橙色矩形
    ctx.fillStyle = '#FF8C42';
    ctx.fillRect(0, 0, this.width, this.height);
    
    // 肚子 - 浅橙色
    ctx.fillStyle = '#FFB366';
    ctx.fillRect(this.width * 0.2, this.height * 0.3, this.width * 0.6, this.height * 0.4);
    
    // 眼睛 - 黑色小方块
    ctx.fillStyle = '#000';
    ctx.fillRect(this.width * 0.3, this.height * 0.2, 4, 4);
    ctx.fillRect(this.width * 0.6, this.height * 0.2, 4, 4);
    
    // 鼻子 - 小黑点
    ctx.fillStyle = '#000';
    ctx.fillRect(this.width * 0.47, this.height * 0.32, 3, 2);
    
    // 耳朵 - 深橙色小矩形
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(this.width * 0.2, this.height * 0.05, 8, 12);
    ctx.fillRect(this.width * 0.65, this.height * 0.05, 8, 12);
    
    // 脚 - 深橙色
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(this.width * 0.15, this.height * 0.85, 12, 8);
    ctx.fillRect(this.width * 0.6, this.height * 0.85, 12, 8);
    
    // 尾巴 - 深橙色小矩形
    ctx.fillStyle = '#D2691E';
    ctx.fillRect(this.width * 0.85, this.height * 0.4, 6, 20);
    
    ctx.restore();
    
    // 调试信息（可选）
    if (false) { // 设置为true来显示调试信息
      ctx.fillStyle = 'red';
      ctx.fillRect(this.x, this.y, this.width, this.height);
      
      ctx.fillStyle = 'white';
      ctx.font = '12px Arial';
      ctx.fillText(`State: ${this.animationState}`, this.x, this.y - 10);
      ctx.fillText(`VelY: ${this.velocityY.toFixed(1)}`, this.x, this.y - 25);
    }
  }

  /**
   * 获取袋鼠的边界框（用于碰撞检测）
   */
  getBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height
    };
  }

  /**
   * 重置袋鼠状态
   */
  reset() {
    this.init();
  }
}