<template>
  <!-- 懒加载树组件容器 -->
  <el-scrollbar v-loading="treeLoading" element-loading-text="数据正在渲染中...">
    <!-- 懒加载树组件 -->
    <el-tree
      lazy
      ref="treeRef"
      :props="defaultProps"
      :data="treeData"
      :load="loadNode"
      :show-checkbox="false"
      :default-expand-all="false"
      :highlight-current="true"
      :expand-on-click-node="false"
      @node-click="handleNodeClick"
    >
      <!-- 节点自定义模板 -->
      <template #default="{ node, data }">
        <!-- 文件夹节点 -->
        <span v-if="!data.leaf" class="node-folder">
          <el-icon v-if="node.expanded" style="margin: 0 6px 0 0px;" size="16"><FolderOpened /></el-icon>
          <el-icon v-else style="margin: 0 6px 0 0px;" size="16"><Folder /></el-icon>
          <small :title="node.label">{{ node.label }}</small>
        </span>

        <!-- 文件节点 -->
        <span v-else class="node-file">
          <el-icon style="margin: 0 6px 0 0px;" size="16"><Document /></el-icon>
          <small :title="node.label">{{ node.label }}</small>
        </span>
      </template>
    </el-tree>
  </el-scrollbar>
</template>

<script setup>
// 导入Vue相关函数
import {onMounted, onUnmounted, ref, getCurrentInstance, defineExpose } from 'vue'
// 导入获取目录数据的API
import { getDistData } from '@/views/report/api';

// 获取组件实例的代理对象
const { proxy } = getCurrentInstance()

// 树组件实例引用
const treeRef = ref(null)

// 树组件数据
const treeData = ref([])

// 树组件加载状态
const treeLoading = ref(true)

// 树节点属性映射关系配置
const defaultProps = {
  children: 'children',  // 子节点字段名
  label: 'name',        // 节点标签字段名
  isLeaf: 'leaf',       // 是否为叶子节点字段名
}

/**
 * 加载节点数据的方法
 * @param {Object} node - 当前节点对象
 * @param {Function} resolve - 解析函数，用于返回子节点数据
 */
const loadNode = async (node, resolve) => {
  // 根节点处理
  if (node.level === 0) {
    resolve(node.data)
  }

  // 第二层节点处理
  if (node.level >= 1) {
    // 如果节点已有子节点数据，则直接返回
    if (node.data.children) {
      resolve(node.data.children)
    } else {
      // 延迟200ms调用接口，避免频繁请求
      setTimeout(() => {
        // 调用API获取子节点数据
        getDistData(node.data.id).then(res => {
          if(res.code == 200) {
            // 格式化返回的数据
            const list = []
            for (let i = 0; i < res.data.length; i++) {
              list.push({
                'id': res.data[i].id,
                'name': res.data[i].title,
              })
            }
            // 保存子节点数据到当前节点
            node.data.children = list
            resolve(node.data.children)
          }
        })
      }, 200)
    }
  }

  // 第三层及以上节点处理
  if (node.level > 1) {
    // 如果有子节点则返回，否则返回空数组
    if (node.data.children && node.data.children.length > 0) {
      resolve(node.data.children)
    } else {
      resolve([])
    }
  }
}
/**
 * 获取树的第一层节点数据
 */
const getFirstLevelNodeData = () => {
  // 调用API获取根节点下的第一层数据
  getDistData(0).then(res => {
    if(res.code == 200) {
      const list = []
      // 延迟200ms处理数据，避免UI阻塞
      setTimeout(() => {
        // 格式化数据
        for (let i = 0; i < res.data.length; i++) {
          list.push({
            'id': res.data[i].id,
            'name': res.data[i].title,
          })
        }
        // 设置树数据并关闭加载状态
        treeData.value = list;
        treeLoading.value = false
      }, 200)
    }
  })
}

/**
 * 递归判断节点是否为叶子节点
 * @param {Array} list - 节点列表
 */
const handleJudgeLeafrecursion = (list) => {
  for (let vo of list) {
    // 如果节点没有子节点或子节点为空，则标记为叶子节点
    if (vo.children == null || vo.children.length == 0) {
      vo.leaf = true
    } else {
      // 递归处理子节点
      handleJudgeLeafrecursion(vo.children)
    }
  }
}

/**
 * 树节点点击事件处理方法
 * @param {Object} data - 点击的节点数据
 */
const handleNodeClick = (data) => {
  console.log('节点点击事件 =>', data)
}

// 子组件通过 defineExpose 暴露指定的属性和方法给父组件
defineExpose({
  treeRef, // 暴露树组件实例引用
})

// 组件挂载后执行
onMounted(() => {
  // 获取第一层节点数据
  getFirstLevelNodeData()
})

// 组件卸载前执行
onUnmounted(() => {
  // 组件卸载时的清理工作
  // ...
})
</script>

<style lang="scss" scoped>
/* 树组件容器样式 */
.element-plus-tree {
  height: 100%;

  :deep(.el-tree) {
    padding-left: 5px;

    /* 节点对齐相关样式 */
    .el-tree-node {



      /* ^ 所有节点 */
      i.el-tree-node__expand-icon {


        padding: 6px;
        margin-right: 5px;

        &::before {


          font-family: element-ui-icons;
          font-style: normal;
          content: "\e6d9";
          color: #000000;
          border: 1px solid #606266;
          border-radius: 2px;
        }

        svg {


          display: none; // 隐藏所有节点的 svg 图标
        }
      }
      /* / 所有节点 */

      /* ^ 已展开的父节点 */
      i.el-tree-node__expand-icon.expanded {


        transform: rotate(0deg); // 取消旋转
        -webkit-transform: rotate(0deg); // 取消旋转

        &::before {


          font-family: element-ui-icons;
          font-style: normal;
          content: "\e6d8";
          color: #000000;
          border: 1px solid #606266;
          border-radius: 2px;
        }
      }
      /* / 已展开的父节点 */

      /* ^ 叶子节点 */
      i.el-tree-node__expand-icon.is-leaf {



        &::before {


          display: none;
        }
      }
      /* / 叶子节点 */

      /* ^ 复选框 */
      .el-checkbox {


        margin: 0 7px 0 2px;

        .el-checkbox__inner {


          width: 14px;
          height: 14px;
          border-radius: 2px;
          border: 1px solid #bbb;
        }

        .el-checkbox__input.is-checked .el-checkbox__inner,
        .el-checkbox__input.is-indeterminate .el-checkbox__inner {


          border: 1px solid #5e7ce0;
        }
      }
      /* / 复选框 */

      .el-tree-node__content {


        small {


          font-size: 13px;
          padding-right: 5px;
          transition: all ease 0.1s;
        }
      }
    }
    /* / 节点对齐相关样式 */

        /* 文字/背景高亮相关样式 */
        .el-tree-node {


      .el-tree-node__content {


        background-color: transparent;

        .node-root {


          display: flex;
          align-items: center;

          small {


            font-weight: bold;
            color: #40485c;
            transition: all ease 0.3s;
          }
        }

        .node-folders {


          display: flex;
          align-items: center;

          small {


            font-weight: bold;
            color: #40485c;
            transition: all ease 0.3s;
          }
        }

        .node-folder {


          display: flex;
          align-items: center;

          small {


            font-weight: bold;
            color: #40485c;
            transition: all ease 0.3s;
          }
        }

        .node-file {


          display: flex;
          align-items: center;

          small {


            font-weight: normal;
            color: #40485c;
            transition: all ease 0.3s;
          }
        }

        &:hover small {


          color: #5e7ce0;
        }
      }
    }

    .el-tree-node.is-current {


      .el-tree-node__content {



        small {


          color: #5e7ce0;
        }
      }

      .el-tree-node__children {


        small {


          color: unset;
        }
      }
    }

    &.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {


      background-color: #eff2fc;
      // background-color: #b6c7ff;

      i::before, i::after {


        // border-color: #fff;
        // color: #fff;
        border-color: #002293;
        color: #002293;
      }

      small {


        // color: #fff;
        color: #002293;
      }
    }
    /* / 文字/背景高亮相关样式 */

        /* 新增辅助线相关样式 */
        /* 树节点 */
        .el-tree-node {


      position: relative;
      width: auto;
      width: max-content; // 显示文字宽度
      padding-left: 13px;

      &::before {


        width: 1px;
        height: 100%;
        content: '';
        position: absolute;
        top: -38px;
        bottom: 0;
        left: 0;
        right: auto;
        border-width: 1px;
        border-left: 1px solid #b8b9bb;
      }

      &::after {


        width: 13px;
        height: 13px;
        content: '';
        position: absolute;
        z-index: 0;
        left: 0;
        right: auto;
        top: 12px;
        bottom: auto;
        border-width: 1px;
        border-top: 1px solid #b8b9bb;
      }

      .el-tree-node__content {


        position: relative;
        z-index: 1;
        padding-left: 0 !important;

        /* ^ 复选框 */
        .el-checkbox {


          margin: 0 10px 0 0.5px;
        }
        /* / 复选框 */
      }

      .el-tree-node__children {


        padding-left: 12px;
      }

      &:last-child::before {


        height: 50px;
      }
    }
    /* / 树节点 */

    /* ^ 第一层节点 */
    > .el-tree-node {


      padding-left: 0;

      &::before {


        border-left: none;
      }

      &::after {


        border-top: none;
      }

      .el-tree-node__content {


        i.el-tree-node__expand-icon.is-leaf {


          margin-right: 5px;
        }
      }
    }
    /* / 第一层节点 */
/* / 新增辅助线相关样式 */
      }
    }
  }
}</style>
