<template>
  <!-- 我的订阅/标签管理页面主容器 -->
  <div class="my-subscription">
    <!-- 页面标题卡片组件 -->
    <TitleCard :use-title="route.meta.title" title-desc></TitleCard>
    
    <!-- 用户表格合并面板容器 -->
    <div class="user-table merge-panel">
      <div class="content">
        <div class="content-class">
          <!-- 内容主体区域（注释掉的选项卡代码预留） -->
          <!-- <el-radio-group v-model="activeName" size="large" @change="handleClick">
            <el-radio-button label="数据报表" value="1" />
            <el-radio-button label="数据报告" value="2" />
            <el-radio-button label="数据指标卡" value="3" />
          </el-radio-group> -->
          
          <!-- 内容主体：标签管理功能区域 -->
          <div class="content-body">
            <!-- 子标题信息区域（已注释） -->
            <!-- <div class="sub-title-sty">
              <i class="iconfont icon-xinxi-quan"></i>
              <span>支持维护上会报告的归属标签体系，通过在角色管理中的标签授权，可控制用户在数据市场可见的上会报告范围</span>
            </div> -->
            
            <!-- 搜索和筛选区域 -->
            <div class="content-body__search">
              <!-- 标签类型选择器 -->
              <el-radio-group v-model="tagId" size="large" @change="handleCheckClasses">
                <el-radio-button v-for="item in classTypeList" :key="item.id" :label="item.name" :value="item.id" />
              </el-radio-group>
              
              <!-- 搜索表单区域（已注释） -->
              <!-- <div class="search-form">
                <el-form :model="queryParams" ref="queryFormRef" :inline="true">
                  <el-form-item label="标签名称：" prop="labelName">
                    <el-input v-model="queryParams.labelName" placeholder="请输入" clearable style="width: 160px" @blur="handleQuery" />
                  </el-form-item>
                </el-form>
              </div> -->
              
              <!-- 左侧操作按钮区域 -->
              <div class="left">
                <!-- 新增标签按钮 -->
                <el-button type="primary" @click="handleAdd('')"><el-icon><Plus /></el-icon>新增标签</el-button>
                <!-- 展开折叠按钮 -->
                <el-button type="primary" plain @click="handleToggleExpandAll"><svg-icon icon-class="expand-up-down-line" />展开折叠</el-button>
                <!-- 右侧工具栏（已注释） -->
                <!-- <right-toolbar @queryTable="getList(false)" :search="false"></right-toolbar> -->
              </div>
              
              <!-- 标签树形表格展示区域 -->
              <el-table
                v-loading="loading"
                :data="classList"
                row-key="id"
                :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
                ref="classTableRef"
                :expand-row-keys="expandKeys"
              >
                <!-- 分类名称列（已注释） -->
                <!-- <el-table-column prop="title" label="分类名称" show-overflow-tooltip /> -->
                
                <!-- 标签名称列 -->
                <el-table-column prop="name" label="标签名称">
                  <template #default="scope">
                    <!-- 标签名称过长时显示tooltip提示 -->
                    <el-tooltip class="box-item" effect="dark" placement="top" v-if="scope.row.name?.length > 10">
                      <template #content>
                        <span style="display: inline-block;max-width: 300px;">{{ scope.row.name }}</span>
                      </template>
                      <span>{{ scope.row.name.slice(0, 10) + '...' }}</span>
                    </el-tooltip>
                    <span v-else>{{ scope.row.name }}</span>
                  </template>
                </el-table-column>
                
                <!-- 操作列 -->
                <el-table-column fixed="right" label="操作">
                  <template #default="scope">
                    <!-- 上移按钮 -->
                    <el-button link type="primary" @click="handleMove(scope.row, '0')" :disabled="scope.row.sortFlag == '0' || scope.row.sortFlag == '3'">
                      <el-icon><Top /></el-icon>
                    </el-button>
                    <!-- 下移按钮 -->
                    <el-button link type="primary" @click="handleMove(scope.row, '1')" :disabled="scope.row.sortFlag == '1' || scope.row.sortFlag == '3'">
                      <el-icon><Bottom /></el-icon>
                    </el-button>
                    <!-- 添加子标签按钮 -->
                    <el-button link type="primary" :disabled="scope.row.level == 2" @click="handleAdd(scope.row)">添加子标签</el-button>
                    <!-- 编辑按钮 -->
                    <el-button link type="primary" @click="handleUpdate(scope.row)">编辑</el-button>
                    <!-- 删除按钮（根节点不可删除） -->
                    <el-button link type="danger" @click="handleDelete(scope.row)" :disabled="scope.row.level == 0 && scope.row.parentId == '-1'">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 新增/编辑标签对话框 -->
    <el-dialog :title="dialog.title" v-model="dialog.visible" destroy-on-close width="450px" @close="cancel">
      <!-- 标签表单 -->
      <el-form ref="classFormRef" :model="form" :rules="rules" label-width="100px" label-position="top">
        <!-- 多语言标签名称输入 -->
        <el-form-item :label="'标签名称'+item.langTitle" required v-for="(item,index) in languageList" :key="index">
          <el-input v-model="form.name[item.langType]" :placeholder="'请输入标签名称'+item.langTitle" :key="index" />
        </el-form-item>
        
        <!-- 层级归属选择（新增时显示） -->
        <el-form-item label="层级归属" prop="parentId" v-if="dialog.mark !== 'edit'">
          <el-cascader
            v-model="form.parentId"
            ref="casRef"
            placeholder="请选择层级归属"
            :props="{ value: 'id', label: 'name', children: 'children', checkStrictly: true }"
            :options="treeOptions"
            style="width: 100%;"
            :disabled="dialog.mark == 'add-c'"
          />
        </el-form-item>
        
        <!-- 标签代码输入 -->
        <el-form-item label="标签代码">
          <el-input v-model="form.roleModuleCode" placeholder="请输入标签代码" />
        </el-form-item>
        
        <!-- 描述输入（已注释） -->
        <!-- <el-form-item label="描述" prop="description" v-if="dialog.mark !== 'edit'">
          <el-input v-model="form.description" placeholder="请输入描述" />
        </el-form-item> -->
      </el-form>
      
      <!-- 对话框底部操作按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
/**
 * 标签分类管理页面脚本
 * 主要功能：管理数据报表、报告、指标卡等标签分类
 * 支持多语言标签管理、树形结构展示、CRUD操作等
 */

// ==================== 导入模块依赖 ====================
import { ElTable, ElForm, ElCascader } from 'element-plus';        // Element Plus UI组件库
import { getCurrentInstance } from 'vue';                           // Vue实例获取工具
import { 
  getReportTree,deleteReportLabel, addReportLabel, updateReportLabel, moveReportLabel, 
  getIndexTree, deleteIndexLabel, addIndexLabel, updateIndexLabel, moveIndexLabel, 
  getDgFormTree, deleteDgFormLabel, addDgFormLabel, updateDgFormLabel, moveDgFormLabel,
  listDgCategoryForManageLang 
} from '@/api/classes/index';                                        // 标签分类相关API
import {getTagList, queryIndexTagList, queryServiceTagList} from '@/api/dataReport/report';  // 报告标签API
import {getAllLangCon} from "@/api/login";                         // 获取所有语言配置API

// ==================== 初始化Vue实例和路由 ====================
const { proxy } = getCurrentInstance();  // Vue实例代理对象，用于访问全局属性
const route = useRoute();                // Vue Router路由对象，获取当前路由信息

// ==================== 响应式数据定义 ====================
const languageList = ref([]);            // 多语言配置列表
let dgCategoryLangMap = {};              // 数据分组分类语言映射表
const activeName = ref('1');             // 当前激活的选项卡名称（1-服务，2-报告，3-指标卡）
const tagId = ref('1');                  // 当前选中的标签类型ID
const classList = ref([]);               // 分类标签列表数据
const loading = ref(false);              // 表格加载状态
const treeOptions = ref([]);             // 树形选择器选项数据
const expandKeys = ref([]);              // 展开行keys数组
const isExpandAll = ref(false);          // 是否展开所有节点
const classTypeList = ref([]);           // 分类类型列表

// ==================== 对话框状态管理 ====================
const dialog = reactive({
  visible: false,     // 对话框显示状态
  title: '',          // 对话框标题
  mark: ''            // 对话框模式：add-新增，edit-编辑，add-c-新增子分类
});

// ==================== 组件引用定义 ====================
const casRef = ref(ElCascader);          // 级联选择器组件引用
const classFormRef = ref(ElForm);        // 分类表单组件引用
const classTableRef = ref(ElTable);      // 分类表格组件引用

// ==================== 表单初始化数据 ====================
const initFormData = {
  id: undefined,                    // 分类ID
  parentId: '',                     // 父级ID
  path: '',                         // 路径信息
  //ancestorsName: '',              // 祖先节点名称（已注释）
  name: {},                         // 多语言名称对象
  roleModuleCode:'',                // 角色模块代码
  //level: ''                       // 层级信息（已注释）
};

// ==================== 表单数据和验证规则 ====================
const data = reactive({
  form: { ...initFormData },        // 表单数据对象
  queryParams: {                    // 查询参数
    labelName: undefined,           // 标签名称
    parentId: ''                    // 父级ID
  },
  rules: {                          // 表单验证规则
    name: [{ required: true, message: '标签名称不能为空', trigger: 'blur' }],
    parentId: [{ required: true, message: '层级归属不能为空', trigger: 'change' }]
  }
});

const { queryParams, form, rules } = toRefs(data);  // 解构响应式数据

// ==================== 选项卡切换事件处理 ====================
/**
 * 选项卡切换处理函数
 * @param {string} tab - 切换到的选项卡标识
 */
const handleClick = async(tab) => {
  activeName.value = tab;  // 设置当前激活的选项卡
  
  // 根据选项卡类型初始化不同的数据源
  if('1' == tab){
    queryServiceTagListApi();  // 查询服务标签列表
  }else if('2' == tab){
    queryTagListApi();         // 查询报告标签列表
    tagId.value = 0;           // 按内容筛选
    queryParams.value.parentId = 0;
  }else if('3' == tab){
    queryIndexTagListApi();    // 查询指标标签列表
    tagId.value = '0';         // 按组织筛选
    queryParams.value.parentId = 0;
  }
  
  // 重新获取分类列表数据
  await getList(false);
};

// ==================== 数据处理工具函数 ====================
/**
 * 计算并处理树形数据的层级结构
 * @param {Array} data - 原始树形数据
 * @returns {Array|null} 处理后的树形数据
 */
const calculateLevelData = (data) => {
  if (!data || data.length === 0) return null;

  data.map(item => {
    const { children } = item;
    if (item.level == '2') {
      // 第三级节点不显示子节点
      item.children = null;
      return item;
    } else {
      // 递归处理子节点
      const newChildren = calculateLevelData(children);
      const obj = {
        ...item,
        children: newChildren
      };
      return obj;
    }
  });
  return data;
};

// ==================== 数据源查询API函数 ====================
/**
 * 查询服务标签列表API
 */
const queryServiceTagListApi = async () => {
  const res = await queryServiceTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    // 遍历res.data重新生成对象数组，映射id->id, title->name
    classTypeList.value = res.data.map(item => {
      return {
        id: item.id,
        name: item.title
      };
    });
    if (classTypeList.value.length > 0) {
      queryParams.value.parentId = classTypeList.value[0].id;
      tagId.value = classTypeList.value[0].id;
    }
  }
};

/**
 * 查询指标标签列表API
 */
const queryIndexTagListApi = async () => {
  const res = await queryIndexTagList({id:-1});
  if(res.code == 200 && res.data.length > 0) {
    // 遍历res.data重新生成对象数组，映射id->id, title->name
    classTypeList.value = res.data.map(item => {
      return {
        id: item.id,
        name: item.title
      };
    });
    if (classTypeList.value.length > 0) {
      classTypeList.value = classTypeList.value.slice(0, 1);  // 只取第一个
      queryParams.value.parentId = classTypeList.value[0].id;
      tagId.value = classTypeList.value[0].id;
    }
  }
};

/**
 * 查询报告标签列表API
 */
const queryTagListApi = async () => {
  const res = await getTagList();
  if(res.code == 200) {
    classTypeList.value = res.data;
    if (classTypeList.value.length > 0) {
      queryParams.value.parentId = classTypeList.value[0].id;
      tagId.value = classTypeList.value[0].id;
    }
  }
};

// ==================== 标签类型切换处理 ====================
/**
 * 标签类型选择切换处理
 * @param {string} val - 选中的标签类型ID
 */
const handleCheckClasses = async(val) => {
  queryParams.value.parentId = val;
  getList(isExpandAll.value);
};

// ==================== 主要数据查询函数 ====================
/**
 * 查询分类列表数据
 * @param {boolean} status - 是否展开所有节点的状态
 */
const getList = async (status) => {
  loading.value = true;
  const {data} = await listDgCategoryForManageLang(queryParams.value);
  dgCategoryLangMap = data;
  
  let res;
  // 根据当前激活的选项卡调用不同的API
  if (activeName.value == '1') {
    res = await getDgFormTree(queryParams.value);
  } else if (activeName.value == '2') {
    res = await getReportTree(queryParams.value);
  } else {
    res = await getIndexTree(queryParams.value);
  }
  
  const list = JSON.parse(JSON.stringify(res.data));
  classList.value = res.data;
  
  // 设置展开状态
  isExpandAll.value = status;
  toggleExpandAll(res.data, status);
  treeOptions.value = calculateLevelData(list);
  loading.value = false;
};

// ==================== 搜索和重置操作 ====================
/**
 * 搜索按钮操作
 * 触发分类列表的重新查询
 */
const handleQuery = () => {
  getList(isExpandAll.value);
};

/**
 * 取消按钮操作
 * 关闭对话框
 */
const cancel = () => {
  dialog.visible = false;
};

/**
 * 表单重置操作
 * 清空表单数据并重置表单验证状态
 */
const reset = () => {
  form.value = { ...initFormData };
  classFormRef.value.resetFields();
};

// ==================== 新增/编辑/删除操作 ====================
/**
 * 新增标签操作
 * @param {Object} row - 当前行数据，如果为空则新增顶级标签
 */
const handleAdd = async (row) => {
  dialog.visible = true;
  dialog.title = '新增标签';
  dialog.mark = row !== '' ? 'add-c' : 'add';
  await nextTick(async () => {
    reset();
    languageList.value.forEach(lang=>{
      form.value.name[lang.langType] = "";
    });
    if (row) {
      form.value.parentId = row.id;
    }
  });
};

/**
 * 展开/折叠所有节点操作
 * 切换树形表格的展开/折叠状态
 */
const handleToggleExpandAll = () => {
  isExpandAll.value = !isExpandAll.value;
  toggleExpandAll(classList.value, isExpandAll.value);
};

/**
 * 递归展开/折叠所有节点
 * @param {Array} data - 树形数据数组
 * @param {boolean} status - 展开状态
 */
const toggleExpandAll = (data, status) => {
  data.forEach((item) => {
    classTableRef.value.toggleRowExpansion(item, status);
    if (item.children && item.children.length > 0) toggleExpandAll(item.children, status);
  });
  if (!status) {
    classList.value &&
      classList.value.forEach((el) => {
        expandKeys.value.push(el.id);
      });
  }
};

/**
 * 编辑标签操作
 * @param {Object} row - 当前编辑的行数据
 */
const handleUpdate = async (row) => {
  dialog.visible = true;
  dialog.title = '编辑标签';
  dialog.mark = 'edit';
  nextTick(() => {
    reset();
    dialog.row = JSON.parse(JSON.stringify(row));
    form.value = JSON.parse(JSON.stringify(row));
    let tagId = getTagLangType()+"_"+row.id;
    if(dgCategoryLangMap[tagId]==undefined){
      let nameStr = form.value.name;
      form.value.name = {};
      languageList.value.forEach(lang=>{
        form.value.name[lang.langType] = nameStr;
      });
    }else{
      form.value.name = JSON.parse(JSON.stringify(dgCategoryLangMap[tagId]));
    }
    form.value.sourceParentId = JSON.parse(JSON.stringify(row)).parentId;
  });
};

/**
 * 获取标签语言类型
 * @returns {string} 返回对应的语言类型标识
 */
const getTagLangType = () => {
  if(activeName.value=="1"){
    return "report";
  }else{
    return "index";
  }
};

// ==================== 表单提交处理 ====================
/**
 * 提交表单数据
 * 处理新增、编辑、删除等操作的数据保存
 */
const submitForm = async () => {
  // 构建提交参数
  const param = {
    id: form.value.id ? form.value.id : '', // 新增时id为空 修改时取列表的值
    parentId: form.value.id || dialog.mark == 'add-c' ? form.value.parentId : form.value.parentId[form.value.parentId.length - 1],
    name: form.value.name
  };
  
  // 表单验证和提交
  classFormRef.value.validate(async (valid) => {
    if (valid) {
      // 处理新增/编辑时的特殊逻辑
      if (dialog.mark == 'add' || dialog.mark == 'add-c') {
        const node = casRef.value.getCheckedNodes()[0];
        form.value.path = node?.pathValues.toString().replace(/,/g,'/');
        form.value.parentId = node?.value;
      }
      if (dialog.mark == 'edit') {
        form.value.labelId = form.value.id;
      }
      
      // 序列化并提交数据
      const saveModel = JSON.parse(JSON.stringify(form.value));
      saveModel.name = JSON.stringify(saveModel.name);
      
      // 根据选项卡类型调用不同的API
      if (activeName.value == '1') {
        dialog.mark == 'edit' ? await updateDgFormLabel(saveModel) : await addDgFormLabel(saveModel);
      } else if (activeName.value == '2') {
        dialog.mark == 'edit' ? await updateReportLabel(saveModel) : await addReportLabel(saveModel);
      } else {
        dialog.mark == 'edit' ? await updateIndexLabel(saveModel) : await addIndexLabel(saveModel);
      }
      
      // 提交成功处理
      proxy?.$modal.msgSuccess('保存成功');
      dialog.visible = false;
      getList(isExpandAll.value);
    }
  });
};

/**
 * 删除标签操作
 * @param {Object} row - 要删除的行数据
 */
const handleDelete = async (row) => {
  // 确认删除对话框
  await proxy?.$modal.confirm(`是否确认删除名称为"${row.name}"的数据项?`);
  
  // 根据选项卡类型调用不同的删除API
  if (activeName.value == '1') {
    await deleteDgFormLabel({ id: row.id, parentId: row.parentId, sort: row.sort });
  } else if (activeName.value == '2') {
    await deleteReportLabel({ id: row.id, parentId: row.parentId, sort: row.sort });
  } else {
    await deleteIndexLabel({ id: row.id, parentId: row.parentId, sort: row.sort });
  }
  
  // 刷新列表并显示成功消息
  getList(isExpandAll.value);
  proxy?.$modal.msgSuccess('删除成功');
};

/**
 * 标签位置移动操作（上移/下移）
 * @param {Object} row - 当前移动的行数据
 * @param {string} tag - 移动方向标识（0-上移，1-下移）
 */
const handleMove = async (row, tag) => {
  // 根据选项卡类型调用不同的移动API
  if (activeName.value == '1') {
    await moveDgFormLabel({ id: row.id, parentId: row.parentId, sort: row.sort, upDownFlag: tag });
  } else if (activeName.value == '2') {
    await moveReportLabel({ id: row.id, parentId: row.parentId, sort: row.sort, upDownFlag: tag });
  } else {
    await moveIndexLabel({ id: row.id, parentId: row.parentId, sort: row.sort, upDownFlag: tag });
  }
  
  // 刷新列表并显示成功消息
  getList(isExpandAll.value);
  const text = tag == '0' ? '上移成功' : '下移成功';
  proxy?.$modal.msgSuccess(text);
};

/**
 * 获取语言配置列表
 * 初始化多语言配置数据
 */
const getLanguageList = async ()=>{
  const res = await getAllLangCon();
  languageList.value = res.data;
  languageList.value.forEach(lang=>{
    form.value.name[lang.langType] = "";
  });
};

// ==================== 生命周期钩子 ====================
/**
 * 组件挂载时的初始化操作
 * 设置默认选项卡数据、加载分类列表和语言配置
 */
onMounted(async () => {
  await queryServiceTagListApi();
  getList(false);
  getLanguageList();
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

/**
 * ==================== 样式部分 ====================
 * 标签分类管理页面的全局和局部样式定义
 * 包括主容器布局、标题卡片、内容区域、表格样式等
 */

// ==================== 主容器样式 ====================
/**
 * 我的订阅页面主容器
 * 设置全屏高度、左右内边距以适应布局需求
 */
.my-subscription {
  height: 100vh;                    // 全屏高度
  margin: 0 -260px;                 // 左右外边距抵消固定宽度
  padding: 0 260px;                 // 左右内边距保持内容区域
}

// ==================== 标题卡片样式覆盖 ====================
/**
 * 标题卡片组件样式深选择器覆盖
 * 移除默认宽度和背景图片，设置标题样式
 */
:deep(.title-card) {
  width: unset;                     // 移除固定宽度
  background-image: unset !important;  // 移除背景图片
  h5 {
    font-weight: 650;              // 设置标题字体粗细
    color: #171A1D;                // 设置标题颜色
  }
}

// ==================== 合并面板容器样式 ====================
/**
 * 合并面板容器样式
 * 移除默认边框和背景色，设置为透明
 */
.merge-panel {
  //margin-top: -65px;              // 负上边距（已注释）
  border: none;                     // 移除边框
  background: transparent;          // 设置透明背景
}

// ==================== 内容区域样式 ====================
/**
 * 内容区域根样式
 * 设置全宽度
 */
:deep(.content) {
  width: 100%;
  
  /**
   * 分类内容区域样式
   * 包含选项卡切换按钮组
   */
  .content-class {
    position: relative;             // 相对定位
    width: 100%;                    // 全宽度
    height: 56px;                   // 固定高度
    padding: 0 16px;                // 左右内边距
    border-radius: 6px 6px 0 0;     // 顶部圆角
    background-color: #fff;         // 白色背景
    
    /**
     * 单选按钮组样式
     * 自定义选项卡外观
     */
    .el-radio-group {
      .el-radio-button,
      .el-radio-button__inner {
        border: none;               // 移除边框
        font-size: 16px;            // 设置字体大小
        color: #333;                // 设置字体颜色
      }
      
      /**
       * 单选按钮内层样式
       * 设置按钮内边距
       */
      .el-radio-button__inner {
        padding: 20px 30px;         // 按钮内边距
      }
      
      /**
       * 激活状态的单选按钮样式
       * 设置选中状态的外观和背景图片
       */
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;    // 移除背景色
        border-color: unset;        // 移除边框色
        color: var(--el-color-primary);  // 使用主题色
        background: url(../../../assets/images/tianhe/u266_selected.png) no-repeat;  // 选中状态背景图片
        background-size: 100% 100%; // 背景图片填充
      }
      
      /**
       * 激活状态阴影移除
       * 移除Element Plus默认阴影效果
       */
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;          // 移除阴影
      }
    }
  }
  
  /**
   * 内容主体区域样式
   * 包含搜索区域、表格区域等
   */
  .content-body {
    //width: 100%;
    //height: calc(100vh - 275px);
    margin: 0 -16px;
    border-radius: 6px;
    background-color: #fff;
    .content-body__search {
      padding: 0 16px 20px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      .el-radio-group {
        margin-bottom: 16px;
        .el-radio-button__inner {
          padding: 12px 20px;
        }
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          //background-color: unset;
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
          color: var(--el-color-primary);
          background: transparent;
        }
      }
      .left {
        margin-bottom: 16px;
      }
    }
  }
}

.el-button--danger.is-link:not(.is-disabled):focus {
  color: #f56c6c;
}

.el-button--primary.is-link:not(.is-disabled):focus {
  color: var(--el-color-primary);
}

.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>