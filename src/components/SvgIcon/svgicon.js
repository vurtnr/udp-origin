/*
 * @Author: louhongye hongye.lou@qq.com
 * @Date: 2025-01-18 19:39:58
 * @LastEditors: louhongye hongye.lou@qq.com
 * @LastEditTime: 2025-01-18 19:40:10
 * @FilePath: \udp-platform-web\src\components\SvgIcon\svgicon.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
// 导入Element Plus的所有图标组件
import * as components from '@element-plus/icons-vue'

// 导出一个Vue插件对象
export default {
    // 插件的install方法，用于注册所有图标组件
    install: (app) => {
        // 遍历所有导入的图标组件
        for (const key in components) {
            // 获取当前图标组件的配置
            const componentConfig = components[key];
            // 注册图标组件到Vue应用中
            app.component(componentConfig.name, componentConfig);
        }
    },
};
