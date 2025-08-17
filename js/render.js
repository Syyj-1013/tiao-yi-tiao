/**
 * Canvas渲染初始化
 * 微信小游戏Canvas设置
 */

// 初始化GameGlobal对象
if (typeof GameGlobal === 'undefined') {
  global.GameGlobal = {};
}

// 获取系统信息
const systemInfo = wx.getSystemInfoSync();

// 创建Canvas
const canvas = wx.createCanvas();
const ctx = canvas.getContext('2d');

// 设置Canvas尺寸为横版模式
// 确保宽度大于高度，实现横屏效果
const screenWidth = Math.max(systemInfo.screenWidth, systemInfo.screenHeight);
const screenHeight = Math.min(systemInfo.screenWidth, systemInfo.screenHeight);

canvas.width = screenWidth;
canvas.height = screenHeight;

// 设置全局Canvas变量
GameGlobal.canvas = canvas;
GameGlobal.ctx = ctx;
GameGlobal.screenWidth = screenWidth;
GameGlobal.screenHeight = screenHeight;

// 设置Canvas样式
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';

// 导出Canvas和上下文
export { canvas, ctx };