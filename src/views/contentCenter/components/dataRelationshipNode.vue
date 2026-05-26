<template>
  <!-- 数据关系节点组件 -->
  <div class="dataRelationshipNode">
    <!-- 业务对象节点（类型9） -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 9">
      <div class="cus-node__title">
        <!-- 根据是否激活显示不同图标 -->
        <img v-if="currentNodeData.type == active" class="t-img mrg-2" src="../../../assets/images/u7882.png" />
        <img v-else class="t-img mrg-2" src="../../../assets/images/u5191.png" />
        <!-- 节点类型名称 -->
        <span>{{ currentNodeData.typeName }}</span>
      </div>
      <!-- 节点内容，点击跳转到详情页面 -->
      <div class="cus-node__content" @click="goTo(currentNodeData.assetsId,'obj')">{{currentNodeData.label}}【{{ currentNodeData.value }}】</div>
    </div>
    
    <!-- 业务指标节点（类型18） -->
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
    
    <!-- 业务指标节点（类型19） -->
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
    
    <!-- 原子指标节点（类型20） -->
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
    
    <!-- 逻辑实体节点（类型10） -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 10">
      <div class="cus-node__title">
        <img class="t-img mrg-2" v-if="currentNodeData.type == active" src="../../../assets/images/u5185.png" />
        <template v-else><svg-icon icon-class="logicalEntity" /></template>
        <span>{{ currentNodeData.typeName }}</span>
        <!-- 关联表图标 -->
        <img
          v-if="currentNodeData.ifLinkTable"
          style="width: 16px;height: 16px;float: right;margin-top: 12px;"
          src="../../../assets/images/u4931.svg"
        />
      </div>
      <!-- 节点内容，点击跳转到逻辑实体详情页面 -->
      <div class="cus-node__content" @click="goTo(currentNodeData.assetsId,'logic')">{{currentNodeData.label}}({{ currentNodeData.value }})</div>
    </div>
    
    <!-- 数据服务节点（类型11） -->
    <div class="cus-node" :class="currentNodeData.type == active ? 'node1':'node2'" v-if="currentNodeData.type == 11">
      <div class="cus-node__title">
        <svg-icon icon-class="dataService" />
        <span>{{ currentNodeData.typeName }}</span>
        <!-- 服务总数 -->
        <span class="total-num">{{ currentNodeData.total }}</span>
      </div>
      <div class="cus-node__content">
        <!-- 服务列表 -->
        <p v-for="(item,index) in currentNodeData.labels" :key="index">{{ item.serviceName }}</p>
      </div>
    </div>
  </div>
</template>
<script lang="ts">
// 导入Vue组件定义
import { defineComponent } from "vue";

// 定义数据关系节点组件
export default defineComponent({
  // 组件名称
  name: "dataRelationshipNode",
  // 注入节点获取方法
  inject: ["getNode"],
  // 组件属性
  props:{
    // 节点数据对象
    nodeData:{
      type: Object,
      default: null
    }
  },
  // 组件数据
  data() {
    return {
      // 当前节点数据
      currentNodeData:{
        id:"",
        labels: [{
          srviceId: '',
          serviceName: ''
        }],
        label: '',
        type: 0,
        typeName: '',
        value: 1,
        x:0,
        y:0,
        total: 0,
        ifLinkTable: false,
        assetsId: ''
      },
      // 激活的节点类型
      active: 0
    };
  },
  // 组件方法
  methods: {
    // 跳转到详情页面
    goTo(id: string,type: string) {
      // 如果当前节点已经激活，则不跳转
      if(this.currentNodeData.type == this.active) {
        return;
      }
      // 跳转到逻辑实体详情页
      if(type == 'logic') {
        this.$router.push(`/assets-dir/details/logical-entity/${id}`)
      }
      // 跳转到业务对象详情页
      if(type == 'obj') {
        this.$router.push(`/assets-dir/details/business-object/${id}`)
      }
    }
  },
  // 组件创建生命周期钩子
  created() {
    // 获取注入的节点对象
    const node = (this as any).getNode(); /**  any - 用于访问注入的getNode方法，获取当前节点信息 */
    //console.log(node);
    // 获取节点数据
    const nodeData = node.getData();
    //console.log(nodeData);
    // 设置当前节点数据
    this.currentNodeData = nodeData.nodeData;
    console.log(nodeData.active);
    // 设置激活状态
    this.active = nodeData.active;
  },
});
</script>
<style lang="scss">
// SVG图标样式
.svg-icon {
  font-size: 14px;
  margin-right: 4px;
}

// 数据关系节点容器样式
.dataRelationshipNode {
    text-align: left;
    border-radius: 3px;
    background: linear-gradient(180deg, rgba(240, 244, 249, 1) 0%, rgba(240, 244, 249, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
    box-shadow: 0px 6px 12px rgba(193, 209, 242, 0.2);
    &:hover {
      background: linear-gradient(180deg, rgba(229, 237, 255, 1) 0%, rgba(229, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
    }
}

// 自定义节点样式
.cus-node {
  //padding: 0 16px;
  cursor: pointer;
  &:hover {
    background-image: url(../../../assets/images/u7271.png);
    background-position: right bottom;
    background-repeat: no-repeat;
    background-size: 35% 70%;
    box-shadow: 0px 12px 32px rgba(193, 209, 242, 0.4);
  }
  
  // 节点标题样式
  &__title {
    height: 40px;
    line-height: 40px;
    padding: 0 16px;
    font-size: 14px;
    font-weight: 500;
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    color: #333;
    
    // 总数标记样式
    .total-num {
      float: right;
      height: 24px;
      margin-top: 8px;
      padding: 0 12px;
      line-height: 24px;
      color: #1e62ff;
      background: inherit;
      background-color: #e6f1ff;
      border: none;
      border-radius: 3px;
    }
    
    // 图标样式
    .t-img {
      width: 14px;
      height: 14px;
      margin-right: 5px;
      &.mrg-2 {
        margin-bottom:-2px;
      }
    }
  }
  
  // 激活状态节点样式
  &.node1 {
    .cus-node__title {
      color: #1e62ff;
    }
  }
  
  // 非激活状态节点样式
  &.node2 {
    .cus-node__content:hover {
      color: #1e62ff;
    }
  }
  
  // 节点内容样式
  &__content {
    padding: 0 16px 20px 16px;
    font-size: 14px;
    font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
    color: #333;
    font-weight: 200;
  }
}
</style>
