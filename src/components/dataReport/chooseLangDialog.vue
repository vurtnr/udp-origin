<template>
  <!-- 语言选择对话框组件 -->
  <el-dialog
    :title="getLangLabel('DATA-COMMON-0016')"
    class="publish-dialog"
    v-model="dialogVisible"
    @close="close"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <!-- 语言选择区域 -->
    <div v-loading="loadingLang">
      <el-radio-group v-model="langVal">
        <el-radio
          v-for="item in langList"
          :value="item.langType"
          :key="item.langType"
          @change="(value:any)=>chooseLang(value,item)" 
          >{{item.langText}}</el-radio
        >
      </el-radio-group>
    </div>
    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="close">{{getLangLabel('WB-INDEX-RP-0017')}}</el-button>
        <el-button type="primary" @click="jumpReport">{{getLangLabel('WB-INDEX-RP-0023')}}</el-button>
      </div>
    </template>
  </el-dialog>
</template>
<script setup lang="ts">
import useLanguage from "../../configs/language";
import {computed, ref, watch, onMounted} from "vue";
import {useRoute} from "vue-router";
import {listCycleLang,listIndexLangType} from "@/api/login";
import {decrypt} from "@/utils/jsencrypt";

const route = useRoute();
const { getLangLabel } = useLanguage();

// 语言加载状态
const loadingLang=ref(false)

// 定义组件事件
const emit = defineEmits(["cancel","chooseLangType"]);


/*
 * 语言选择对话框组件 props
 * 1. dialogVisible: 对话框可见性
 * 2. pageType: 页面类型
 * 3. langConfigId: 语言配置ID
 */
const props = defineProps({
  /**
   * 对话框可见性
   */
  dialogVisible: {
    type: Boolean,
    default: false
  },
  /**
   * 页面类型
   */
  pageType:{
    type: String,
    default: ''
  },
  /**
   * 语言配置ID
   */
  langConfigId:{
    type: String,
    default: ''
  },
})

/**
 * 选择的语言类型值
 */
const langVal=ref('');

/**
 * 语言列表数组
 * @type {Array} - 每个元素包含langType和langText属性
 */
const langList=ref<any>([]);

/**
 * 当前选择的语言对象
 */
const currentLang=ref({});

/**
 * 计算属性：对话框可见性
 */
const dialogVisible=computed(()=>props.dialogVisible);

/**
 * 计算属性：页面类型
 */
const pageType=computed(()=>props.pageType);

/**
 * 关闭对话框方法
 */
const close = () => {
  langVal.value='';
  emit('cancel',false)
}

/**
 * 解密后的路由参数对象
 */
let decryptRoute:any = null;

/**
 * 获取解密后的路由参数
 * @returns {Object} - 解密后的路由参数对象，包含langConfigId和reportId等属性
 */
const getDecryptRouteParam = () => {
  try{
    if(decryptRoute==null){
      const {p} = route.query;
      decryptRoute = JSON.parse(decrypt(p));
      console.log('decryptRoute----',decryptRoute)
    }
    return decryptRoute;
  }catch (e){
    return route.query;
  }
}

/**
 * 获取所有语言列表
 */
const getAllLanges=async()=>{
  const {langConfigId,reportId}=getDecryptRouteParam();
  loadingLang.value=true;
  const params={
    langConfigId:pageType.value==='indexCard'?props.langConfigId:langConfigId,
    reportId
  }

  // 根据页面类型获取不同的语言列表
  if(pageType.value==='indexCard'){
    const res=await listIndexLangType(params)
    if(res.code==200){
      loadingLang.value=false;
      langList.value=res.data;
      langVal.value = langList.value[0]?.langType;
      currentLang.value=langList.value[0];
    }
  }
  else{
    const res=await listCycleLang(params)
    if(res.code==200){
      loadingLang.value=false;
      langList.value=res.data;
      langVal.value = langList.value[0]?.langType;
    }
  }
}

/**
 * 选择语言的内容
 * @param {any} val - 选中的语言类型值
 * @param {any} item - 语言项对象，包含langType和langText属性
 */
const chooseLang=(val:any,item:any)=>{
  console.log('获取到的信息呀---',item)
  currentLang.value=item;
}

/**
 * 跳转报告方法
 */
const jumpReport=()=>{
  emit('chooseLangType',currentLang.value)
}

/**
 * 监听对话框可见性变化，当对话框打开时获取语言列表
 */
watch(()=>dialogVisible.value,(newVal)=>{
  if(newVal){
    getAllLanges()
  }
})

/**
 * 组件挂载时的生命周期钩子
 */
onMounted(()=>{
  //getAllLanges()
})
</script>
