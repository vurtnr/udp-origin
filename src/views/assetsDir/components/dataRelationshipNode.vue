<template>
  <!-- 数据关系节点组件主容器 -->
  <div class="dataRelationshipNode">
    <!-- 业务对象节点 (类型：9) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 9">
      <div class="cus-node__title">
        <img v-if="currentNodeData.type == active" class="t-img mrg-2" src="../../../assets/images/u7882.png" />
        <img v-else class="t-img mrg-2" src="../../../assets/images/u5191.png" />
        <span>{{ currentNodeData.typeName }}</span>
      </div>
      <div class="cus-node__content" @click="goTo(currentNodeData.assetsId,'obj')">{{currentNodeData.label}}【{{ currentNodeData.value }}】</div>
    </div>
    
    <!-- 业务指标节点 (类型：18) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 18">
      <div class="cus-node__title">
        <img class="t-img mrg-2" src="../../../assets/images/u5841.png" />
        <span>{{ currentNodeData.typeName }}</span>
      </div>
      <div class="cus-node__content">
        <p>{{currentNodeData.label}}【{{ currentNodeData.value }}】</p>
        <!-- <p>合同签约金额/商机金额</p> -->
      </div>
    </div>
    
    <!-- 业务指标节点 (类型：19) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 19">
      <div class="cus-node__title">
        <img class="t-img mrg-2" src="../../../assets/images/u5841.png" />
        <span>{{ currentNodeData.typeName }}</span>
      </div>
      <div class="cus-node__content">
        <p>{{currentNodeData.label}}【{{ currentNodeData.value }}】</p>
        <!-- <p>合同签约金额/商机金额</p> -->
      </div>
    </div>
    
    <!-- 原子指标节点 (类型：20) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 20">
      <div class="cus-node__title">
        <img class="t-img mrg-2" src="../../../assets/images/u6317.png" />
        <span>{{ currentNodeData.typeName }}</span>
      </div>
      <div class="cus-node__content">
        <p>{{currentNodeData.label}}【{{ currentNodeData.value }}】</p>
        <!-- <p>Sum(合同签约金额)</p> -->
      </div>
    </div>
    
    <!-- 逻辑实体节点 (类型：10) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 10">
      <div class="cus-node__title">
        <img class="t-img mrg-2" v-if="currentNodeData.type == active" src="../../../assets/images/u5185.png" />
        <template v-else><svg-icon icon-class="logicalEntity" /></template>
        <span>{{ currentNodeData.typeName }}</span>
        <img
          v-if="currentNodeData.ifLinkTable"
          style="width: 16px;height: 16px;float: right;margin-top: 12px;"
          src="../../../assets/images/u4931.svg"
        />
      </div>
      <div class="cus-node__content" @click="goTo(currentNodeData.assetsId,'logic')">{{currentNodeData.label}}({{ currentNodeData.value }})</div>
    </div>
    
    <!-- 数据服务节点 (类型：11) -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 11">
      <div class="cus-node__title">
        <svg-icon icon-class="dataService" />
        <span>{{ currentNodeData.typeName }}</span>
        <span class="total-num">{{ currentNodeData.total }}</span>
      </div>
      <div class="cus-node__content">
        <p v-for="(item,index) in currentNodeData.labels" :key="index">{{ item.serviceName }}</p>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
// 导入 Vue 核心组件
import { defineComponent } from "vue";

export default defineComponent({
  name: "dataRelationshipNode", // 组件名称
  inject: ["getNode"], // 注入获取节点信息的方法
  props:{
    // 节点数据
    nodeData:{
      type: Object,
      default: null
    }
  },
  data() {
    return {
      // 当前节点数据
      currentNodeData:{
        id:"", // 节点ID
        labels: [{
          srviceId: '', // 服务ID
          serviceName: '' // 服务名称
        }],
        label: '', // 节点标签
        type: 0, // 节点类型
        typeName: '', // 节点类型名称
        value: 1, // 节点值
        x:0, // 节点x坐标
        y:0, // 节点y坐标
        total: 0, // 总数
        ifLinkTable: false, // 是否关联表
        assetsId: '' // 资产ID
      },
      active: 0 // 当前激活类型
    };
  },
  methods: {
    // 跳转到详情页
    goTo(id: string,type: string) {
      // 如果当前节点类型是激活状态，则不跳转
      if(this.currentNodeData.type == this.active) {
        return;
      }
      // 根据类型跳转到不同的详情页
      if(type == 'logic') {
        this.$router.push(`/assets-dir/details/logical-entity/${id}`)
      }
      if(type == 'obj') {
        this.$router.push(`/assets-dir/details/business-object/${id}`)
      }
    }
  },
  // 组件创建完成后执行
  created() {
    // 获取当前节点信息
    const node = (this as any).getNode(); /** 用于访问注入的getNode方法，获取当前节点信息 */
    //console.log(node);
    
    // 获取节点数据
    const nodeData = node.getData();
    //console.log(nodeData);
    
    // 设置当前节点数据
    this.currentNodeData = nodeData.nodeData;
    console.log(nodeData.active);
    
    // 设置激活类型
    this.active = nodeData.active;
  },
});
</script>
<style lang="scss">
// SVG图标样式
.svg-icon {
  font-size: 14px; // 图标大小
  margin-right: 4px; // 右边距
}

// 数据关系节点组件样式
.dataRelationshipNode {
    text-align: left; // 文本左对齐
    border-radius: 3px; // 圆角
    // 背景渐变
    background: linear-gradient(180deg, rgba(240, 244, 249, 1) 0%, rgba(240, 244, 249, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
    // 阴影效果
    box-shadow: 0px 6px 12px rgba(193, 209, 242, 0.2);
    
    // 鼠标悬停效果
    &:hover {
      background: linear-gradient(180deg, rgba(229, 237, 255, 1) 0%, rgba(229, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
    }
}

// 自定义节点样式
.cus-node {
  //padding: 0 16px;
  cursor: pointer; // 指针样式
  
  // 鼠标悬停效果
  &:hover {
    background-image: url(../../../assets/images/u7271.png); // 背景图片
    background-position: right bottom; // 背景位置
    background-repeat: no-repeat; // 不重复
    background-size: 35% 70%; // 背景大小
    box-shadow: 0px 12px 32px rgba(193, 209, 242, 0.4); // 阴影效果
  }
  
  // 节点标题样式
  &__title {
    height: 40px; // 高度
    line-height: 40px; // 行高
    padding: 0 16px; // 内边距
    font-size: 14px; // 字体大小
    font-weight: 500; // 字体粗细
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC'; // 字体
    color: #333; // 字体颜色
    
    // 总数样式
    .total-num {
      float: right; // 右浮动
      height: 24px; // 高度
      margin-top: 8px; // 上边距
      padding: 0 12px; // 内边距
      line-height: 24px; // 行高
      color: #1e62ff; // 字体颜色
      background: inherit; // 继承背景
      background-color: #e6f1ff; // 背景颜色
      border: none; // 无边框
      border-radius: 3px; // 圆角
    }
    
    // 标题图片样式
    .t-img {
      width: 14px; // 宽度
      height: 14px; // 高度
      margin-right: 5px; // 右边距
      
      // 图片下边距样式
      &.mrg-2 {
        margin-bottom:-2px;
      }
    }
  }
  
  // 节点激活状态样式
  &.node1 {
    .cus-node__title {
      color: #1e62ff; // 字体颜色
    }
  }
  
  // 节点非激活状态样式
  &.node2 {
    .cus-node__content:hover {
      color: #1e62ff; // 鼠标悬停字体颜色
    }
  }
  
  // 节点内容样式
  &__content {
    padding: 0 16px 20px 16px; // 内边距
    font-size: 14px; // 字体大小
    font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC'; // 字体
    color: #333; // 字体颜色
    font-weight: 200; // 字体粗细
  }
}
</style>
