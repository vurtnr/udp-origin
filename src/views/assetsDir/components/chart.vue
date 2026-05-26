<template>
  <!-- 图表组件主容器 -->
  <div class="content-box">
    <!-- 工具栏：包含放大、缩小功能和缩放比例显示 -->
    <div class="tool-bar">
      <a @click="zoomInFn"><img src="../../../assets/icons/svg/blow-up.svg" /></a>
      <span>{{ persent }}</span>
      <a @click="zoomOutFn"><img src="../../../assets/icons/svg/scale-down.svg" /></a>
    </div>
    <!-- 主图表容器 -->
    <div id="container"></div>
    <!-- 小地图容器 -->
    <div id="minimapContainer"></div>
    <!-- Vue 传送容器，用于渲染自定义节点组件 -->
    <TeleportContainer />
  </div>
</template>

<script lang="ts">
// 导入 Vue 核心组件
import { defineComponent } from "vue";
// 导入 AntV X6 图形库核心组件
import { Graph } from "@antv/x6";
// 导入 X6 小地图插件
import { MiniMap } from '@antv/x6-plugin-minimap';
// 导入 X6 Vue 节点注册和传送容器
import { register, getTeleport } from "@antv/x6-vue-shape";
// 导入自定义数据关系节点组件
import dataRelationshipNode from "./dataRelationshipNode.vue";

// 注册自定义 Vue 节点
register({
	shape: "custom-vue-node", // 节点形状名称
	width: 260, // 节点默认宽度
	height: 80, // 节点默认高度
	component: dataRelationshipNode, // 使用的数据关系节点组件
});

// 获取传送容器，用于渲染 Vue 组件到 X6 图形中
const TeleportContainer = getTeleport();

// 定义 Vue 组件
export default defineComponent({
  name: "App", // 组件名称
  components: {
    TeleportContainer, // 注册传送容器组件
  },
  props: {
    // 节点数据，包含节点和边的信息
    nodeData: {
      type: Object,
      default: function() {
        return {}
      },
    },
    // 当前激活类型
    activeType: {
      type: Number
    }
  },
	data(){
		return{
      graph: null as any, /** Graph实例，用于绘制关系图 */
      scale: 1, // 缩放比例
		}
	},
  computed: {
    // 计算缩放百分比
    persent() {
      return Math.trunc(this.scale * 100)  + '%'
    }
  },
  // 组件挂载完成后执行
  mounted() {
		// 获取图表容器和小地图容器
		const container = document.getElementById("container") as HTMLElement;
    const minimapContainer = document.getElementById("minimapContainer") as HTMLElement;
    
		// 创建 Graph 实例
		this.graph = new Graph({
			container, // 图表容器
      grid: true, // 显示网格
			// width: container.scrollWidth || 1500,
			// height: (container.scrollHeight || 500) - 20,
			panning: {
			  enabled: true, // 启用平移功能
			},
			mousewheel: {
        enabled: false, // 禁用鼠标滚轮缩放
			},
			interacting: {
        nodeMovable: false, // 节点不可移动
        magnetConnectable: false, // 节点不可连线
        edgeMovable: false, // 边不可移动
        arrowheadMovable: false // 箭头不可移动
      },
			// 配置连线规则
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
				// },
				// router: {
				// 	name: 'normal',
				// 	args: {
				// 	  startDirections: ['top','bottom'],
				// 	  endDirections: ['top','bottom'],
				// 	},
				// },
			// })
			// },
			// }
		});
    
    // 使用小地图插件
    this.graph.use(
      new MiniMap({
        container: minimapContainer, // 小地图容器
        width: 200, // 小地图宽度
        height: 160, // 小地图高度
        padding: 10, // 小地图内边距
      }),
    )
    		
    // 添加节点
    let _this = this;
		this.nodeData?.relationViewData.forEach((item:any,index:number)=>{ // item: 节点数据对象
			this.graph.addNode({
			shape: 'custom-vue-node', // 使用自定义节点形状
			component: {
				template: '<dataRelationship-node :active="active" :nodeData="nodeData"></dataRelationship-node>',
				data(){
					return{
						nodeData : item
					}
				},
				components: { dataRelationshipNode }
			},
			x: index !== 0 ? item.x + 200 * index : item.x, // 节点x坐标
			y: item.y, // 节点y坐标
			id: item.id, // 节点id
			width:260, // 节点宽度
			height:80, // 节点高度，设置默认宽高，避免连线链接桩固定左上角
			attrs: {
			// 这里给生成的节点的body加上透明的边框,一定要给边框宽度加上>0的值,否则节点将不能连线
			body: {
				stroke: 'transparent', // 透明边框
				strokeWidth: 1, // 边框的粗细
				magnet: true, // 节点是否可以连线
			}
			},
			data: {
				disableMove: false, // true为可拖拽，false不可拖拽
				nodeData: item, // 节点数据
        active: _this.activeType // 当前激活类型
			},
		})
	})
		
		// 添加边
		this.nodeData?.relationViewLineData.forEach((item:any)=>{ // item: 边数据对象
			this.graph.addEdge({
				shape:'edge', // 边形状
				source: item.source, // 边的源节点
				target: item.target, // 边的目标节点
        router: {
          name: 'oneSide', // 使用单边路由
          args: {
            side: 'left', // 路由在左侧
            padding: {
              left: -300, // 左侧内边距
            },
          },
        },
        attrs: {
          line: {
            stroke: '#D5DFE9', // 线条颜色
            strokeWidth: 1, // 线条宽度
            sourceMarker: {
              name: 'circle', // 源节点标记形状
            },
            targetMarker: {
              name: 'block', // 目标节点标记形状
            },
          },
        },
			})
		});
    
    // 设置图表初始位置
    //this.graph.positionContent('top');
    this.graph.translate(50,-450);
	},
  methods: {
    // 放大图表
    zoomInFn () {
      this.scale += 0.1;
      this.graph.zoom(0.1)
    },
    // 缩小图表
    zoomOutFn () {
      this.scale -= 0.1;
      if(this.scale < 0.2) return; // 最小缩放比例限制
      this.graph.zoom(-0.1)
    }
  },
});
</script>
<style lang="scss">
// 小地图样式覆盖
.x6-widget-minimap .x6-graph {
  width: 100% !important; // 小地图宽度100%
  height: 100% !important; // 小地图高度100%
  cursor: unset; // 移除默认光标样式
}
</style>
<style scoped lang="scss">
// 内容容器样式
.content-box {
	position: relative; // 相对定位，用于子元素绝对定位
	height: 100%; // 高度100%
	#container {
		width: 100%; // 图表容器宽度100%
		height: 800px; // 图表容器高度
    background-color: #fff; // 白色背景
	}
  #minimapContainer {
    position: absolute; // 绝对定位
    top: 0; // 顶部对齐
		width: 200px; // 小地图宽度
		height: 160px; // 小地图高度
    background-color: #fff; // 白色背景
	}
}

// 工具栏样式
.tool-bar {
  position: absolute; // 绝对定位
  right: 0; // 右侧对齐
  top: 10px; // 距离顶部10px
  display: grid; // 使用网格布局
  z-index: 99; // 层级99，确保在最上层
  text-align: center; // 文本居中
  span {
    height: 40px; // 高度40px
    line-height: 40px; // 行高40px，垂直居中
    font-size: 12px; // 字体大小12px
    color: #333; // 字体颜色
    background-color: #fff; // 白色背景
  }
  a {
    width: 40px; // 宽度40px
    height: 40px; // 高度40px
    line-height: 40px; // 行高40px，垂直居中
    background-color: #fff; // 白色背景
    border: none; // 无边框
    border-radius: 5px; // 圆角5px
    img {
      width: 16px; // 图标宽度16px
      height: 16px; // 图标高度16px
    }
  }
}
</style>
