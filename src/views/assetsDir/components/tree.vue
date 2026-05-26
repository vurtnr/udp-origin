<template>
  <div style="height: 98vh;">
    <vue3-tree-org :data="data" center :horizontal="horizontal" :disabled="false" :scalable="false" :define-menus="[]" node-draggable="false">
      <!-- 自定义节点内容 -->
      <template v-slot="{node}">
        <div class="cus-node" v-if="node.$$data.type == '1'">
          <div>
            <svg-icon icon-class="business-obj" />
            <span>{{ node.$$data.typeName }}</span>
          </div>
          <div>{{node.label}}【{{ node.$$data.value }}】</div>
        </div>
        <div class="cus-node" v-if="node.$$data.type == '2'">
          <div>
            <svg-icon icon-class="logical-entity" />
            <span>{{ node.$$data.typeName }}</span>
          </div>
          <div>{{node.label}}({{ node.$$data.value }})</div>
        </div>
        <div class="cus-node" v-if="node.$$data.type == '3'">
          <div>
            <svg-icon icon-class="data-service" />
            <span>{{ node.$$data.typeName }}</span>
            <span>{{ node.$$data.labelList.length }}</span>
          </div>
          <div>
            <p v-for="item in node.$$data.labelList" :key="item.id">{{ item.label }}</p>
          </div>
        </div>
      </template>
    </vue3-tree-org>
  </div>
</template>
<script setup>
import { ref,reactive } from 'vue'

const data = reactive({
    "id":1,
    "type":"1",
    "typeName":"业务对象",
    "label":"客户基本信息",
    "value":"10095",
    "children":[
        {
            "id":2,
            "pid":1,
            "type":"2",
            "typeName":"逻辑实体",
            "label":"成本滚动预测模型",
            "value":"cost_pre"
        },
        {
            "id":3,
            "pid":1,
            "type":"2",
            "typeName":"逻辑实体",
            "label":"成本滚动物理表",
            "value":"cost_roll",
            "children":[
                {
                    "id":11,
                    "pid":3,
                    "type":"3",
                    "typeName":"数据服务",
                    "labelList":[{
                        "id":"1",
                        "label":"成本预测数据API服务"
                    },{
                        "id":"2",
                        "label":"成本预测文件服务"
                    },{
                        "id":"3",
                        "label":"成本预测数据服务"
                    }]
                }
            ]
        },
        {
            "id":4,
            "pid":1,
            "type":"2",
            "typeName":"逻辑实体",
            "label":"光伏组件成本维护物理表",
            "value":"pv module",
            "children":[
                {
                    "id":11,
                    "pid":4,
                    "type":"3",
                    "typeName":"数据服务",
                    "labelList":[{
                        "id":"1",
                        "label":"成本预测数据API服务"
                    },{
                        "id":"2",
                        "label":"成本预测文件服务"
                    },{
                        "id":"3",
                        "label":"成本预测数据服务"
                    }]
                }
            ]
        }
    ]
})
const horizontal = ref(true)
</script>
<style lang="scss" scoped>
.tree-org-node__text {
    text-align: left;
    font-size: 14px;
}
.cus-node {
  //
}
</style>
<style lang="scss">
.svg-icon {
  font-size: 14px;
  margin-right: 4px;
}
.tree-org-node {
    &__content .tree-org-node__inner {
        width: 200px;
        max-width: 260px;
        text-align: left;
        border-radius: 3px;
        background: linear-gradient(180deg, rgba(229, 237, 255, 1) 0%, rgba(229, 237, 255, 1) 0%, rgba(255, 255, 255, 1) 52%, rgba(255, 255, 255, 1) 100%, rgba(255, 255, 255, 1) 100%);
        box-shadow: 0px 6px 12px rgba(193, 209, 242, 0.23921568627451);
    }
}
</style>
