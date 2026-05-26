<template>
  <div :class="{ unmover: cardData.zoneId?.includes('temp') }">
    <!-- 知识卡片主容器 - 包含知识项的展示和操作功能 -->
    <div class="knowledge-card">
      <!-- 第一列：拖拽控制区 - 包含拖拽图标和序号显示 -->
      <div class="item frist">
        <!-- 拖拽控制图标 - 支持拖拽排序功能 -->
        <div class="mover">
          <svg-icon icon-class="drag-drop" class="svg" />
        </div>
        <!-- 序号显示 - 显示知识项的排序编号 -->
        <span>{{ props.num }}</span>
      </div>
      
      <!-- 第二列：知识标题显示区 - 显示知识项的标题信息 -->
      <div class="item second">
        <dl>
          <dt>知识标题</dt>
          <dd>
            <!-- 标题文本显示 - 支持悬停提示完整内容 -->
            <el-tooltip :content="props.cardData.name || '-'" placement="bottom">
              {{ props.cardData.name || '-' }}
            </el-tooltip>
          </dd>
        </dl>
      </div>
      
      <!-- 第三列：知识链接显示区 - 显示知识项的链接地址 -->
      <div class="item third">
        <dl>
          <dt>知识链接</dt>
          <dd>
            <!-- 链接地址显示 - 支持悬停提示完整链接 -->
            <el-tooltip :content="props.cardData.redirectUrl || '-'" placement="bottom">
              {{ props.cardData.redirectUrl || '-' }}
            </el-tooltip>
          </dd>
        </dl>
      </div>
      
      <!-- 第四列：知识类型显示区 - 显示知识项的分类标签 -->
      <div class="item forth">
        <dl>
          <dt>知识类型</dt>
          <dd>
            <!-- 类型标签 - 根据知识类型显示不同颜色 -->
            <span :class="['badge-text', bgColor]">
              {{ knowledgeType }}
            </span>
          </dd>
        </dl>
      </div>
      
      <!-- 第五列：状态控制区 - 显示知识项的启用/停用状态 -->
      <div class="item fifth">
        <dl>
          <dt>状态</dt>
          <dd>
            <!-- 状态文本显示 - 显示当前启停状态 -->
            <span class="switch-text">
              {{ switchFlag ? '启用' : '停用' }}
            </span>
            <!-- 状态切换开关 - 控制知识项的启停状态 -->
            <el-switch v-model="switchFlag" size="small" :disabled="cardData.zoneId?.includes('temp')" @change="onChangeSwitch"></el-switch>
          </dd>
        </dl>
      </div>
      
      <!-- 第六列：操作按钮区 - 包含编辑和删除操作 -->
      <div class="item sixth">
        <!-- 编辑/配置按钮 - 根据知识项状态显示不同文本 -->
        <el-button plain type="primary" icon="edit" @click="onEdit"> 
          {{ cardData.zoneId?.includes('temp') ? '新增' : '配置' }} 
        </el-button>
        <!-- 删除按钮（暂时注释）- 用于删除知识项 -->
        <!-- <el-button plain type="danger" icon="delete" :disabled="switchFlag || cardData.zoneId?.includes('temp')" @click="onClickDelete">
          删除
        </el-button> -->
      </div>
    </div>

    <!-- 编辑知识项弹窗 - 用于新增或编辑知识项信息 -->
    <el-dialog
      append-to-body
      v-model="editVisible"
      :title="cardData.zoneId?.includes('temp') ? '新增共享知识' : '配置共享知识'"
      destroy-on-close
      width="480"
    >
      <!-- 知识项编辑表单 - 包含标题、链接、排序字段 -->
      <el-form :model="formData" :rules="formRules" ref="editFormRef" label-position="top">
        <!-- 知识标题输入字段 -->
        <el-form-item label="知识标题" prop="name">
          <el-input v-model="formData.name" placeholder="请输入共享知识标题" />
        </el-form-item>
        <!-- 知识链接输入字段 -->
        <el-form-item label="知识链接" prop="redirectUrl">
          <el-input v-model="formData.redirectUrl" placeholder="请输入共享知识链接" type="textarea" :rows="2" />
        </el-form-item>
        <!-- 排序顺序输入字段 -->
        <el-form-item label="知识专区展示顺序" prop="orderNum">
          <el-input-number v-model="formData.orderNum" :min="1" :max="computeMax()" controls-position="right" />
        </el-form-item>
      </el-form>

      <!-- 弹窗底部操作区 - 包含取消和确认按钮 -->
      <template #footer>
        <span class="dialog-footer">
          <!-- 取消按钮 - 关闭弹窗不保存修改 -->
          <el-button @click="onCancel">取消</el-button>
          <!-- 确认保存按钮 - 保存知识项修改 -->
          <el-button type="primary" @click="onSave"> 确认 </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// ================ Vue 核心导入区域 ================
// 导入Vue类型定义 - 用于Props类型约束
import { PropType } from 'vue';

// ================ Element Plus导入区域 ================
// 导入Element Plus类型定义 - 用于表单验证规则
import { ElForm, FormRules } from 'element-plus';

// ================ API导入区域 ================
// 导入知识管理API函数 - 用于新增和编辑知识项
import { addKnowledge, editKnowledge } from '@/api/knowledge/index';

// ================ 类型定义导入区域 ================
// 导入知识项VO类型定义 - 用于数据结构类型约束
import { knowVO } from "@/api/knowledge/types";

// ================ Props定义区域 ================
// 知识卡片数据 - 传入的知识项完整数据对象
const props = defineProps({
  cardData: {
    type: Object as PropType<knowVO>,
    default: () => {
      return {
        zoneId: '',
        zoneType: '1',
        name: '',
        redirectUrl: '',
        knowledgeType: '1',
        status: '0',
        orderNum: 1,
        createDept: '',
        createBy: '',
        createTime: ''
      }
    }
  },
  // 最大长度限制 - 用于控制排序输入的最大值
  maxLen: {
    type: Number,
    default: () => {
      return 0;
    }
  },
  // 序号 - 显示知识项的排序编号
  num: {
    type: Number,
    default: () => {
      return 1;
    }
  },
  // 背景颜色类名 - 用于标识知识类型的颜色样式
  bgColor: {
    type: String,
    dafault: () => {
      return 'blue'
    }
  },
  // 知识类型名称 - 显示知识项的分类名称
  knowledgeType: {
    type: String,
    dafault: () => {
      return '流程制度'
    }
  },
});

// ================ 事件定义区域 ================
// 刷新事件 - 通知父组件刷新知识列表
const emit = defineEmits(['onFresh'])

// ================ 响应式数据定义区域 ================
// 编辑弹窗显示状态 - 控制编辑弹窗的显示/隐藏
const editVisible = ref(false); // 编辑弹窗

// 表单引用对象 - 用于访问表单验证方法
const editFormRef = ref(ElForm);

// 编辑表单数据 - 存储当前编辑的知识项数据
const formData = ref<knowVO>({
  name: '',
  redirectUrl: '',
  orderNum: 1
});

// 表单验证规则 - 定义各字段的验证规则
const formRules: FormRules = {
  // 知识标题必填验证
  name: [{ required: true, trigger: "blur", message: '请输入共享知识标题' }],
  // 知识链接必填验证
  redirectUrl: [{ required: true, trigger: "blur", message: '请输入共享知识链接' }]
};

// ================ 计算属性区域 ================
// 计算排序最大值 - 根据当前知识项状态计算排序输入的最大值
const computeMax = () => {
  // 如果是临时新增项，最大值为当前列表长度+1
  if (props.cardData.zoneId?.includes('temp')) {
    return props.maxLen + 1;
  } else {
    // 如果是已有项，最大值为5或当前列表长度中的较小值
    const max = props.maxLen < 5 ? props.maxLen : 5;
    return max;
  }
};

// ================ 状态切换函数区域 ================
// 状态切换处理函数 - 响应开关状态变化事件
const onChangeSwitch = async (val: boolean | string | number) => {
  // 构建状态更新参数 - 切换status字段值
  const params: knowVO = {
    ...props.cardData,
    status: val ? '0' : '1' // 启用状态对应'0'，停用状态对应'1'
  };
  
  // 调用API更新知识项状态
  await editKnowledge(params).then(() => {
    // 状态更新成功时显示提示消息
    ElMessage({ message: '状态更新成功', type: 'success' });
    // 通知父组件刷新知识列表
    emit('onFresh');
  });
};

// ================ 删除操作函数区域 ================
// 删除知识项函数（暂时注释）- 用于删除知识项
// const onClickDelete = async () => {
//   // 显示确认删除对话框
//   await proxy?.$modal.confirm('确认删除该知识运营专题吗');
//   // 调用API删除知识项
//   await deleteKnowledge(props.cardData.zoneId);
//   // 通知父组件刷新知识列表
//   emit('onFresh');
// };

// ================ 编辑操作函数区域 ================
// 打开编辑弹窗函数 - 准备编辑当前知识项
const onEdit = () => {
  // 将当前知识项数据复制到表单中
  formData.value = props.cardData;
  // 显示编辑弹窗
  editVisible.value = true;
};

// 取消编辑函数 - 重置表单并关闭弹窗
const onCancel = () => {
  // 重置表单字段到初始状态
  editFormRef.value.resetFields();
  // 关闭编辑弹窗
  editVisible.value = false;
};

// ================ 保存操作函数区域 ================
// 确认保存编辑函数 - 表单验证通过后保存知识项修改
const onSave = () => {
  // 执行表单验证
  editFormRef.value.validate(async (valid: any) => {
    if (valid) {
      // 构建保存参数
      const params: knowVO = {
        ...props.cardData,
        ...formData.value
      };
      if (props.cardData.zoneId?.includes('temp')) {
        params.zoneId = '';
        await addKnowledge(params).then(() => {
          ElMessage({ message: '新增成功', type: 'success' });
        });
      } else {
        await editKnowledge(params).then(() => {
          ElMessage({ message: '修改成功', type: 'success' });
        });
      };
      emit('onFresh');
      onCancel();
    };
  })
}; // 表单验证回调函数，valid: 表单验证是否通过

// 监控 status 的值，0: 开启，1: 关闭
const switchFlag = computed(() => {
  if (props.cardData.status === '0') {
    return true;
  } else {
    return false;
  };
});
</script>

<style scoped lang="scss">
.knowledge-card {
  height: 94px;
  background: linear-gradient(rgb(244, 245, 248), rgb(255, 255, 255) 31%, rgb(255, 255, 255));
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  border: 2px solid #fff;
  border-radius: 5px;
  padding-right: 15px;

  .item {
    height: 100%;
    padding: 0px 10px;

    dl {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      justify-content: space-evenly;
      margin: 0px 20px;
    }

    dd {
      width: 100%;
      font-size: 14px;
      font-weight: 400;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #333;
      margin: 0px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .frist {
    width: 8%;
    height: 50%;
    display: flex;
    align-items: center;
    justify-content: space-around;
    border-right: 1px solid #dde5ed;
    padding: 0 15px 0 0;

    .svg {
      height: 24px;
      width: 24px;
      opacity: 0.6;
    }

    span {
      font-size: 28px;
      color: #999
    }
  }

  .second {
    width: 22%;
  }

  .third {
    width: 28%;
  }

  .forth {
    width: 14%;
    dd {
      overflow: unset;
    }
  }

  .fifth {
    width: 11%;
  }

  .sixth {
    display: flex;
    align-items: center;

    .el-button--primary.is-plain {
      --el-button-bg-color: rgba(255, 255, 255, 0) !important;
    }

    .el-button--danger.is-plain {
      --el-button-bg-color: rgba(255, 255, 255, 0) !important;
    }
  }

  .switch-text {
    font-size: 12px;
    color: #262626;
    margin-right: 8px;
  }

  .badge-text {
    font-size: 12px;
    color: #fff;
    padding: 3px 8px;
    border-radius: 0px 5px 5px 5px;
  }

  .blue {
    background-color: #1e62ff;
  }

  .orange {
    background-color: #ff7b00;
  }

  .green {
    background-color: #00ba03;
  }

}
</style>
