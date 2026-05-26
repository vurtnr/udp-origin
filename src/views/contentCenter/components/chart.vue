<template>
  <!-- 关系图组件容器 -->
  <div class="content-box">
    <!-- 工具栏，包含放大、缩小和百分比显示 -->
    <div class="tool-bar">
      <a @click="zoomInFn"><img src="../../../assets/icons/svg/blow-up.svg" /></a> <!-- 放大按钮 -->
      <span>{{ persent }}</span>  <!-- 缩放百分比显示 -->
      <a @click="zoomOutFn"><img src="../../../assets/icons/svg/scale-down.svg" /></a> <!-- 缩小按钮 -->
    </div>
    <!-- 主图表容器 -->
    <div id="container"></div>
    <!-- 小地图容器 -->
    <div id="minimapContainer"></div>
    <!-- Vue组件渲染容器 -->
    <TeleportContainer />
  </div>
</template>

<script lang="ts">
// 导入Vue组件定义API
import { defineComponent } from "vue";
// 导入AntV X6图表库
import { Graph } from "@antv/x6";
// 导入小地图插件
import { MiniMap } from '@antv/x6-plugin-minimap';
// 导入Vue节点渲染相关工具
import { register, getTeleport } from "@antv/x6-vue-shape";
// 导入自定义节点组件
import dataRelationshipNode from "./dataRelationshipNode.vue";

// 注册自定义Vue节点
register({
	shape: "custom-vue-node", // 节点名称
	width: 260, // 默认宽度
	height: 80, // 默认高度
	component: dataRelationshipNode, // 使用的Vue组件
});

// 获取Vue组件渲染容器
const TeleportContainer = getTeleport();

export default defineComponent({
  name: "App",
  components: {
    TeleportContainer, // 注册传送容器组件
  },
  props: {
    nodeData: {
      type: Object,
      default: function() {
        return {}; // 节点数据对象，包含节点和边的关系数据
      },
    },
    activeType: {
      type: Number, // 活动类型
      default: 0
    }
  },
	data(){
		return{
      graph: null as any, // Graph实例，用于绘制关系图
      scale: 1 // 缩放比例
		}
	},
  computed: {
    // 计算当前缩放百分比
    persent() {
      return Math.trunc(this.scale * 100) + '%';
    }
  },
  // 组件挂载后初始化图表
  mounted() {
		// 获取图表容器和小地图容器
		const container = document.getElementById("container") as HTMLElement;
    const minimapContainer = document.getElementById("minimapContainer") as HTMLElement;
		
		// 初始化Graph实例
		this.graph = new Graph({
			container, // 图表容器
      grid: true, // 显示网格
			// width: container.scrollWidth || 1500,
			// height: (container.scrollHeight || 500) - 20,
			panning: {
			  enabled: true, // 启用平移
			},
			mousewheel: {
        enabled: false, // 禁用鼠标滚轮缩放
			},
			interacting: {
        nodeMovable: false, // 节点不可移动
        magnetConnectable: false, // 不可连接
        edgeMovable: false, // 边不可移动
        arrowheadMovable: false // 箭头不可移动
      },
			// 配置连线规则（已注释）
			// connecting:{
      //   snap: false,
      //   allowBlank:false,
      //   // allowMulti:false,
      //   // allowLoop:false,
			// router: {
			// 	name: 'normal',
			// 	args: {
			// 	  startDirections: ['top','bottom'],
      //     endDirections: ['top','bottom'],
			// 	},
			// },
			// createEdge() {
			// 	return new Shape.Edge({
			// 	allowBlank:false,
			// 	// allowLoop:false,
			// 	attrs:{
				// 		line: {
				// 			stroke: '#5b73ff',
      //       strokeWidth: '2px',
      //       strokeDasharray: 5,
      //       cursor: 'pointer',
				// 		},
			// 	},
			// 	router: {
				// 		name: 'normal',
				// 		args: {
				// 		  startDirections: ['top','bottom'],
				// 		  endDirections: ['top','bottom'],
				// 		},
			// 	},
			// 	})
			// },
			// }
		});
    
    // 使用小地图插件
    this.graph.use(
      new MiniMap({
        container: minimapContainer, // 小地图容器
        width: 200, // 小地图宽度
        height: 160, // 小地图高度
        padding: 10, // 内边距
      }),
    );
	   
    // 添加节点
    let _this = this;
		this.nodeData?.relationViewData.forEach((item: any, index: number) => {
			this.graph.addNode({
				shape: 'custom-vue-node', // 使用自定义Vue节点
				component: {
					template: '<dataRelationship-node :active="active" :nodeData="nodeData"></dataRelationship-node>',
					data() {
						return {
							nodeData: item
						}
					},
					components: { dataRelationshipNode }
				},
				x: index !== 0 ? item.x + 200 * index : item.x, // 节点x坐标
				y: item.y, // 节点y坐标
				id: item.id, // 节点ID
				width: 260, // 节点宽度
				height: 80, // 节点高度，避免连线链接桩固定左上角
				attrs: {
					// 给节点添加透明边框，确保可以连线
					body: {
						stroke: 'transparent',
						strokeWidth: 1, // 边框宽度
						magnet: true, // 允许连线
					}
				},
				data: {
					disableMove: false, // 是否禁用移动
					nodeData: item, // 节点数据
        active: _this.activeType // 当前活动类型
				},
			});
		});
		
		// 添加边
		this.nodeData?.relationViewLineData.forEach((item: any) => {
			this.graph.addEdge({
				shape: 'edge', // 边类型
				source: item.source, // 源节点ID
				target: item.target, // 目标节点ID
        router: {
          name: 'oneSide', // 路由类型
          args: {
            side: 'left', // 路由方向
            padding: {
              left: -300, // 左侧边距
            },
          },
        },
        attrs: {
          line: {
            stroke: '#D5DFE9', // 线条颜色
            strokeWidth: 1, // 线条宽度
            sourceMarker: {
              name: 'circle', // 源节点标记
            },
            targetMarker: {
              name: 'block', // 目标节点标记
            },
          },
        },
			});
		});
    
    // 调整图表位置
    // this.graph.positionContent('top');
    this.graph.translate(50, -450);
	},
  methods: {
    // 放大图表
    zoomInFn() {
      this.scale += 0.1;
      this.graph.zoom(0.1);
    },
    // 缩小图表
    zoomOutFn() {
      this.scale -= 0.1;
      if (this.scale < 0.2) return; // 最小缩放比例为20%
      this.graph.zoom(-0.1);
    }
  },
});
</script>
<style lang="scss">
// 小地图样式
.x6-widget-minimap .x6-graph {
  width: 100% !important;
  height: 100% !important;
  cursor: unset;
}
</style>
<style scoped lang="scss">
// 关系图组件容器样式
.content-box {
	position: relative;
	height: 100%;
	
	// 主图表容器样式
	#container {
		width: 100%;
		height: 800px;
    background-color: #fff;
	}
	
  // 小地图容器样式
  #minimapContainer {
    position: absolute;
    top: 0;
		width: 200px;
		height: 160px;
    background-color: #fff;
	}
}

// 工具栏样式
.tool-bar {
  position: absolute;
  right: 0;
  top: 10px;
  display: grid;
  z-index: 99; // 确保在最上层
  text-align: center;
  
  // 百分比显示样式
  span {
    height: 40px;
    line-height: 40px;
    font-size: 12px;
    color: #333;
    background-color: #fff;
  }
  
  // 按钮样式
  a {
    width: 40px;
    height: 40px;
    line-height: 40px;
    background-color: #fff;
    border: none;
    border-radius: 5px;
    
    // 图标样式
    img {
      width: 16px;
      height: 16px;
    }
  }
}
</style>
