const __ = {
  poolDic: Symbol('poolDic'),
};

/**
 * 简易的对象池实现
 * 用于对象的存储和重复使用
 * 可以有效减少对象创建开销和避免频繁的垃圾回收
 * 提高游戏性能
 */
export default class Pool {
  constructor() {
    this[__.poolDic] = {};
  }

  /**
   * 根据对象标识符获取对应的对象池
   * @param {string} name - 对象标识符
   * @returns {Array} 对象池数组
   */
  getPoolBySign(name) {
    return this[__.poolDic][name] || (this[__.poolDic][name] = []);
  }

  /**
   * 根据传入的对象标识符，查询对象池
   * 对象池为空创建新的类，否则从对象池中取
   * @param {string} name - 对象标识符
   * @param {Function} className - 对象类构造函数
   * @returns {Object} 对象实例
   */
  getItemByClass(name, className) {
    const pool = this.getPoolBySign(name);
    const result = pool.length ? pool.shift() : new className();
    return result;
  }

  /**
   * 将对象回收到对象池
   * 方便后续继续使用
   * @param {string} name - 对象标识符
   * @param {Object} instance - 要回收的对象实例
   */
  recover(name, instance) {
    // 重置对象状态（如果对象有reset方法）
    if (typeof instance.reset === 'function') {
      instance.reset();
    }
    
    this.getPoolBySign(name).push(instance);
  }

  /**
   * 获取指定对象池的大小
   * @param {string} name - 对象标识符
   * @returns {number} 对象池大小
   */
  getPoolSize(name) {
    const pool = this[__.poolDic][name];
    return pool ? pool.length : 0;
  }

  /**
   * 清空指定对象池
   * @param {string} name - 对象标识符
   */
  clearPool(name) {
    const pool = this[__.poolDic][name];
    if (pool) {
      // 销毁池中的所有对象（如果对象有destroy方法）
      pool.forEach(instance => {
        if (typeof instance.destroy === 'function') {
          instance.destroy();
        }
      });
      
      pool.length = 0;
    }
  }

  /**
   * 清空所有对象池
   */
  clearAllPools() {
    Object.keys(this[__.poolDic]).forEach(name => {
      this.clearPool(name);
    });
  }

  /**
   * 获取所有对象池的统计信息
   * @returns {Object} 统计信息对象
   */
  getPoolStats() {
    const stats = {};
    Object.keys(this[__.poolDic]).forEach(name => {
      stats[name] = this.getPoolSize(name);
    });
    return stats;
  }

  /**
   * 预填充对象池
   * @param {string} name - 对象标识符
   * @param {Function} className - 对象类构造函数
   * @param {number} count - 预填充数量
   */
  preload(name, className, count) {
    const pool = this.getPoolBySign(name);
    
    for (let i = 0; i < count; i++) {
      const instance = new className();
      
      // 如果对象有reset方法，调用它来初始化状态
      if (typeof instance.reset === 'function') {
        instance.reset();
      }
      
      pool.push(instance);
    }
  }

  /**
   * 检查对象池是否为空
   * @param {string} name - 对象标识符
   * @returns {boolean} 是否为空
   */
  isEmpty(name) {
    return this.getPoolSize(name) === 0;
  }

  /**
   * 获取对象池中的所有对象（不移除）
   * @param {string} name - 对象标识符
   * @returns {Array} 对象数组的副本
   */
  peekPool(name) {
    const pool = this[__.poolDic][name];
    return pool ? [...pool] : [];
  }
}