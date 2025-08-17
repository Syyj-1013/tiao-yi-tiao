/**
 * TinyEmitter - 轻量级事件发射器
 * 用于实现观察者模式，支持事件的监听和触发
 */
export default class TinyEmitter {
  constructor() {
    this.events = {};
  }

  /**
   * 监听事件
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   * @param {Object} ctx - 上下文对象
   * @returns {TinyEmitter} 返回自身，支持链式调用
   */
  on(event, callback, ctx) {
    (this.events[event] = this.events[event] || []).push({
      fn: callback,
      ctx: ctx
    });
    return this;
  }

  /**
   * 监听事件（只触发一次）
   * @param {string} event - 事件名称
   * @param {Function} callback - 回调函数
   * @param {Object} ctx - 上下文对象
   * @returns {TinyEmitter} 返回自身，支持链式调用
   */
  once(event, callback, ctx) {
    const self = this;
    function listener() {
      self.off(event, listener);
      callback.apply(ctx, arguments);
    }
    listener._ = callback;
    return this.on(event, listener, ctx);
  }

  /**
   * 触发事件
   * @param {string} event - 事件名称
   * @param {...*} args - 传递给回调函数的参数
   * @returns {TinyEmitter} 返回自身，支持链式调用
   */
  emit(event, ...args) {
    const eventList = this.events[event];
    
    if (eventList) {
      // 创建副本以避免在回调中修改原数组时出现问题
      const listeners = eventList.slice();
      
      for (let i = 0; i < listeners.length; i++) {
        const listener = listeners[i];
        listener.fn.apply(listener.ctx, args);
      }
    }
    
    return this;
  }

  /**
   * 移除事件监听器
   * @param {string} event - 事件名称
   * @param {Function} callback - 要移除的回调函数
   * @returns {TinyEmitter} 返回自身，支持链式调用
   */
  off(event, callback) {
    const eventList = this.events[event];
    
    if (eventList) {
      if (callback) {
        // 移除特定的回调函数
        for (let i = eventList.length - 1; i >= 0; i--) {
          if (eventList[i].fn === callback || eventList[i].fn._ === callback) {
            eventList.splice(i, 1);
          }
        }
        
        // 如果事件列表为空，删除该事件
        if (eventList.length === 0) {
          delete this.events[event];
        }
      } else {
        // 移除该事件的所有监听器
        delete this.events[event];
      }
    }
    
    return this;
  }

  /**
   * 移除所有事件监听器
   * @returns {TinyEmitter} 返回自身，支持链式调用
   */
  removeAllListeners() {
    this.events = {};
    return this;
  }

  /**
   * 获取指定事件的监听器数量
   * @param {string} event - 事件名称
   * @returns {number} 监听器数量
   */
  listenerCount(event) {
    const eventList = this.events[event];
    return eventList ? eventList.length : 0;
  }

  /**
   * 获取指定事件的所有监听器
   * @param {string} event - 事件名称
   * @returns {Array} 监听器数组
   */
  listeners(event) {
    const eventList = this.events[event];
    return eventList ? eventList.map(listener => listener.fn) : [];
  }

  /**
   * 检查是否有指定事件的监听器
   * @param {string} event - 事件名称
   * @returns {boolean} 是否有监听器
   */
  hasListeners(event) {
    return this.listenerCount(event) > 0;
  }

  /**
   * 获取所有事件名称
   * @returns {Array} 事件名称数组
   */
  eventNames() {
    return Object.keys(this.events);
  }
}