<template>
  <div v-if="nextTickVisible">
    <template v-if="ifCollect == '0'">
      <el-tooltip :content="`${getLangLabel('DATA-MARKET-0032')}`">
        <img src="../../../assets/images/tianhe/u397.svg" width="16" height="16" @click="collectChange"/>
      </el-tooltip>
    </template>
    <template v-else>
      <el-tooltip :content="`${getLangLabel('DATA-MARKET-0033')}`">
        <img src="../../../assets/images/tianhe/u164.svg" width="16" height="16" @click="collectChange"/>
      </el-tooltip>
    </template>
  </div>
</template>
<script setup>
// 导入语言工具
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
// 导入Vue核心API
import { ref, watch, nextTick } from 'vue';

/**
 * 定义组件属性
 */
const props = defineProps({
  ifCollect: {
    type: String,
    default: '0' // 是否收藏，'0'表示未收藏，'1'表示已收藏
  },
  id:{
    type: String,
    default:'' // 收藏对象的ID
  },
  type:{
    type: String,
    default:'' // 收藏对象的类型
  }
});

// 定义响应式数据
const nextTickVisible = ref(true) // 控制组件可见性，用于触发重新渲染

/**
 * 监听收藏状态变化
 * 当收藏状态改变时，通过重新渲染组件来更新UI
 */
watch(() => props.ifCollect,()=>{
  nextTickVisible.value = false;
  nextTick(()=>{
    nextTickVisible.value = true;
  })
})

// 定义事件
const emit = defineEmits(['collectChange'])

/**
 * 收藏状态变更函数
 * 触发父组件的collectChange事件
 */
const collectChange = ()=>{
  emit("collectChange",{ifCollect:props.ifCollect,id:props.id,type:props.type})
}
</script>
