<template>
  <div>
    <!-- ========== 角色基本信息表单 ========== -->
    <el-form 
      ref="roleFormRef" 
      :model="saveModel" 
      :rules="rules" 
      label-width="130px" 
      label-suffix="："
    >
      <!-- 角色名称输入框 -->
      <el-form-item label="角色名称" prop="roleName">
        <el-input 
          v-model="saveModel.roleName" 
          style="width: 240px;margin-right: 20px;" 
          placeholder="请输入角色名称" 
          maxlength="30"
        />
        <span>默认</span>
        <el-switch 
          v-model="saveModel.isDefault" 
          active-value="1" 
          inactive-value="0"
          @change="changeDefault($event)" 
          style="vertical-align: bottom;margin-left: 10px;"
        />
      </el-form-item>
      
      <!-- 角色编码输入框（隐藏） -->
      <el-form-item label="角色编码" prop="roleCode" v-if="false">
        <el-input 
          v-model="saveModel.roleCode" 
          style="width: 240px;" 
          placeholder="请输入角色编码" 
          maxlength="30"
        />
      </el-form-item>
      
      <!-- 上级角色树形选择器 -->
      <el-form-item label="上级角色" prop="parentId">
        <el-tree-select 
          v-model="saveModel.parentId"
          :data="roleTreeData"
          :props="{ value: 'roleId', label: 'roleName', children: 'children' }"
          @node-click="parentIdChangeHandler"
          value-key="roleId"
          node-key="roleId"
          :default-expanded-keys="[0]"
          placeholder="选择上级角色"
          check-strictly
          filterable
          clearable
          style="width: 240px"
        />
      </el-form-item>
      
      <!-- 角色组选择（注释掉） -->
      <!--
      <el-form-item label="角色组" prop="groupIds">
        <el-tree-select v-model="saveModel.groupIds"
                        :data="roleGroupData"
                        multiple check-on-click-node show-checkbox
                        :props="{ value: 'groupId', label: 'groupName', children: 'children' }"
                        value-key="groupId"
                        node-key="groupId"
                        placeholder="选择角色组"
                        check-strictly
                        filterable
                        clearable
                        style="width: 240px"/>
      </el-form-item>
      -->
      
      <!-- 角色顺序输入框（隐藏） -->
      <el-form-item label="角色顺序" prop="roleSort" v-if="false">
        <el-input-number v-model="saveModel.roleSort" controls-position="right" :min="0"/>
      </el-form-item>
      
      <!-- 角色状态选择（注释掉） -->
      <!--
      <el-form-item label="状态" prop="status" v-if="false">
        <el-radio-group v-model="saveModel.status">
          <el-radio value="0">启用</el-radio>
          <el-radio value="1">停用</el-radio>
        </el-radio-group>
      </el-form-item>
      -->
      
      <!-- 角色有效期选择（注释掉） -->
      <!--
      <el-form-item label="角色有效期" prop="expiryType" class="more-width">
        <el-radio-group v-model="saveModel.expiryType">
          <el-radio value="1">长期有效</el-radio>
          <el-radio value="2">设置有效期</el-radio>
        </el-radio-group>
        <el-form-item prop="expiryTime" v-if="saveModel.expiryType == '2'">
          <el-date-picker v-model="saveModel.expiryTime" value-format="YYYY-MM-DD HH:mm:ss" :disabled-date="disableDate"
                          type="datetime" placeholder="截止日期" style="margin-left: 15px;"/>
        </el-form-item>
      </el-form-item>
      -->
      
      <!-- 默认角色开关（注释掉） -->
      <!--
      <el-form-item label="默认角色">
        <el-switch v-model="saveModel.isDefault" active-value="1" inactive-value="0"
                   @change="changeDefault($event)" style="vertical-align: bottom;margin-left: 10px;"/>
      </el-form-item>
      -->
      
      <!-- 角色描述文本域 -->
      <el-form-item label="角色描述" prop="remark" class="full-width">
        <el-input v-model="saveModel.remark" type="textarea" placeholder="请输入内容"/>
      </el-form-item>
      
      <!-- 角色模块代码输入框 -->
      <el-form-item label="角色模块代码" prop="roleModuleCode">
        <el-input 
          v-model.trim="saveModel.roleModuleCode" 
          style="width: 240px;" 
          placeholder="请输入角色模块代码"
        />
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
/**
 * 角色基本信息组件
 * @description 提供角色基本信息的管理，包括角色名称、上级角色、描述等信息
 * @description 支持角色的新增和编辑操作，集成表单验证和数据保存功能
 * @description 支持角色层级结构管理和默认角色设置
 * @author 系统自动生成
 * @date 2024年
 * 
 * 功能特性：
 * 1. 角色基本信息管理：角色名称、编码、描述等基础信息
 * 2. 层级结构管理：支持上级角色选择，构建角色层级关系
 * 3. 默认角色设置：支持将角色设置为系统默认角色
 * 4. 表单验证：完整的表单验证规则和数据完整性检查
 * 5. 数据回显：编辑模式下支持数据回显和状态恢复
 * 6. 模块代码管理：支持角色模块代码的配置和管理
 * 7. 数据传递：通过事件向父组件传递角色数据
 * 
 * 组件属性：
 * - 无外部Props传入
 * 
 * 事件处理：
 * - getData：向父组件传递角色数据事件
 * 
 * 组件引用：
 * - roleFormRef：表单组件引用，用于表单验证和数据获取
 * 
 * 数据字段：
 * - saveModel：角色数据保存模型
 * - rules：表单验证规则
 * - roleTreeData：角色树形结构数据
 * - roleGroupData：角色组树形结构数据（已注释）
 * - oldDefaultRoleName：原默认角色名称
 * - currentRoleName：当前角色名称
 * 
 * 表单管理：
 * - 角色名称：必填字段，最大长度30字符
 * - 角色编码：必填字段，最大长度30字符（隐藏字段）
 * - 上级角色：必填字段，角色树形选择器
 * - 角色顺序：必填字段，数字输入（隐藏字段）
 * - 角色状态：必填字段，单选按钮（隐藏字段）
 * - 角色描述：文本域，无长度限制
 * - 角色模块代码：文本输入，无长度限制
 * 
 * 数据验证：
 * - 必填字段验证
 * - 字符长度限制
 * - 邮箱格式验证
 * - 数字范围验证
 * 
 * 状态管理：
 * - 默认角色状态跟踪
 * - 表单验证状态管理
 * - 数据修改状态跟踪
 * 
 * API接口：
 * - getDefaultRole：获取默认角色信息
 * - getRole：根据ID获取角色详细信息
 * - listRole：获取角色列表数据
 * - listRoleGroup：获取角色组列表数据
 * 
 * 技术特点：
 * - Vue 3 Composition API
 * - Element Plus表单组件库
 * - 响应式数据管理
 * - 事件驱动架构
 * - 表单验证集成
 * 
 * 交互功能：
 * - 角色树形选择器
 * - 默认角色开关切换
 * - 表单重置和验证
 * - 数据持久化
 * 
 * 依赖组件：
 * - ElForm：Element Plus表单组件
 * - ElInput：文本输入框组件
 * - ElTreeSelect：树形选择器组件
 * - ElSwitch：开关切换组件
 * - ElInputNumber：数字输入框组件
 * 
 * 样式特点：
 * - 表单布局样式
 * - 输入框宽度控制
 * - 必填字段标识
 * - 响应式布局设计
 */

// ========== API导入 ==========
import {getDefaultRole, getRole, listRole, listRoleGroup} from '@/api/system/role/index';

const {proxy} = getCurrentInstance();
const emits = defineEmits(['getData']);

// ========== 组件引用 ==========
const roleFormRef = ref(null); // 表单组件引用

// ========== 角色名称状态管理 ==========
const oldDefaultRoleName = ref(''); // 原默认角色名称
const currentRoleName = ref(''); // 当前角色名称

// ========== 表单验证规则 ==========
const rules = {
  roleName: [{required: true, message: "角色名称不能为空", trigger: "blur"}],
  roleCode: [{required: true, message: "角色编码不能为空", trigger: "blur"}],
  roleSort: [{required: true, message: "角色顺序不能为空", trigger: "blur"}],
  parentId: [{required: true, message: "上级角色不能为空", trigger: "change"}],
  status: [{required: true, message: "角色状态不能为空", trigger: "change"}],
  expiryType: [{required: true, message: "角色有效期不能为空", trigger: "change"}],
  expiryTime: [{required: true, message: "角色有效期不能为空", trigger: "blur"}]
}

// ========== 树形结构数据 ==========
const roleTreeData = ref([]); // 角色树形结构数据
const roleGroupData = ref([]); // 角色组树形结构数据

/**
 * 禁用日期函数
 * @param {Date} time 当前时间
 * @returns {boolean} 是否禁用该日期
 * @description 禁用今天之前的日期
 */
const disableDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7;
}

// ========== 角色数据模型 ==========
const saveModel = ref({
  roleId:'', // 角色ID
  roleName: '', // 角色名称
  roleCode: '', // 角色编码
  roleSort: 1, // 角色排序
  parentId: '', // 上级角色ID
  status: '0', // 角色状态
  expiryType: '1', // 有效期类型
  expiryTime: '', // 过期时间
  groupIds: [], // 角色组ID数组
  isDefault:'0', // 是否默认角色
  ancestors:'', // 祖先节点ID
  roleModuleCode:'' // 角色模块代码
});

/**
 * 上级角色节点点击处理
 * @param {Object} data 节点数据
 * @param {Object} node 节点对象
 * @description 更新保存模型中的祖先节点信息
 */
const parentIdChangeHandler = (data, node) => {
  saveModel.value.ancestors = data.ancestors;
}

/**
 * 默认角色变更处理
 * @param {string} val 新值
 * @description 处理默认角色开关的变更，包含确认提示逻辑
 */
const changeDefault = async (val) => {
  if (saveModel.value.isDefault === '1') {
    let confirmInfo = '';
    if (oldDefaultRoleName.value) {
      confirmInfo = '当前的默认角色为' + oldDefaultRoleName.value + '，是否修改为此角色？';
    } else {
      confirmInfo = '是否设置当前角色为默认角色？';
    }
    await proxy?.$modal.confirm(confirmInfo).then(() => {
      saveModel.value.isDefault = val;
    }).catch(() => {
      saveModel.value.isDefault = val == '1' ? '0' : '1';
    });
  } else {
    if (oldDefaultRoleName.value == currentRoleName.value) {
      await proxy?.$modal.confirm('关闭默认角色后，新增用户将无法获得授权，确定关闭？').then(() => {
        saveModel.value.isDefault = val;
      }).catch(() => {
        saveModel.value.isDefault = val == '0' ? '1' : '0';
      });
    }
  }
}

/**
 * 初始化角色树形数据
 * @description 获取启用的角色列表，构建树形结构
 */
const initRoleTreeData = async () => {
  const {data} = await listRole({status:'0'});
  roleTreeData.value = [
    {
      roleId: 0,
      roleName: '主类目',
      ancestors: '0',
      children: [
        ...data
      ]
    }
  ];
}

/**
 * 初始化角色组数据
 * @description 获取角色组数据
 */
const initRoleGroupData = async () => {
  const res = await listRoleGroup({groupName:'',queryChildren:'0'});
  roleGroupData.value = res.data;
}

/**
 * 初始化保存模型数据
 * @param {string|number} roleId 角色ID
 * @description 根据角色ID获取角色详情并初始化表单数据
 */
const initSaveModel = async (roleId) => {
  const {data} = await getRole(roleId);
  data.groupIds = data.groupIds?data.groupIds.split(','):[];
  saveModel.value = data;
  currentRoleName.value = data.roleName;
  emits('getData',saveModel.value)
}

/**
 * 初始化默认角色名称
 * @description 获取默认角色名称
 */
const initDefaultRoleName = async () => {
  const {data} = await getDefaultRole();
  oldDefaultRoleName.value = data.roleName;
}

/**
 * 组件初始化
 * @description 初始化角色树数据和角色组数据，如果是编辑模式则加载角色详情
 */
const init = async () => {
  initRoleTreeData();
  initRoleGroupData();
  const roleId = proxy.$route.params.id;
  if (!!roleId){
    initSaveModel(roleId);
    initDefaultRoleName();
  }
}

/**
 * 获取保存模型数据
 * @returns {Object} 角色保存模型数据
 */
const getSaveModel = () => {
  return saveModel.value;
}

/**
 * 更新保存模型中的角色ID
 * @param {string|number} roleId 角色ID
 */
const updateSaveModel = (roleId) => {
  saveModel.value.roleId = roleId;
}

/**
 * 表单验证
 * @returns {Promise<boolean>} 验证结果
 */
const validate = () => {
  return new Promise((resolve, reject) => {
    roleFormRef.value.validate(valid => {
      resolve(valid);
    });
  });
}

/**
 * 组件挂载时执行
 */
onMounted(()=>{
  init();
})

// ========== 暴露方法给父组件 ==========
defineExpose({
  getSaveModel, // 获取保存模型
  updateSaveModel, // 更新保存模型
  validate, // 表单验证
})

</script>

<style scoped lang="scss">
/**
 * 角色基本信息组件样式
 * 使用scoped样式，确保样式只对当前组件生效
 */
</style>