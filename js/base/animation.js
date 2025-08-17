import Sprite from './sprite.js';

const __ = {
  timer: Symbol('timer'),
};

/**
 * 简易的帧动画类实现
 * 继承自Sprite，添加了帧动画播放功能
 */
export default class Animation extends Sprite {
  constructor(imgSrc, width, height) {
    super(imgSrc, width, height);

    this.isPlaying = false; // 当前动画是否播放中
    this.loop = false; // 动画是否需要循环播放
    this.interval = 1000 / 60; // 每一帧的时间间隔
    this[__.timer] = null; // 帧定时器
    this.index = -1; // 当前播放的帧
    this.count = 0; // 总帧数
    this.imgList = []; // 帧图片集合
  }

  /**
   * 初始化帧动画的所有帧
   * @param {Array} imgList - 帧图片的路径数组
   */
  initFrames(imgList) {
    this.imgList = imgList.map((src) => {
      // 检查是否在微信小程序环境中
      let img;
      if (typeof wx !== 'undefined' && wx.createImage) {
        img = wx.createImage();
      } else {
        // 浏览器环境使用标准Image对象
        img = new Image();
      }
      img.src = src;
      return img;
    });

    this.count = imgList.length;

    // 推入到全局动画池，便于全局绘图的时候遍历和绘制当前动画帧
    if (GameGlobal.databus && GameGlobal.databus.animations) {
      GameGlobal.databus.animations.push(this);
    }
  }

  /**
   * 将播放中的帧绘制到canvas上
   * @param {CanvasRenderingContext2D} ctx 
   */
  aniRender(ctx) {
    if (this.index >= 0 && this.index < this.count && this.imgList[this.index]) {
      ctx.drawImage(
        this.imgList[this.index],
        this.x,
        this.y,
        this.width * 1.2,
        this.height * 1.2
      );
    }
  }

  /**
   * 播放预定的帧动画
   * @param {number} index - 起始帧索引
   * @param {boolean} loop - 是否循环播放
   */
  playAnimation(index = 0, loop = false) {
    this.visible = false; // 动画播放时隐藏精灵图
    this.isPlaying = true;
    this.loop = loop;
    this.index = index;

    if (this.interval > 0 && this.count) {
      this[__.timer] = setInterval(this.frameLoop.bind(this), this.interval);
    }
  }

  /**
   * 停止帧动画播放
   */
  stopAnimation() {
    this.isPlaying = false;
    this.index = -1;
    
    if (this[__.timer]) {
      clearInterval(this[__.timer]);
      this[__.timer] = null; // 清空定时器引用
      this.emit('stopAnimation');
    }
  }

  /**
   * 帧遍历
   */
  frameLoop() {
    this.index++;

    if (this.index >= this.count) {
      if (this.loop) {
        this.index = 0; // 循环播放
      } else {
        this.index = this.count - 1; // 保持在最后一帧
        this.stopAnimation(); // 停止播放
      }
    }
  }

  /**
   * 暂停动画
   */
  pauseAnimation() {
    if (this[__.timer]) {
      clearInterval(this[__.timer]);
      this[__.timer] = null;
    }
    this.isPlaying = false;
  }

  /**
   * 恢复动画
   */
  resumeAnimation() {
    if (!this.isPlaying && this.count > 0) {
      this.isPlaying = true;
      this[__.timer] = setInterval(this.frameLoop.bind(this), this.interval);
    }
  }

  /**
   * 设置动画播放速度
   * @param {number} fps - 每秒帧数
   */
  setFPS(fps) {
    this.interval = 1000 / fps;
    
    // 如果动画正在播放，重新设置定时器
    if (this.isPlaying) {
      this.pauseAnimation();
      this.resumeAnimation();
    }
  }

  /**
   * 跳转到指定帧
   * @param {number} frameIndex - 帧索引
   */
  gotoFrame(frameIndex) {
    if (frameIndex >= 0 && frameIndex < this.count) {
      this.index = frameIndex;
    }
  }

  /**
   * 获取当前帧索引
   * @returns {number} 当前帧索引
   */
  getCurrentFrame() {
    return this.index;
  }

  /**
   * 获取总帧数
   * @returns {number} 总帧数
   */
  getTotalFrames() {
    return this.count;
  }

  /**
   * 检查动画是否播放完成
   * @returns {boolean} 是否播放完成
   */
  isComplete() {
    return !this.loop && this.index >= this.count - 1;
  }

  /**
   * 重置动画到初始状态
   */
  reset() {
    this.stopAnimation();
    this.index = -1;
    this.visible = true;
  }

  /**
   * 销毁动画
   */
  destroy() {
    super.destroy();
    this.stopAnimation();
    
    // 从全局动画池中移除
    if (GameGlobal.databus && GameGlobal.databus.animations) {
      const index = GameGlobal.databus.animations.indexOf(this);
      if (index > -1) {
        GameGlobal.databus.animations.splice(index, 1);
      }
    }
  }
}