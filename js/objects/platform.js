import Sprite from '../base/sprite.js';

// 平台相关常量
const PLATFORM_IMG_SRC = 'images/enemy.png'; // 暂时使用现有图片作为平台
const PLATFORM_COLORS = [
  '#4CAF50', // 绿色
  '#2196F3', // 蓝色
  '#FF9800', // 橙色
  '#9C27B0', // 紫色
  '#F44336'  // 红色
];

/**
 * 游戏平台类
 * 袋鼠需要跳跃到这些平台上
 */
export default class Platform extends Sprite {
  constructor() {
    super('', 0, 0); // 不使用图片，直接绘制矩形
    
    this.color = PLATFORM_COLORS[0];
    this.isActive = true;
    this.visible = true;
    
    // 平台特效
    this.glowIntensity = 0;
    this.glowDirection = 1;
  }

  /**
   * 初始化平台
   * @param {number} x - X坐标
   * @param {number} y - Y坐标 
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  init(x, y, width, height) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    
    // 根据平台大小选择颜色（小平台更亮）
    const colorIndex = Math.min(
      Math.floor((200 - width) / 30), 
      PLATFORM_COLORS.length - 1
    );
    this.color = PLATFORM_COLORS[Math.max(0, colorIndex)];
    
    this.isActive = true;
    this.visible = true;
    this.glowIntensity = 0;
  }

  /**
   * 更新平台状态
   */
  update() {
    if (GameGlobal.databus.isGameOver) return;
    
    // 更新发光效果
    this.glowIntensity += this.glowDirection * 0.02;
    if (this.glowIntensity >= 1) {
      this.glowIntensity = 1;
      this.glowDirection = -1;
    } else if (this.glowIntensity <= 0) {
      this.glowIntensity = 0;
      this.glowDirection = 1;
    }
  }

  /**
   * 渲染平台
   * @param {CanvasRenderingContext2D} ctx 
   */
  render(ctx) {
    if (!this.visible) return;
    
    ctx.save();
    
    // 绘制发光效果
    if (this.glowIntensity > 0) {
      const glowSize = 10 * this.glowIntensity;
      const gradient = ctx.createRadialGradient(
        this.x + this.width / 2, this.y + this.height / 2, 0,
        this.x + this.width / 2, this.y + this.height / 2, 
        Math.max(this.width, this.height) / 2 + glowSize
      );
      
      gradient.addColorStop(0, this.color + '80'); // 半透明
      gradient.addColorStop(1, this.color + '00'); // 完全透明
      
      ctx.fillStyle = gradient;
      ctx.fillRect(
        this.x - glowSize, 
        this.y - glowSize, 
        this.width + glowSize * 2, 
        this.height + glowSize * 2
      );
    }
    
    // 绘制平台主体
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    
    // 绘制平台边框
    ctx.strokeStyle = this.darkenColor(this.color, 0.3);
    ctx.lineWidth = 2;
    ctx.strokeRect(this.x, this.y, this.width, this.height);
    
    // 绘制平台高光
    const highlightGradient = ctx.createLinearGradient(
      this.x, this.y, 
      this.x, this.y + this.height
    );
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
    highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = highlightGradient;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    
    // 绘制平台纹理（可选）
    this.renderTexture(ctx);
    
    ctx.restore();
    
    // 调试信息（可选）
    if (false) { // 设置为true来显示调试信息
      ctx.fillStyle = 'white';
      ctx.font = '10px Arial';
      ctx.fillText(`${this.width}x${this.height}`, this.x, this.y - 5);
    }
  }

  /**
   * 绘制平台纹理
   * @param {CanvasRenderingContext2D} ctx 
   */
  renderTexture(ctx) {
    // 绘制简单的点状纹理
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    
    const dotSize = 2;
    const spacing = 8;
    
    for (let x = this.x + spacing; x < this.x + this.width - dotSize; x += spacing) {
      for (let y = this.y + spacing; y < this.y + this.height - dotSize; y += spacing) {
        if (Math.random() > 0.7) { // 随机显示一些点
          ctx.fillRect(x, y, dotSize, dotSize);
        }
      }
    }
  }

  /**
   * 使颜色变暗
   * @param {string} color - 十六进制颜色
   * @param {number} factor - 变暗系数 (0-1)
   * @returns {string} 变暗后的颜色
   */
  darkenColor(color, factor) {
    // 简单的颜色变暗算法
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    const newR = Math.floor(r * (1 - factor));
    const newG = Math.floor(g * (1 - factor));
    const newB = Math.floor(b * (1 - factor));
    
    return `rgb(${newR}, ${newG}, ${newB})`;
  }

  /**
   * 获取平台的边界框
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
   * 检测点是否在平台上
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {boolean}
   */
  containsPoint(x, y) {
    return x >= this.x && x <= this.x + this.width &&
           y >= this.y && y <= this.y + this.height;
  }

  /**
   * 平台被踩中时的效果
   */
  onLanded() {
    // 可以添加踩中效果，比如颜色变化、粒子效果等
    this.glowIntensity = 1;
    this.glowDirection = -1;
  }

  /**
   * 销毁平台
   */
  destroy() {
    this.isActive = false;
    this.visible = false;
  }

  /**
   * 重置平台状态
   */
  reset() {
    this.isActive = true;
    this.visible = true;
    this.glowIntensity = 0;
    this.glowDirection = 1;
  }
}