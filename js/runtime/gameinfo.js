import Emitter from '../libs/tinyemitter.js';

const atlas = wx.createImage();
atlas.src = 'images/Common.png';

/**
 * 袋鼠跳一跳游戏信息显示类
 * 负责显示分数、最高分、游戏结束界面等UI元素
 */
export default class GameInfo extends Emitter {
  constructor() {
    super();

    // 重新开始按钮区域（横版游戏调整位置）
    this.btnArea = {
      startX: GameGlobal.screenWidth / 2 - 80,
      startY: GameGlobal.screenHeight / 2 + 90,
      endX: GameGlobal.screenWidth / 2 + 80,
      endY: GameGlobal.screenHeight / 2 + 130,
    };

    // 绑定触摸事件
    wx.onTouchStart(this.touchEventHandler.bind(this))
  }

  /**
   * 设置字体样式
   * @param {CanvasRenderingContext2D} ctx 
   * @param {string} color - 字体颜色
   * @param {string} size - 字体大小
   */
  setFont(ctx, color = '#ffffff', size = '20px') {
    ctx.fillStyle = color;
    ctx.font = `${size} Arial`;
    ctx.textAlign = 'left';
  }

  /**
   * 渲染游戏UI
   * @param {CanvasRenderingContext2D} ctx 
   */
  render(ctx) {
    this.renderGameScore(ctx); // 绘制当前分数和最高分
    this.renderGameInstructions(ctx); // 绘制游戏说明

    // 游戏结束时显示游戏结束画面
    if (GameGlobal.databus.isGameOver) {
      this.renderGameOver(ctx); // 绘制游戏结束画面
    }
  }

  /**
   * 渲染当前分数、时间和统计信息（横版布局）
   * @param {CanvasRenderingContext2D} ctx 
   */
  renderGameScore(ctx) {
    // 更新游戏时间
    GameGlobal.databus.updateGameTime();
    
    // 左上角显示分数和时间
    this.setFont(ctx, '#ffffff', '20px');
    ctx.textAlign = 'left';
    ctx.fillText(`分数: ${GameGlobal.databus.score}`, 20, 30);
    ctx.fillText(`时间: ${this.formatTime(GameGlobal.databus.gameTime)}`, 20, 55);
    
    // 右上角显示统计信息
    ctx.textAlign = 'right';
    ctx.fillText(`最高分: ${GameGlobal.databus.bestScore}`, GameGlobal.screenWidth - 20, 30);
    ctx.fillText(`跳跃: ${GameGlobal.databus.jumpCount}`, GameGlobal.screenWidth - 20, 55);
    ctx.fillText(`完美: ${GameGlobal.databus.perfectJumps}`, GameGlobal.screenWidth - 20, 80);
  }

  /**
   * 格式化时间显示
   * @param {number} seconds - 秒数
   * @returns {string} 格式化的时间字符串
   */
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  /**
   * 渲染游戏说明（横版游戏）
   * @param {CanvasRenderingContext2D} ctx 
   */
  renderGameInstructions(ctx) {
    if (GameGlobal.databus.isGameOver || GameGlobal.databus.jumpCount > 0) {
      return; // 游戏开始后隐藏说明
    }
    
    // 显示游戏说明
    this.setFont(ctx, '#ffffff', '18px');
    ctx.textAlign = 'center';
    
    const centerX = GameGlobal.screenWidth / 2;
    const centerY = GameGlobal.screenHeight / 2;
    
    ctx.fillText('🎮 横版袋鼠跳跃', centerX, centerY - 60);
    this.setFont(ctx, '#ffeb3b', '16px');
    ctx.fillText('长按屏幕蓄力跳跃', centerX, centerY - 20);
    ctx.fillText('力度越大跳得越远', centerX, centerY + 5);
    ctx.fillText('完美跳跃获得更多分数', centerX, centerY + 30);
    
    this.setFont(ctx, '#4CAF50', '14px');
    ctx.fillText('点击屏幕开始游戏', centerX, centerY + 60);
    
    ctx.textAlign = 'left'; // 重置对齐方式
  }

  /**
   * 渲染游戏结束界面（横版游戏增强版）
   * @param {CanvasRenderingContext2D} ctx 
   */
  renderGameOver(ctx) {
    // 绘制半透明背景
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, GameGlobal.screenWidth, GameGlobal.screenHeight);
    
    const centerX = GameGlobal.screenWidth / 2;
    const centerY = GameGlobal.screenHeight / 2;
    
    // 绘制游戏结束标题
    this.setFont(ctx, '#ff4444', '32px');
    ctx.textAlign = 'center';
    ctx.fillText('🎮 游戏结束', centerX, centerY - 120);
    
    // 绘制统计信息面板
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(centerX - 150, centerY - 80, 300, 120);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(centerX - 150, centerY - 80, 300, 120);
    
    // 绘制详细统计
    this.setFont(ctx, '#ffffff', '20px');
    ctx.fillText(`本次得分: ${GameGlobal.databus.score}`, centerX, centerY - 50);
    
    this.setFont(ctx, '#ffeb3b', '16px');
    ctx.fillText(`游戏时间: ${this.formatTime(GameGlobal.databus.gameTime)}`, centerX, centerY - 25);
    ctx.fillText(`总跳跃: ${GameGlobal.databus.jumpCount} 次`, centerX, centerY - 5);
    ctx.fillText(`完美跳跃: ${GameGlobal.databus.perfectJumps} 次`, centerX, centerY + 15);
    
    // 计算完美率
    const perfectRate = GameGlobal.databus.jumpCount > 0 ? 
      Math.round((GameGlobal.databus.perfectJumps / GameGlobal.databus.jumpCount) * 100) : 0;
    ctx.fillText(`完美率: ${perfectRate}%`, centerX, centerY + 35);
    
    // 检查是否创造新纪录
    if (GameGlobal.databus.score === GameGlobal.databus.bestScore && GameGlobal.databus.score > 0) {
      this.setFont(ctx, '#ffd700', '22px');
      ctx.fillText('🎉 新纪录！', centerX, centerY + 65);
    } else {
      this.setFont(ctx, '#cccccc', '18px');
      ctx.fillText(`历史最高: ${GameGlobal.databus.bestScore}`, centerX, centerY + 65);
    }
    
    // 绘制重新开始按钮
    this.drawRestartButton(ctx);
    
    ctx.textAlign = 'left'; // 重置对齐方式
  }

  /**
   * 绘制重新开始按钮
   * @param {CanvasRenderingContext2D} ctx 
   */
  drawRestartButton(ctx) {
    const buttonX = this.btnArea.startX;
    const buttonY = this.btnArea.startY;
    const buttonWidth = this.btnArea.endX - this.btnArea.startX;
    const buttonHeight = this.btnArea.endY - this.btnArea.startY;
    
    // 绘制按钮背景
    const gradient = ctx.createLinearGradient(buttonX, buttonY, buttonX, buttonY + buttonHeight);
    gradient.addColorStop(0, '#4CAF50');
    gradient.addColorStop(1, '#45a049');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    // 绘制按钮边框
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);
    
    // 绘制按钮文字
    this.setFont(ctx, '#ffffff', '18px');
    ctx.textAlign = 'center';
    ctx.fillText('🔄 重新开始', buttonX + buttonWidth / 2, buttonY + buttonHeight / 2 + 6);
  }

  /**
   * 触摸事件处理
   * @param {TouchEvent} event 
   */
  touchEventHandler(event) {
    const { clientX, clientY } = event.touches[0];

    // 只在游戏结束时处理重启按钮点击
    if (GameGlobal.databus.isGameOver) {
      if (
        clientX >= this.btnArea.startX &&
        clientX <= this.btnArea.endX &&
        clientY >= this.btnArea.startY &&
        clientY <= this.btnArea.endY
      ) {
        // 触发重启游戏事件
        this.emit('restart');
      }
    }
  }

  /**
   * 显示提示信息
   * @param {CanvasRenderingContext2D} ctx 
   * @param {string} message - 提示信息
   * @param {number} x - X坐标
   * @param {number} y - Y坐标
   * @param {string} color - 文字颜色
   */
  showTip(ctx, message, x, y, color = '#ffffff') {
    this.setFont(ctx, color, '16px');
    ctx.textAlign = 'center';
    
    // 绘制背景
    const textWidth = ctx.measureText(message).width;
    const padding = 10;
    
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(
      x - textWidth / 2 - padding,
      y - 20,
      textWidth + padding * 2,
      30
    );
    
    // 绘制文字
    ctx.fillStyle = color;
    ctx.fillText(message, x, y);
    
    ctx.textAlign = 'left'; // 重置对齐方式
  }

  /**
   * 渲染连击效果
   * @param {CanvasRenderingContext2D} ctx 
   * @param {number} combo - 连击数
   */
  renderCombo(ctx, combo) {
    if (combo <= 1) return;
    
    this.setFont(ctx, '#ff6b6b', '28px');
    ctx.textAlign = 'center';
    
    const centerX = GameGlobal.screenWidth / 2;
    const centerY = 120;
    
    ctx.fillText(`${combo} 连击!`, centerX, centerY);
    
    ctx.textAlign = 'left'; // 重置对齐方式
  }
}