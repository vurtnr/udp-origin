<template>
  <!-- 资产列表页面容器 -->
  <div class="app-container">
    <!-- 卡片统计组件 -->
    <cardGroups :cardData="cardData" />

    <!-- 主内容区域 -->
    <div class="main">
      <el-container>
        <!-- 侧边树区域 -->
        <el-aside>
          <div>
            <!-- 搜索输入框 -->
            <el-input placeholder="请搜索" suffix-icon="Search"></el-input>
            <!-- 选择器：归属数据域/归属数据层 -->
            <el-select v-model="selectValue" class="mt5 mb5" placeholder="Select" style="width: 100%;">
              <el-option label="归属数据域" value="yu" />
              <el-option label="归属数据层" value="ceng" />
            </el-select>

          </div>
          <div>
            <!-- 树状结构组件 -->
            <el-tree :data="treeData" :props="defaultProps" @node-click="handleNodeClick" />
          </div>
        </el-aside>
        <!-- 资产列表区域 -->
        <el-main>
          <!-- 搜索框区域 -->
          <div class="frame-search">
            <div class="item-right">
              <el-input placeholder="请输入资产名称或元数据英文名" suffix-icon="Search" style="width: 240px" />
            </div>
          </div>
          <!-- 资产列表表格 -->
          <el-table :data="tableData" style="width: 100%">
            <!-- 资产名称列 -->
            <el-table-column prop="title" label="资产名称" width="180" show-overflow-tooltip></el-table-column>
            <!-- 元数据ID列 -->
            <el-table-column prop="tableOid" label="元数据ID" width="180" show-overflow-tooltip></el-table-column>
            <!-- 元数据英文名列 -->
            <el-table-column prop="tableOname" label="元数据英文名" width="180" show-overflow-tooltip></el-table-column>
            <!-- 元数据创建人列 -->
            <el-table-column prop="crtName" label="元数据创建人" width="180" show-overflow-tooltip></el-table-column>
            <!-- 类型列 -->
            <el-table-column prop="classesName" label="类型" width="180" show-overflow-tooltip></el-table-column>
            <!-- 注册人列 -->
            <el-table-column prop="registerName" label="注册人" width="180" show-overflow-tooltip></el-table-column>
            <!-- 发布人列 -->
            <el-table-column prop="publisherName" label="发布人" width="180" show-overflow-tooltip></el-table-column>
            <!-- 状态列 -->
            <el-table-column prop="statusName" label="状态" width="180" show-overflow-tooltip></el-table-column>
            <!-- 版本号列 -->
            <el-table-column prop="assetsVersion" label="版本号" width="180" show-overflow-tooltip></el-table-column>
            <!-- 发布时间列 -->
            <el-table-column prop="publishTime" label="发布时间" width="180" show-overflow-tooltip></el-table-column>
            <!-- 更新时间列 -->
            <el-table-column prop="onlineTime" label="更新时间" width="180" show-overflow-tooltip></el-table-column>
            <!-- 操作列 -->
            <el-table-column label="操作" fixed="right" width="180">
              <template #default>
                <el-button link type="primary" size="small">资产配置</el-button>
                <el-button link type="primary" size="small">发布</el-button>
                <!-- 更多操作下拉菜单 -->
                <el-dropdown trigger="click" placement="bottom" append-to-body>
                  <span class="el-dropdown-link"> ... </span>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item>
                        <el-button link type="primary" size="small">下线</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-button link type="primary" size="small">版本管理</el-button>
                      </el-dropdown-item>
                      <el-dropdown-item>
                        <el-button link type="danger" size="small">删除</el-button>
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </template>
            </el-table-column>
          </el-table>
        </el-main>
      </el-container>
    </div>
  </div>
</template>

<script setup lang="ts">
// 导入卡片组组件
import cardGroups from "./components/cardGroups.vue";
// 导入Vue组合式API
import { ref } from 'vue';

// 树节点接口定义
interface Tree {
  label: string  // 节点标签
  children?: Tree[]  // 子节点
}

// 响应式数据
const selectValue = ref<string>('yu'); // 选择的值：yu-归属数据域，ceng-归属数据层

// 卡片统计数据
const cardData = {
  assetsTotal: 10, // 资产总数
  invalidTotal: 0, // 无效资产数
  offlineTotal: 0, // 下线资产数
  onlineTotal: 3, // 上线资产数
  toPubTotal: 7 // 未发布资产数
}

// 表格数据
const tableData = [
  {
    "offLineCompareNow": null,
    "versionIsChange": "0",
    "crtName": "管理员32", // 创建人姓名
    "crtTime": "2023-05-22 15:50:56", // 创建时间
    "servDsn": "0",
    "title": "测试逻辑模型2", // 资产名称
    "delFlag": "0", // 删除标记
    "crtUser": "administrator", // 创建人
    "classesName": "表", // 类型名称
    "classesId": "1", // 类型ID
    "tenantName": "系统租户", // 租户名称
    "updUser": null, // 更新人
    "updTime": null, // 更新时间
    "pubServiceBtn": "2",
    "statusName": "未发布", // 状态名称
    "onlineTime": null, // 上线时间
    "offlineTime": null, // 下线时间
    "id": "1110233342680231936", // 资产ID
    "publishTime": null, // 发布时间
    "onLineCompareNow": null,
    "pubBtn": "0",
    "tableOname": "gf_test_logic2", // 元数据英文名
    "offlineBtn": "0",
    "updName": null, // 更新人姓名
    "updateTime": null, // 更新时间
    "assetsVersion": "--", // 版本号
    "versionBtn": "1",
    "deleteBtn": "1",
    "versionId": null,
    "envType": "0",
    "configBtn": "1",
    "tenantId": "tenant_system", // 租户ID
    "assetsVersionId": null,
    "publisher": null, // 发布人
    "tableOid": "05cbca6a09264e278c5dfe8ecb40648d", // 元数据ID
    "projectId": "0", // 项目ID
    "registerName": "平台管理员", // 注册人姓名
    "status": "2", // 状态
    "register": "plat" // 注册人
  }
];

// 树状结构数据
const treeData: Tree[] = [
  {
    label: 'Level one 1',
    children: [
      {
        label: 'Level two 1-1',
        children: [
          {
            label: 'Level three 1-1-1',
          },
        ],
      },
    ],
  },
  {
    label: 'Level one 2',
    children: [
      {
        label: 'Level two 2-1',
        children: [
          {
            label: 'Level three 2-1-1',
          },
        ],
      },
      {
        label: 'Level two 2-2',
        children: [
          {
            label: 'Level three 2-2-1',
          },
        ],
      },
    ],
  },
  {
    label: 'Level one 3',
    children: [
      {
        label: 'Level two 3-1',
        children: [
          {
            label: 'Level three 3-1-1',
          },
        ],
      },
      {
        label: 'Level two 3-2',
        children: [
          {
            label: 'Level three 3-2-1',
          },
        ],
      },
    ],
  },
];

// 树状结构默认属性配置
const defaultProps = {
  children: 'children', // 子节点字段名
  label: 'label', // 标签字段名
};

/**
 * 处理树节点点击事件
 * @param data 点击的树节点数据
 */
const handleNodeClick = (data: Tree) => {
  console.log(data)
}
</script>

<style scoped lang="scss">
/* 下拉链接样式 */
.example-showcase .el-dropdown-link {
  cursor: pointer;
  color: var(--el-color-primary);
  display: flex;
  align-items: center;
}

/* 主内容区域样式 */
.main {
  border: 1px solid #e4e4e4;

  /* 侧边栏样式 */
  .el-aside {
    border-right: 1px solid #e4e4e4;
    background-color: #fff;
    margin-bottom: 0px;
  }
}
</style>
