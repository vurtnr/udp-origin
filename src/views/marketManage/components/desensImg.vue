<template>
  <!-- 脱敏图片上传组件容器 -->
  <div class="add-market lang-from-con"> 
    <div class="add-market-content"> 
      <!-- Element Plus表单组件 -->
      <el-form :model="formData" ref="childFormRef">
        <!-- 完整宽度的上传表单项（必填项） -->
        <el-form-item class="full-width upload" required>
          <!-- 自定义图片上传组件（支持PC和移动端图片上传） -->
          <upload-component2 
            ref="upLoadRef2"                                      
            @updatePcImgId="handPcImgIdValue2"                      
            @updateAppImgId="handAppImgIdValue2"                   
          ></upload-component2>
          <!-- 上传组件实例对象，用于调试 -->
          <!--{{upLoadRef2}}-->
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">

// 导入自定义的图片上传组件，支持PC和移动端图片上传
import UploadComponent2 from '@/components/PcMobileImageUpload2/index.vue';

// 导入Element Plus表单组件类型定义
import { ElForm } from 'element-plus';

// ============================== 组件属性定义 ==============================
/**
 * 组件接收的Props参数
 * 功能：定义组件的属性接口，用于父子组件间的数据传递
 */
const props = defineProps({
  /**
   * 表单数据对象
   * 类型：对象
   * 默认值：空对象
   * 说明：包含脱敏图片上传相关的表单字段
   */
  formData: {
    type: Object,                      // 数据类型为对象
    default: () => {                   // 默认值为空对象
      return {}
    }
  },
  
  /**
   * 语言标识
   * 类型：字符串
   * 默认值：空字符串
   * 说明：用于多语言支持的当前语言标识
   */
  lang: {
    type: String,                      // 数据类型为字符串
    default: ''                       // 默认值为空字符串
  },
  
  /**
   * 表单数据键值
   * 类型：数字
   * 默认值：null
   * 说明：用于区分不同表单实例的标识
   */
  formDataKey: {
    type: Number,                      // 数据类型为数字
    default: null                     // 默认值为null
  },
  
  /**
   * 表单验证规则
   * 类型：对象
   * 默认值：空对象
   * 说明：Element Plus表单验证规则配置
   */
  childFormRules: {
    type: Object,                      // 数据类型为对象
    default: () => {                   // 默认值为空对象
      return {}
    }
  },
});

// 预览禁用状态，标识是否禁用预览功能
const isDisabledPreview = ref(true);   // Boolean - 是否禁用预览功能

// 上传组件引用对象，用于访问上传组件的实例和方法
let upLoadRef2 = ref<any>(null);       // any - 上传组件的引用实例

// 将props中的formData转换为响应式数据
const {formData}=toRefs(props);        // 响应式的表单数据对象

// ============================== 事件处理函数 ==============================
/**
 * PC端图片ID值更新处理函数
 * @param {any} value - 图片ID值
 * @param {any} list - 图片列表数据
 * 功能：处理PC端图片上传后的ID更新和列表同步
 */
const handPcImgIdValue2 = (value: any,list: any) => { // any - value: 图片ID, list: 图片列表
  
  // 调试日志：输出图片列表和值信息
  console.log(list, 'value','添加图片返回来的item====');
  
  // 添加到对应的表单数据里面呀 -------
  
  // 更新PC端脱敏图片ID
  formData.value.dszImgId = value;     // 设置脱敏图片ID
  // 更新PC端图片文件列表
  formData.value.dszFileListPc = list; // 设置脱敏文件列表
  
  // 调试日志：输出更新后的图片ID
  console.log(formData.value.dszImgId, 'formData.vaule.dszImgId');
};

/**
 * 移动端图片ID值更新处理函数
 * @param {any} value - 图片ID值
 * @param {any} list - 图片列表数据
 * 功能：处理移动端图片上传后的ID更新和列表同步
 */
const handAppImgIdValue2 = (value: any,list:any) => { // any - value: 图片ID, list: 图片列表
  
  // 更新移动端脱敏图片ID
  formData.value.appDszImgId = value;  // 设置移动端脱敏图片ID
  // 更新移动端图片文件列表
  formData.value.dszAppFileList = list; // 设置移动端脱敏文件列表
};

/**
 * 获取详细图片信息函数
 * @param {any} newVal - 新的表单数据对象
 * 功能：根据表单数据初始化上传组件的图片列表
 * 说明：用于编辑模式下的数据回填和显示
 */
const getDetailInfoImg2=(newVal:any)=>{ // any - newVal: 表单数据对象
  
  // 调试日志：输出跳转过来的内容
  console.log('跳转过来的内容---',newVal);
  
  // 清空现有的图片列表
  upLoadRef2.value.dszAppFileList.length = 0;    // 清空移动端图片列表
  upLoadRef2.value.dszFileListPc.length = 0;     // 清空PC端图片列表
  
  // 填充移动端图片列表（如果有数据）
  newVal.dszAppFileList && upLoadRef2.value.dszAppFileList.push({
    url: newVal.dszAppFileList[0].fileUrl        // 添加图片URL
  });
  
  // 填充PC端图片列表（如果有数据）
  newVal.dszFileListPc && upLoadRef2.value.dszFileListPc.push({
    url: newVal.dszFileListPc[0].fileUrl         // 添加图片URL
  });
  
  // 控制移动端上传按钮显示状态（达到最大数量时隐藏）
  upLoadRef2.value.hideUploadBtnApp = upLoadRef2.value.dszAppFileList.length >= 1;
  // 控制PC端上传按钮显示状态（达到最大数量时隐藏）
  upLoadRef2.value.hideUploadBtnPc = upLoadRef2.value.dszFileListPc.length >= 1;
};

// ============================== 响应式监听 ==============================
/**
 * 监听formData变化
 * 功能：当父组件传入的formData发生变化时，更新本地数据并重新初始化图片信息
 * 说明：确保组件能够响应父组件的数据变化
 */
watch(()=>formData.value,(newVal,oldVal)=>{
  // 更新本地formData值
  formData.value=newVal;
  // 重新获取详细图片信息
  getDetailInfoImg2(newVal);
});

/**
 * 监听formData对象深层变化
 * 功能：深度监听formData对象的属性变化，立即设置预览禁用状态
 * 说明：用于处理复杂的对象属性变化检测
 */
watch(formData, ()=>{
  // 设置预览禁用状态为true
  isDisabledPreview.value = true;
}, { immediate: true, deep: true }); // 立即执行一次，并深度监听

// ============================== 生命周期钩子 ==============================
/**
 * 组件挂载完成后的回调函数
 * 功能：在DOM元素渲染完成后，初始化图片信息
 * 说明：确保DOM元素已创建后再执行初始化操作
 */
onMounted(() => {
  // 使用nextTick确保DOM更新完成后再执行
  nextTick(()=>{
    // 初始化图片信息
    getDetailInfoImg2(formData.value);
  });
});
</script>

<style lang="scss">
.lang-from-con{
  // 多语言表单容器左偏移，用于表单布局对齐
  margin-left: -120px;
  
  // 表单标签样式设置
  .el-form-item__label{
    width: 120px;                      // 设置标签宽度为120px
  }
  
  // 表单项样式设置
  .el-form-item{
    margin-bottom: 20px;               // 设置表单项下边距为20px
  }
}
</style>