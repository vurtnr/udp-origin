// URL映射配置对象
// 用于将本地开发环境的URL映射到实际部署环境的URL
const map = {
  '//localhost:1024': '//172.16.8.63/flow',  // 工作流子应用的URL映射
  '//localhost:2048': import.meta.env.VITE_APP_BDS_ADMIN  // 大数据服务管理子应用的URL映射，从环境变量获取
};
/**
 * 微前端子应用URL映射函数
 * @param {string} host - 子应用的主机地址（如：//localhost:1024）
 * @returns {string} - 映射后的实际部署地址
 */
export default function hostMap(host) {
  // 注释掉的生产环境判断逻辑
  // if (process.env.NODE_ENV === 'production') return map[host];
  // 返回映射后的URL
  return map[host];
}
