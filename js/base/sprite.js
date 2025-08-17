import Emitter from '../libs/tinyemitter.js';

/**
 * 游戏基础的精灵类
 * 所有游戏对象的基类，提供基本的渲染和碰撞检测功能
 */
export default class Sprite extends Emitter {
  visible = true; // 是否可见
  isActive = true; // 是否可碰撞

  constructor(imgSrc = '', width = 0, height = 0, x = 0, y = 0) {
    super();
    
    // 创建图片对象
    if (imgSrc) {
      // 检查是否在微信小程序环境中
      if (typeof wx !== 'undefined' && wx.createImage) {
        this.img = wx.createImage();
      } else {
        // 浏览器环境使用标准Image对象
        this.img = new Image();
      }
      this.img.src = imgSrc;
    }

    this.width = width;
    this.height = height;
    this.x = x;
    this.y = y;
    this.visible = true;
    this.isActive = true;
  }

  /**
   * 将精灵图绘制在canvas上
   * @param {CanvasRenderingContext2D} ctx 
   */
  render(ctx) {
    if (!this.visible) return;

    if (this.img && this.img.complete && this.img.naturalWidth > 0) {
      ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
    }
  }

  /**
   * 更新精灵状态（子类可重写）
   */
  update() {
    // 基类默认不做任何更新
  }

  /**
   * 简单的碰撞检测定义：
   * 另一个精灵的中心点处于本精灵所在的矩形内即可
   * @param {Sprite} sp - Sprite的实例
   * @returns {boolean} 是否发生碰撞
   */
  isCollideWith(sp) {
    const spX = sp.x + sp.width / 2;
    const spY = sp.y + sp.height / 2;

    // 不可见则不检测
    if (!this.visible || !sp.visible) return false;
    // 不可碰撞则不检测
    if (!this.isActive || !sp.isActive) return false;

    return !!(spX >= this.x &&
             spX <= this.x + this.width &&
             spY >= this.y &&
             spY <= this.y + this.height);
  }

  /**
   * 矩形碰撞检测（更精确的碰撞检测）
   * @param {Sprite} sp - Sprite的实例
   * @returns {boolean} 是否发生碰撞
   */
  isRectCollideWith(sp) {
    // 不可见则不检测
    if (!this.visible || !sp.visible) return false;
    // 不可碰撞则不检测
    if (!this.isActive || !sp.isActive) return false;

    return !(this.x > sp.x + sp.width ||
             this.x + this.width < sp.x ||
             this.y > sp.y + sp.height ||
             this.y + this.height < sp.y);
  }

  /**
   * 获取精灵的边界框
   * @returns {Object} 边界框对象
   */
  getBounds() {
    return {
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height,
      centerX: this.x + this.width / 2,
      centerY: this.y + this.height / 2
    };
  }

  /**
   * 检测点是否在精灵内
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @returns {boolean} 点是否在精灵内
   */
  containsPoint(x, y) {
    return x >= this.x && x <= this.x + this.width &&
           y >= this.y && y <= this.y + this.height;
  }

  /**
   * 设置精灵位置
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   */
  setPosition(x, y) {
    this.x = x;
    this.y = y;
  }

  /**
   * 设置精灵大小
   * @param {number} width - 宽度
   * @param {number} height - 高度
   */
  setSize(width, height) {
    this.width = width;
    this.height = height;
  }

  /**
   * 显示精灵
   */
  show() {
    this.visible = true;
  }

  /**
   * 隐藏精灵
   */
  hide() {
    this.visible = false;
  }

  /**
   * 激活精灵（可参与碰撞检测）
   */
  activate() {
    this.isActive = true;
  }

  /**
   * 停用精灵（不参与碰撞检测）
   */
  deactivate() {
    this.isActive = false;
  }

  /**
   * 销毁精灵
   */
  destroy() {
    this.visible = false;
    this.isActive = false;
  }
}