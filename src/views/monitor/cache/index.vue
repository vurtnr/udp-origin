<template>
  <!-- Redis缓存监控页面容器 -->
  <div class="p-2">
    <!-- 使用 Element Plus 的 el-row 和 el-col 布局系统，实现响应式网格布局 -->
    <el-row>
      <!-- 基本信息卡片 - 占据整行 -->
      <el-col :span="24" class="card-box">
        <el-card>
          <!-- 卡片头部：显示监控图标和标题 -->
          <template #header>
            <!-- Monitor 图标：表示监控功能 -->
            <Monitor style="width: 1em; height: 1em; vertical-align: middle;" />
            <span style="vertical-align: middle;">基本信息</span>
          </template>

          <!-- Redis基本信息表格展示区域 -->
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <table style="width: 100%">
              <tbody>
                <!-- 第一行：Redis版本、运行模式、端口、客户端数 -->
                <tr>
                  <!-- Redis版本信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">Redis版本</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.redis_version }}</div>
                  </td>
                  <!-- 运行模式信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">运行模式</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.redis_mode === "standalone" ? "单机" : "集群" }}</div>
                  </td>
                  <!-- 端口信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">端口</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.tcp_port }}</div>
                  </td>
                  <!-- 客户端数信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">客户端数</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.connected_clients }}</div>
                  </td>
                </tr>
                
                <!-- 第二行：运行时间、使用内存、使用CPU、内存配置 -->
                <tr>
                  <!-- 运行时间信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">运行时间(天)</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.uptime_in_days }}</div>
                  </td>
                  <!-- 使用内存信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">使用内存</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.used_memory_human }}</div>
                  </td>
                  <!-- 使用CPU信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">使用CPU</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ parseFloat(cache.info.used_cpu_user_children).toFixed(2) }}</div>
                  </td>
                  <!-- 内存配置信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">内存配置</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.maxmemory_human }}</div>
                  </td>
                </tr>
                
                <!-- 第三行：AOF开启状态、RDB状态、Key数量、网络流量 -->
                <tr>
                  <!-- AOF是否开启信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">AOF是否开启</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.aof_enabled === "0" ? "否" : "是" }}</div>
                  </td>
                  <!-- RDB是否成功信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">RDB是否成功</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">{{ cache.info.rdb_last_bgsave_status }}</div>
                  </td>
                  <!-- Key数量信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">Key数量</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.dbSize">{{ cache.dbSize }}</div>
                  </td>
                  <!-- 网络入口/出口信息单元格 -->
                  <td class="el-table__cell is-leaf">
                    <div class="cell">网络入口/出口</div>
                  </td>
                  <td class="el-table__cell is-leaf">
                    <div class="cell" v-if="cache.info">
                      {{ cache.info.instantaneous_input_kbps }}kps/{{ cache.info.instantaneous_output_kbps }}kps
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </el-card>
      </el-col>

      <!-- 命令统计图表 - 占据左半列 -->
      <el-col :span="12" class="card-box">
        <el-card>
          <!-- 卡片头部：显示饼图图标和标题 -->
          <template #header>
            <PieChart style="width: 1em; height: 1em; vertical-align: middle;" />
            <span style="vertical-align: middle;">命令统计</span>
          </template>
          <!-- ECharts命令统计饼图容器 -->
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <div ref="commandstats" style="height: 420px" />
          </div>
        </el-card>
      </el-col>

      <!-- 内存信息图表 - 占据右半列 -->
      <el-col :span="12" class="card-box">
        <el-card>
          <!-- 卡片头部：显示仪表盘图标和标题 -->
          <template #header>
            <Odometer style="width: 1em; height: 1em; vertical-align: middle;" /> <span style="vertical-align: middle;">内存信息</span>
          </template>
          <!-- ECharts内存使用仪表盘容器 -->
          <div class="el-table el-table--enable-row-hover el-table--medium">
            <div ref="usedmemory" style="height: 420px" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="Cache" lang="ts">
/**
 * Redis缓存监控页面脚本部分
 * 使用 Vue 3 Composition API 和 TypeScript
 * 主要功能：监控Redis缓存系统的运行状态、性能指标和统计信息
 */

// 导入依赖模块
import { getCache } from '@/api/monitor/cache'; // 获取缓存监控数据的API接口
import * as echarts from 'echarts'; // ECharts图表库，用于数据可视化
import { ComponentInternalInstance } from "vue"; // Vue组件内部实例类型

// 响应式数据定义
const cache = ref<any>({}); // any - 缓存监控数据对象，存储Redis的基本信息、统计信息等
const commandstats = ref(); // any - ECharts命令统计图表容器引用
const usedmemory = ref(); // any - ECharts内存使用图表容器引用
const { proxy } = getCurrentInstance() as ComponentInternalInstance; // 获取当前组件实例，用于访问全局方法

/**
 * 获取缓存监控数据并初始化图表
 * 该方法执行以下操作：
 * 1. 显示加载提示框
 * 2. 调用API获取Redis监控数据
 * 3. 关闭加载提示框
 * 4. 初始化命令统计饼图
 * 5. 初始化内存使用仪表盘图
 */
const getList = async () => {
    // 显示加载提示框，提示用户正在加载数据
    proxy?.$modal.loading("正在加载缓存监控数据，请稍候！");
    
    // 异步获取缓存监控数据
    const res = await getCache();
    
    // 关闭加载提示框
    proxy?.$modal.closeLoading();
    
    // 将获取的数据赋值给响应式变量
    cache.value = res.data;
    
    // 初始化命令统计饼图
    const commandstatsIntance = echarts.init(commandstats.value, "macarons");
    commandstatsIntance.setOption({
        tooltip: {
            trigger: "item",
            formatter: "{a} <br/>{b} : {c} ({d}%)"
        },
        series: [
            {
                name: "命令", // 图表系列名称
                type: "pie", // 图表类型：饼图
                roseType: "radius", // 玫瑰图类型
                radius: [15, 95], // 饼图半径范围
                center: ["50%", "38%"], // 饼图中心位置
                data: res.data.commandStats, // 命令统计数据
                animationEasing: "cubicInOut", // 动画缓动函数
                animationDuration: 1000 // 动画持续时间
            }
        ]
    });

    // 初始化内存使用仪表盘图
    const usedmemoryInstance = echarts.init(usedmemory.value, "macarons");
    usedmemoryInstance.setOption({
        tooltip: {
            formatter: "{b} <br/>{a} : " + cache.value.info.used_memory_human
        },
        series: [
            {
                name: "峰值", // 图表系列名称
                type: "gauge", // 图表类型：仪表盘
                min: 0, // 最小值
                max: 1000, // 最大值
                detail: {
                    formatter: cache.value.info.used_memory_human // 详情格式化显示当前内存使用量
                },
                data: [
                    {
                        value: parseFloat(cache.value.info.used_memory_human), // 当前内存使用值
                        name: "内存消耗" // 数据项名称
                    }
                ]
            }
        ]
    })
}

/**
 * 组件挂载后执行的生命周期钩子
 * 在组件挂载到DOM后自动调用getList方法获取监控数据
 */
onMounted(() => {
    getList();
})
</script>

<style scoped>
/* 样式部分 - 使用scoped作用域样式 */

/* 
  Redis缓存监控页面样式容器
  p-2：使用Tailwind CSS的padding类，为容器添加适当的内边距
  card-box：自定义卡片容器样式类，提供统一的卡片外观和间距
  
  样式特点：
  - 使用响应式布局适配不同屏幕尺寸
  - Element Plus组件样式集成
  - ECharts图表容器样式支持
  - 使用scoped确保样式仅作用于当前组件
*/
</style>