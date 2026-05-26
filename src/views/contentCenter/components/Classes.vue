<template>
  <!-- 资产类型组件 -->
  <div class="assets-type panel-highlight">
    <!-- 资产类型列表 -->
    <ul class="assets-type__group">
      <li
        v-for="item in dataSource"
        :class="['assets-type__item', {'is-actived': curId === item.id}]"
        :key="item.id"
        @click="checkAssetsClasses(item.id)"
      >
        <!-- 类型名称，数据服务类型显示箭头 -->
        <span>{{ (item.id === GroupIdEnums.DATA_SERVICE) ? `${item.name}&gt;` : `${item.name}` }}</span>
        <!-- <strong>{{ countFormat(item.count) }}</strong> -->
      </li>
    </ul>
    <!-- 插槽，用于插入其他内容 -->
    <slot></slot>
  </div>
</template>

<script setup>
// 导入组件和模块
import { useRouter } from 'vue-router';
import { GroupIdEnums } from '@/enums/AssetsClassesEnum'; // 资产类型枚举

// 获取路由实例
const router = useRouter();

// 定义组件事件
const emits = defineEmits(['checkAssetsClasses']);

// 定义组件属性
const props = defineProps({
  dataSource: {
    type: Array,
    default: () => [] // 类型数据源数组，包含类型信息
  },
  curId: {
    default: 0 // 当前选中的类型ID
  }
});

// 千分符格式化（已注释）
// const countFormat = (total) =>{
//   var str = total + '';
//   return str.split("").reverse().reduce((prev, next, index) => {
//     return ((index % 3) ? next : (next + ',')) + prev;
//   })
// }

/**
 * 选择资产类型
 * @param {String} classesId - 类型ID
 */
const checkAssetsClasses = (classesId) => {
  // 如果是数据服务类型，跳转到数据服务市场
  if (classesId === GroupIdEnums.DATA_SERVICE) {
    // ElMessage({
    //   type: 'success',
    //   message:'数据服务建设中……'
    // })
    router.push({ path: '/service/market' });
    return;
  }
  // 触发类型选择事件
  emits('checkAssetsClasses', classesId);
};

// 暴露组件方法
defineExpose({
  checkAssetsClasses // 选择类型方法
});
</script>
<style lang="scss" scoped>
// 资产类型组件样式
.assets-type {
  margin-bottom: 16px;
  
  // 类型列表容器样式
  &__group {
    margin: 0;
    padding: 0;
    display: flex;
    justify-content: space-between;
  }
  
  // 类型项样式
  &__item {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 46px;
    margin: 0 8px;
    padding: 0 10px;
    list-style: none;
    cursor: pointer;
    border-width: 1px;
    border-radius: 4px;
    border-style: solid;
    border-color: #e5e5e6;
    background-color: #fff;
    white-space: nowrap;
    font-size: 14px;
    
    // 类型数量样式
    > strong {
      font-weight: 500;
      margin-left: auto;
      padding-left: 6px;
    }
    
    // 鼠标悬停效果
    &:hover {
      > span {
        color: #1e62ff;
      }
    }
    
    // 选中状态样式
    &.is-actived {
      > span {
        color: #1e62ff;
      }
      border-color: #1e62ff;
    }
  }
}
</style>
