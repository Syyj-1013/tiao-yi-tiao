import Sprite from '../base/sprite.js';

const BACKGROUND_IMAGE_SRC = 'resources/images/bg.svg';
const BACKGROUND_WIDTH = 512;
const BACKGROUND_HEIGHT = 512;

/**
 * 袋鼠跳一跳游戏背景类
 * 提供渐变背景和云朵效果
 */
export default class BackGround extends Sprite {
  constructor() {
    super(BACKGROUND_IMAGE_SRC, BACKGROUND_WIDTH, BACKGROUND_HEIGHT);
    
    // 云朵数组
    this.clouds = [];
    this.initClouds();
    
    // 背景颜色渐变 - 更鲜艳的蓝天效果
    this.skyColors = {
      top: '#4A90E2',    // 深蓝色
      middle: '#74B9FF', // 明亮蓝色
      bottom: '#A8E6CF'  // 浅绿蓝色
    };
  }

  /**
   * 初始化云朵（横版游戏优化）
   */
  initClouds() {
    this.clouds = [];
    // 初始化更多云朵以支持无限滚动
    for (let i = 0; i < 20; i++) {
      this.clouds.push({
        x: Math.random() * GameGlobal.screenWidth * 6 - GameGlobal.screenWidth, // 更大的分布范围
        y: Math.random() * GameGlobal.screenHeight * 0.6, // 云朵主要在上半部分
        size: Math.random() * 25 + 15,
        speed: Math.random() * 0.3 + 0.1, // 减慢移动速度
        opacity: Math.random() * 0.4 + 0.1,
        layer: Math.random() > 0.5 ? 'front' : 'back' // 添加层次
      });
    }
  }

  update(cameraX = 0) {
    if (GameGlobal.databus.isGameOver) {
      return;
    }
    
    // 更新云朵位置（横版游戏视差效果）
    this.clouds.forEach(cloud => {
      // 根据层次调整移动速度
      const speedMultiplier = cloud.layer === 'front' ? 1.2 : 0.8;
      cloud.x -= cloud.speed * speedMultiplier;
    });
    
    // 动态管理云朵：移除过远的云朵，添加新的云朵
    this.manageClouds(cameraX);
  }
  
  /**
   * 动态管理云朵生成和清理
   * @param {number} cameraX - 相机X位置
   */
  manageClouds(cameraX) {
    // 移除距离相机太远的云朵
    this.clouds = this.clouds.filter(cloud => 
      cloud.x > cameraX - GameGlobal.screenWidth * 2 && 
      cloud.x < cameraX + GameGlobal.screenWidth * 3
    );
    
    // 确保前方有足够的云朵
    const frontClouds = this.clouds.filter(cloud => 
      cloud.x > cameraX + GameGlobal.screenWidth
    );
    
    // 如果前方云朵不足，生成新的云朵
    while (frontClouds.length < 8) {
      const newCloud = {
        x: cameraX + GameGlobal.screenWidth + Math.random() * GameGlobal.screenWidth * 2,
        y: Math.random() * GameGlobal.screenHeight * 0.6,
        size: Math.random() * 25 + 15,
        speed: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.4 + 0.1,
        layer: Math.random() > 0.5 ? 'front' : 'back'
      };
      this.clouds.push(newCloud);
      frontClouds.push(newCloud);
    }
  }

  /**
   * 渲染背景
   * @param {CanvasRenderingContext2D} ctx 
   */
  render(ctx) {
    // 获取当前变换矩阵来计算可视区域
    const transform = ctx.getTransform();
    const cameraX = -transform.e; // 相机X偏移
    
    // 绘制天空渐变背景（无限延伸）
    this.renderSkyGradient(ctx, cameraX);
    
    // 绘制云朵
    this.renderClouds(ctx);
    
    // 移除原始背景图片，保持纯净的蓝天白云效果
  }

  /**
   * 渲染天空渐变背景（无限滚动）
   * @param {CanvasRenderingContext2D} ctx 
   * @param {number} cameraX - 相机X偏移
   */
  renderSkyGradient(ctx, cameraX = 0) {
    const gradient = ctx.createLinearGradient(0, 0, 0, GameGlobal.screenHeight);
    gradient.addColorStop(0, this.skyColors.top);
    gradient.addColorStop(0.5, this.skyColors.middle);
    gradient.addColorStop(1, this.skyColors.bottom);
    
    ctx.fillStyle = gradient;
    
    // 渲染足够大的背景区域以支持无限滚动
    // 从相机左侧开始，渲染比屏幕更宽的区域
    const renderWidth = GameGlobal.screenWidth * 3; // 渲染3倍屏幕宽度
    const renderStartX = cameraX - GameGlobal.screenWidth;
    
    ctx.fillRect(renderStartX, 0, renderWidth, GameGlobal.screenHeight);
  }

  /**
   * 渲染云朵
   * @param {CanvasRenderingContext2D} ctx 
   */
  renderClouds(ctx) {
    this.clouds.forEach(cloud => {
      this.renderSingleCloud(ctx, cloud.x, cloud.y, cloud.size, cloud.opacity);
    });
  }

  /**
   * 渲染单个云朵
   * @param {CanvasRenderingContext2D} ctx 
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {number} size - 云朵大小
   * @param {number} opacity - 透明度
   */
  renderSingleCloud(ctx, x, y, size, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity * 0.9; // 增加云朵不透明度
    
    // 添加云朵阴影效果
    ctx.shadowColor = 'rgba(0, 0, 0, 0.1)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    ctx.fillStyle = '#ffffff';
    
    // 绘制云朵（由多个圆形组成，更蓬松的效果）
    const circles = [
      { offsetX: 0, offsetY: 0, radius: size * 0.6 },
      { offsetX: size * 0.4, offsetY: 0, radius: size * 0.5 },
      { offsetX: -size * 0.4, offsetY: 0, radius: size * 0.5 },
      { offsetX: size * 0.2, offsetY: -size * 0.3, radius: size * 0.4 },
      { offsetX: -size * 0.2, offsetY: -size * 0.3, radius: size * 0.4 },
      { offsetX: size * 0.6, offsetY: -size * 0.1, radius: size * 0.3 },
      { offsetX: -size * 0.6, offsetY: -size * 0.1, radius: size * 0.3 }
    ];
    
    ctx.beginPath();
    circles.forEach(circle => {
      ctx.arc(
        x + circle.offsetX,
        y + circle.offsetY,
        circle.radius,
        0,
        Math.PI * 2
      );
    });
    ctx.fill();
    
    ctx.restore();
  }

  /**
   * 添加新云朵（可用于动态效果）
   */
  addCloud() {
    this.clouds.push({
      x: GameGlobal.screenWidth + 50,
      y: Math.random() * GameGlobal.screenHeight * 0.6,
      size: Math.random() * 30 + 20,
      speed: Math.random() * 0.5 + 0.2,
      opacity: Math.random() * 0.3 + 0.1
    });
    
    // 限制云朵数量
    if (this.clouds.length > 12) {
      this.clouds.shift();
    }
  }

  /**
   * 根据游戏进度改变背景色调
   * @param {number} score - 当前分数
   */
  updateSkyColor(score) {
    // 根据分数改变天空颜色（可选功能）
    const progress = Math.min(score / 100, 1); // 100分为满进度
    
    if (progress > 0.8) {
      // 高分时变为黄昏色调
      this.skyColors = {
        top: '#FF6B6B',
        middle: '#FF8E53',
        bottom: '#FF6B9D'
      };
    } else if (progress > 0.5) {
      // 中等分数时变为橙色调
      this.skyColors = {
        top: '#74b9ff',
        middle: '#0984e3',
        bottom: '#6c5ce7'
      };
    } else {
      // 默认蓝色调
      this.skyColors = {
        top: '#4A90E2',    // 深蓝色
        middle: '#74B9FF', // 明亮蓝色
        bottom: '#A8E6CF'  // 浅绿蓝色
      };
    }
  }

  /**
   * 重置背景状态
   */
  reset() {
    this.initClouds();
    this.skyColors = {
      top: '#4A90E2',    // 深蓝色
      middle: '#74B9FF', // 明亮蓝色
      bottom: '#A8E6CF'  // 浅绿蓝色
    };
  }
}