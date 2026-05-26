// LaTeX数学公式渲染库配置文件
// 导入hfmath库及其配置对象
import { hfmath, CONFIG as hfmathConfig } from 'hfmath'

// 配置上下标缩放比例为0.5
hfmathConfig.SUB_SUP_SCALE = 0.5

// 导出配置后的hfmath库供其他组件使用
export { hfmath }