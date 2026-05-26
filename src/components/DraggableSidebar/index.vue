<template>
  <!-- 移动遮罩层：当侧边栏移动时显示，防止点击穿透 -->
  <div v-show="isMove" class="isMove" :style="{
          position:'absolute',
          width: '100%',
          height: '100%',
          zIndex:1880
        }"></div>
  <!-- 可拖拽侧边栏按钮盒子：包含操作按钮列表 -->
  <div class="button-box" v-drag draggable="false" @click="openBox" ref="boxRef">
    <!-- 操作按钮列表：鼠标悬停时显示，离开时隐藏 -->
    <ul class="button-list" :class="{ 'button-list-show': isOpen }" @mouseleave="isOpen = false">
      <!-- 显示缩略图按钮 -->
      <li @click="showThumbnails()">{{setLangLabel('RP0001-55')}}</li>
      <!-- 显示页面描述按钮：仅当页面描述未显示时可见 -->
      <li @click="showPageDesc()" v-if="!showPage">{{setLangLabel('RP0001-56')}}</li>
      <!-- 隐藏页面描述按钮：仅当页面描述显示时可见 -->
      <li @click="hidePageDesc()" v-if="showPage">{{setLangLabel('RP0001-61')}}</li>
      <!-- 上一页按钮 -->
      <li @click="execPrev()">{{setLangLabel('RP0001-57')}}</li>
      <!-- 下一页按钮 -->
      <li @click="execNext()">{{setLangLabel('RP0001-58')}}</li>
      <!-- 退出放映按钮 -->
      <li @click="exitScreening()">{{setLangLabel('RP0001-59')}}</li>
    </ul>
  </div>
</template>

<script>
// 导入全屏相关工具函数
import {exitFullscreen, isFullscreen} from "@/utils/report/fullscreen";
// 导入报告相关的Pinia store
import {useScreenStore, useSlidesStore} from "@/store/report";
// 导入播放控制相关的钩子
import useExecPlay from "@/views/report/Screen/hooks/useExecPlay";
// 导入Pinia的storeToRefs工具
import {storeToRefs} from "pinia/dist/pinia";

// 导入存储相关的store
import {useStorage } from "@/store/modules/useStorage";
// 导入国际化语言设置工具
import {setLangId} from "@/lang"
// 导入Vue的ref响应式工具
import {ref} from "vue";

// 初始化屏幕状态store
const screenStore = useScreenStore();
// 初始化幻灯片状态store
const slidesStore = useSlidesStore();
// 缓存用户语言配置
const cacheLangCon=ref(localStorage.getItem('userLangCon'))
// 从useExecPlay钩子中解构播放控制方法
const {
  execPrev,
  execNext,
  animationIndex,
} = useExecPlay()

/**
 * 可拖拽侧边栏组件
 * 用于在报告放映模式下提供操作控制按钮
 */
export default {
  // 组件属性定义
  props: ['caseID'],
  // 组件数据定义
  data () {
    return {
      text: '双击显示详情', // 提示文本
      isOpen: false, // 操作列表是否展开
      isMove: false, // 是否正在移动侧边栏
      showPage: storeToRefs(useSlidesStore()).showPageDesc // 页面描述显示状态
    }
  },
  // 组件方法定义
  methods: {
    /**
     * 退出放映状态
     * 设置screening为false，退出全屏模式，并关闭操作列表
     */
     exitScreening () {
      screenStore.setScreening(false)
      if (isFullscreen()) exitFullscreen()
      this.isOpen = false;
    },
    /**
     * 执行上一页操作
     * 调用外部的execPrev方法，并关闭操作列表
     */
    execPrev(){
      execPrev();
      this.isOpen = false;
    },
    /**
     * 执行下一页操作
     * 调用外部的execNext方法，并关闭操作列表
     */
    execNext(){
      execNext();
      this.isOpen = false;
    },
    /**
     * 显示缩略图
     * 触发showThumbnails事件，并关闭操作列表
     */
    showThumbnails(){
       this.$emit('showThumbnails',true);
       this.isOpen = false;
    },
    /**
     * 显示页面描述
     * 设置幻灯片的showPageDesc为true，并关闭操作列表
     */
    showPageDesc(){
      slidesStore.setShowPageDesc(true);
      this.isOpen = false;
     },
    /**
     * 隐藏页面描述
     * 设置幻灯片的showPageDesc为false，并关闭操作列表
     */
    hidePageDesc(){
      slidesStore.setShowPageDesc(false);
      this.isOpen = false;
    },
    /**
     * 打开/关闭操作列表
     * 切换isOpen状态，控制操作列表的显示与隐藏
     */
    openBox () {
      console.log('双击')
      this.isOpen= !this.isOpen;
    },
    /**
     * 关闭操作列表
     * 设置isOpen为false，隐藏操作列表
     */
    closeBox () {
      console.log('双击')
      this.isOpen=false;
    },
    /**
     * 鼠标按下事件处理
     * 记录鼠标按下时的坐标，并设置移动标志
     * @param {Event} e - 鼠标事件对象
     */
    mousedowm (e) { // 鼠标按下时的鼠标所在的X，Y坐标
      this.mouseDownX = e.pageX
      this.mouseDownY = e.pageY
      // 初始位置的X，Y 坐标
      // this.initX = obj.offsetLeft;
      // this.initY = obj.offsetTop;
      console.log('鼠标按下时的鼠标所在的X，Y坐标--e', e)
      // 表示鼠标已按下
      this.flag = true;
      this.isMove=true;
    },
    /**
     * 鼠标弹起事件处理
     * 清除移动标志
     */
   mouseup(){
     console.log('鼠标弹起的方法--', e)
     this.isMove=false;
    },
    /**
     * 调整大小处理器监听
     * 为调整大小的处理器添加鼠标事件监听器
     */
     resizeHandlerListener(){
      setTimeout(() => {
        let elementNodeListOf = document.querySelectorAll('.operate-resize-handler');
        elementNodeListOf.forEach((item) => {
          item.removeEventListener('mouseup', this.mouseup);
          item.addEventListener('mouseup', this.mouseup);
          item.removeEventListener('mousedown', this.mousedowm);
          item.addEventListener('mousedown', this.mousedowm);
        });
      },100)
    },
    /**
     * 鼠标移动事件处理
     * 当鼠标按下且移动时，触发startMove事件
     * @param {Event} e - 鼠标事件对象
     */
    mousemove (e) {
      if (this.flag) {
        console.log('e :', e)
        this.$emit('startMove',true)
      }
    },
    /**
     * 国际化语言赋值
     * 根据语言ID获取对应的国际化文本
     * @param {string} id - 语言文本ID
     * @returns {string} 对应的国际化文本
     */
    setLangLabel(id){
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

  },
  // 监听用户语言配置变化
  watch:{
    'userLangCon':function (newVal,oldVal){
      cacheLangCon.value=newVal;
    }
  },
  // 自定义指令定义
  directives: {
    /**
     * 拖拽指令
     * 实现侧边栏按钮盒子的拖拽功能
     * @param {HTMLElement} el - 当前元素
     * @param {Object} binding - 指令绑定信息
     * @param {Object} vnode - 虚拟节点
     */
    drag (el, binding, vnode) {
      let oDiv = el // 当前元素
      // let self = this // 上下文
      // 禁止选择网页上的文字
      document.onselectstart = function () {
        return false
      }
      // 鼠标按下事件
      oDiv.onmousedown = function (e) {
        this.isMove=true;
        // 鼠标按下，计算当前元素距离可视区的距离
        let disX = e.clientX - oDiv.offsetLeft
        let disY = e.clientY - oDiv.offsetTop
        // 鼠标移动事件
        document.onmousemove = function (e) {

          this.isMove=true

          console.log('isMove--',this.isMove)

          // 通过事件委托，计算移动的距离
          let l = e.clientX - disX
          let t = e.clientY - disY
          // 移动当前元素
          //oDiv.style.left = l + 'px';
          console.log('t----',t,"window.innerHeight---",window.innerHeight)
          // 限制垂直移动范围
          if(t>0&&t<window.innerHeight-200){
            oDiv.style.top = t + 'px'
          }
          // else{
          //   oDiv.style.top = 0 + 'px'
          // }

        }
        // 鼠标弹起事件
        document.onmouseup = function (e) {
          document.onmousemove = null;
          document.onmouseup = null;

          this.isMove=false;
          console.log('isMove--',this.isMove)

        }
        // return false不加的话可能导致黏连，就是拖到一个地方时div粘在鼠标上不下来，相当于onmouseup失效
        return false
      }
    }
  },
  // 监听isMove状态变化
  watch: {
    isMove(newValue, oldValue) {
      console.log('监听到了吗--isMove--',isMove)
      this.isMove=newValue
    },
    deep:true
  },
  // 组件挂载生命周期钩子
  mounted() {
    // 初始化调整大小处理器监听
    this.resizeHandlerListener()
  }
}
</script>

<style scoped lang="scss">
/* 可拖拽侧边栏样式 */
.button-box {
  height: 64px; /* 按钮盒子高度 */
  width: 64px; /* 按钮盒子宽度 */
  position: absolute; /* 绝对定位 */
  top: 100px; /* 初始顶部位置 */
  right: 10px; /* 初始右侧位置 */
  cursor: pointer; /* 鼠标指针样式 */
  z-index: 1882; /* 层级设置 */
  background: url(../../assets/images/tianhe/operate.png) no-repeat; /* 背景图片 */
  background-size: 100% 100%; /* 背景图片大小 */
  
  /* 操作文本样式 */
  .operate{
    color: #fff; /* 文本颜色 */
    text-align: center; /* 文本居中 */
    display: flex; /* Flex布局 */
    align-items: center; /* 垂直居中 */
    justify-content: center; /* 水平居中 */
    margin-top: 32px; /* 顶部外边距 */
    font-size: 12px; /* 字体大小 */
  }
  
  /* 操作按钮列表样式 */
  .button-list {
    display: none; /* 默认隐藏 */
    
    /* 操作列表展开状态样式 */
    &-show {
      display: block; /* 展开时显示 */
      width: 200px; /* 列表宽度 */
      margin: 0; /* 外边距 */
      padding: 16px; /* 内边距 */
      position: absolute; /* 绝对定位 */
      right: 0; /* 右侧对齐 */
      top: 80px; /* 顶部位置 */
      background-color: rgba(#333, $alpha: 0.9); /* 半透明黑色背景 */
      border-radius: 24px; /* 圆角 */
      
      /* 列表项样式 */
      >li {
        padding: 0 10px; /* 内边距 */
        line-height: 32px; /* 行高 */
        text-align: left; /* 文本左对齐 */
        color: #ccccc7; /* 文本颜色 */
        font-weight: 600; /* 字体粗细 */
        
        /* 第一个列表项（显示缩略图）样式 */
        &:first-child {
          /* 默认状态图标 */
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('../../assets/images/tianhe/u3900.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
          /* 悬停状态图标 */
          &:hover {
            &::before {
              content: '';
              display: inline-block;
              width: 24px;
              height: 24px;
              background-image: url('../../assets/images/tianhe/u3900_mouseover.svg');
              background-size: 100% 100%;
              vertical-align: text-top;
              margin-top: -3px;
              margin-right: 8px;
            }
          }
        }
        
        /* 第二个列表项（显示页面描述）样式 */
        &:nth-child(2) {
          /* 默认状态图标 */
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('../../assets/images/tianhe/u3905.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
          /* 悬停状态图标 */
          &:hover {
            &::before {
              content: '';
              display: inline-block;
              width: 24px;
              height: 24px;
              background-image: url('../../assets/images/tianhe/u3905_mouseover.svg');
              background-size: 100% 100%;
              vertical-align: text-top;
              margin-top: -3px;
              margin-right: 8px;
            }
          }
        }
        
        /* 第三个列表项（隐藏页面描述）样式 */
        &:nth-child(3) {
          /* 默认状态图标 */
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('../../assets/images/tianhe/u3913.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
          /* 悬停状态图标 */
          &:hover {
            &::before {
              content: '';
              display: inline-block;
              width: 24px;
              height: 24px;
              background-image: url('../../assets/images/tianhe/u3913_mouseover.svg');
              background-size: 100% 100%;
              vertical-align: text-top;
              margin-top: -3px;
              margin-right: 8px;
            }
          }
        }
        
        /* 第四个列表项（上一页）样式 */
        &:nth-child(4) {
          /* 默认状态图标 */
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('../../assets/images/tianhe/u3917.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
          /* 悬停状态图标 */
          &:hover {
            &::before {
              content: '';
              display: inline-block;
              width: 24px;
              height: 24px;
              background-image: url('../../assets/images/tianhe/u3917_mouseover.svg');
              background-size: 100% 100%;
              vertical-align: text-top;
              margin-top: -3px;
              margin-right: 8px;
            }
          }
        }
        
        /* 最后一个列表项（退出放映）样式 */
        &:last-child {
          /* 默认状态图标 */
          &::before {
            content: '';
            display: inline-block;
            width: 24px;
            height: 24px;
            background-image: url('../../assets/images/tianhe/u3921.svg');
            background-size: 100% 100%;
            vertical-align: text-top;
            margin-top: -3px;
            margin-right: 8px;
          }
          /* 悬停状态图标 */
          &:hover {
            &::before {
              content: '';
              display: inline-block;
              width: 24px;
              height: 24px;
              background-image: url('../../assets/images/tianhe/u3921_mouseover.svg');
              background-size: 100% 100%;
              vertical-align: text-top;
              margin-top: -3px;
              margin-right: 8px;
            }
          }
        }
        
        /* 列表项悬停效果 */
        &:hover {
          background-color: rgba(#ccc, $alpha: 0.2); /* 悬停背景色 */
          border-radius: 28px; /* 悬停圆角 */
        }
        
        /* 列表项之间的间距 */
        & + li {
          margin-top: 10px;
        }
      }
    }
  }
}
</style>
