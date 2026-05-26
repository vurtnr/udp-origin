<template>
  <!-- 代码生成信息配置表单 -->
  <el-form ref="genInfoForm" :model="infoForm" :rules="rules" label-width="150px">
    <el-row>
      <!-- 第一行：生成模板和包路径 -->
      <el-col :span="12">
        <el-form-item prop="tplCategory">
          <template #label>生成模板</template>
          <el-select v-model="infoForm.tplCategory" @change="tplSelectChange">
            <el-option label="单表（增删改查）" value="crud" />
            <el-option label="树表（增删改查）" value="tree" />
          </el-select>
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="packageName">
          <template #label>
            生成包路径
            <el-tooltip content="生成在哪个java包下，例如 com.ruoyi.system" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.packageName" />
        </el-form-item>
      </el-col>

      <!-- 第二行：模块名和业务名 -->
      <el-col :span="12">
        <el-form-item prop="moduleName">
          <template #label>
            生成模块名
            <el-tooltip content="可理解为子系统名，例如 system" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.moduleName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item prop="businessName">
          <template #label>
            生成业务名
            <el-tooltip content="可理解为功能英文名，例如 user" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.businessName" />
        </el-form-item>
      </el-col>

      <!-- 第三行：功能名和上级菜单 -->
      <el-col :span="12">
        <el-form-item prop="functionName">
          <template #label>
            生成功能名
            <el-tooltip content="用作类描述，例如 用户" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.functionName" />
        </el-form-item>
      </el-col>

      <el-col :span="12">
        <el-form-item>
          <template #label>
            上级菜单
            <el-tooltip content="分配到指定菜单下，例如 系统管理" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-tree-select
            v-model="infoForm.parentMenuId"
            :data="menuOptions"
            :props="{ value: 'menuId', label: 'menuName', children: 'children' }"
            value-key="menuId"
            node-key="menuId"
            placeholder="选择上级菜单"
            check-strictly
            filterable
            clearable
            highlight-current
          />
        </el-form-item>
      </el-col>

      <!-- 第四行：生成代码方式 -->
      <el-col :span="12">
        <el-form-item prop="genType">
          <template #label>
            生成代码方式
            <el-tooltip content="默认为zip压缩包下载，也可以自定义生成路径" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-radio v-model="infoForm.genType" label="0">zip压缩包</el-radio>
          <el-radio v-model="infoForm.genType" label="1">自定义路径</el-radio>
        </el-form-item>
      </el-col>

      <!-- 第五行：自定义路径（仅当选择自定义路径时显示） -->
      <el-col :span="24" v-if="infoForm.genType == '1'">
        <el-form-item prop="genPath">
          <template #label>
            自定义路径
            <el-tooltip content="填写磁盘绝对路径，若不填写，则生成到当前Web项目下" placement="top">
              <el-icon><question-filled /></el-icon>
            </el-tooltip>
          </template>
          <el-input v-model="infoForm.genPath">
            <template #append>
              <el-dropdown>
                <el-button type="primary">
                  最近路径快速选择
                  <i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item @click="infoForm.genPath = '/'">恢复默认的生成基础路径</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-input>
        </el-form-item>
      </el-col>
    </el-row>

    <!-- 树表结构配置区域（仅当选择树表模板时显示） -->
    <template v-if="info.tplCategory == 'tree'">
      <h4 class="form-header">其他信息</h4>
      <el-row v-show="info.tplCategory == 'tree'">
        <!-- 树编码字段选择 -->
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树编码字段
              <el-tooltip content="树显示的编码字段名， 如：dept_id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeCode" placeholder="请选择">
              <el-option
                v-for="(column, index) in info.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        
        <!-- 树父编码字段选择 -->
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树父编码字段
              <el-tooltip content="树显示的父编码字段名， 如：parent_Id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeParentCode" placeholder="请选择">
              <el-option
                v-for="(column, index) in infoForm.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        
        <!-- 树名称字段选择 -->
        <el-col :span="12">
          <el-form-item>
            <template #label>
              树名称字段
              <el-tooltip content="树节点的显示名称字段名， 如：dept_name" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.treeName" placeholder="请选择">
              <el-option
                v-for="(column, index) in info.columns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>

    <!-- 子表关联配置区域（仅当选择子表模板时显示） -->
    <template v-if="info.tplCategory == 'sub'">
      <h4 class="form-header">关联信息</h4>
      <el-row>
        <!-- 关联子表选择 -->
        <el-col :span="12">
          <el-form-item>
            <template #label>
              关联子表的表名
              <el-tooltip content="关联子表的表名， 如：sys_user" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.subTableName" placeholder="请选择" @change="subSelectChange">
              <el-option v-for="(t, index) in table" :key="index" :label="t.tableName + '：' + t.tableComment" :value="t.tableName"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        
        <!-- 子表外键选择 -->
        <el-col :span="12">
          <el-form-item>
            <template #label>
              子表关联的外键名
              <el-tooltip content="子表关联的外键名， 如：user_id" placement="top">
                <el-icon><question-filled /></el-icon>
              </el-tooltip>
            </template>
            <el-select v-model="infoForm.subTableFkName" placeholder="请选择">
              <el-option
                v-for="(column, index) in subColumns"
                :key="index"
                :label="column.columnName + '：' + column.columnComment"
                :value="column.columnName"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
    </template>
  </el-form>
</template>

<script setup lang="ts">
// ============ 组件导入 ============

// API接口导入
import { listMenu } from '@/api/system/menu';

// Vue类型导入
import { ComponentInternalInstance, PropType } from 'vue';

// ============ 类型定义 ============

/**
 * 菜单树选项类型定义
 */
interface MenuOptionsType {
  menuId: number | string;           // 菜单ID
  menuName: string;                  // 菜单名称
  children: MenuOptionsType[] | undefined; // 子菜单列表
}

// ============ 响应式数据定义 ============

/** 子表列信息数组 */
const subColumns = ref<any>([]); // 子表列数组

/** 菜单树选项列表 */
const menuOptions = ref<Array<MenuOptionsType>>([]);

/** 获取Vue实例代理对象 */
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 组件属性定义 ============

/**
 * 组件属性定义
 * info: 生成信息对象
 * tables: 表列表数组
 */
const props = defineProps({
  info: {
    type: Object as PropType<any>, // 生成信息对象
    default: null
  },
  tables: {
    type: Array as PropType<any[]>, // 表列表数组
    default: null
  }
});

// ============ 计算属性定义 ============

/**
 * 表单数据计算属性
 * 将传入的info属性转换为响应式数据
 */
const infoForm = computed(() => props.info);

/**
 * 表列表计算属性
 * 将传入的tables属性转换为响应式数据
 */
const table = computed(() => props.tables);

// ============ 表单校验规则 ============

/**
 * 表单校验规则配置
 * 定义各字段的必填验证和提示信息
 */
const rules = ref({
  tplCategory: [{required: true, message: "请选择生成模板", trigger: "blur"}],
  packageName: [{required: true, message: "请输入生成包路径", trigger: "blur"}],
  moduleName: [{required: true, message: "请输入生成模块名", trigger: "blur"}],
  businessName: [{required: true, message: "请输入生成业务名", trigger: "blur"}],
  functionName: [{required: true, message: "请输入生成功能名", trigger: "blur"}]
});

// ============ 模板选择相关方法 ============

/**
 * 子表选择变化处理
 * 清空子表外键选择
 */
const subSelectChange = () => {
  infoForm.value.subTableFkName = "";
}

/**
 * 模板选择变化处理
 * 当选择非子表模板时，清空子表相关配置
 * @param value 选择的模板值
 */
const tplSelectChange = (value: string) => {
  if (value !== "sub") {
    infoForm.value.subTableName = "";
    infoForm.value.subTableFkName = "";
  }
}

// ============ 子表相关方法 ============

/**
 * 设置子表列信息
 * 根据选择的子表名获取对应的列信息
 * @param value 子表名称
 */
const setSubTableColumns = (value: string) => {
  table.value.forEach(item => {
    const name = item.tableName;
    if (value === name) {
      subColumns.value = item.columns;
      return;
    }
  })
}

// ============ 菜单树相关方法 ============

/**
 * 查询菜单下拉树结构
 * 获取系统菜单树形结构数据
 */
const getMenuTreeselect = async () => {
  const res = await listMenu();
  // 将菜单ID转换为字符串类型
  res.data.forEach(m => m.menuId = m.menuId.toString());
  // 构建菜单树结构
  const data = proxy?.handleTree<MenuOptionsType>(res.data, "menuId");
  if (data) {
    menuOptions.value = data
  }
}

// ============ 监听器 ============

/**
 * 监听子表名变化
 * 自动更新子表列信息
 */
watch(() => props.info.subTableName, val => {
  setSubTableColumns(val);
});

// ============ 生命周期钩子 ============

/**
 * 页面挂载时执行
 * 初始化菜单树数据
 */
onMounted(() => {
  getMenuTreeselect();
})
</script>