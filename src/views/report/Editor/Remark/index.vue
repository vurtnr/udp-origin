<template>
  <div class="remark">
<!--    <div class="resize-handler" @mousedown="$event => resize($event)"></div>-->
    <div class="remark-con" :class="{'view-report-remark':isViewReport}">
<!--      <h3><span>内容注释</span></h3>-->
      <span v-if="isViewReport" class="remarks">{{pageDesc}}</span>
      <el-input
        v-else
        v-model="pageDesc"
        maxlength="400"
        :placeholder="setLangLabel('RP0001-18')"
        :rows="2"
        show-word-limit
        type="textarea"
        @input="handleInput"
      />
    </div>
  </div>
</template>

<script lang="ts">
import {computed, defineComponent, ref, watch} from 'vue'
import { storeToRefs } from 'pinia'
import { useSlidesStore } from '@/store/report'

import {setLangId} from "@/lang";
import {useStorage} from "@/store/modules/useStorage";

export default defineComponent({
  name: 'remark',
  emits: ['update:height'],
  props: {
    height: {
      type: Number,
      required: true,
    },
  },
  setup(props, { emit }) {

    const route = useRoute();

    const slidesStore = useSlidesStore()
    const { currentSlide } = storeToRefs(slidesStore)

    const pageDesc = computed(() => currentSlide.value?.pageDesc || '')

    const handleInput = (val:any) => { // any - 页面描述文本，用于更新幻灯片的内容注释
      slidesStore.updateSlide({ pageDesc: val })
    }

    const isViewReport=ref(route.path.includes('viewReport'))

    const resize = (e: MouseEvent) => {
      let isMouseDown = true
      const startPageY = e.pageY
      const originHeight = props.height

      document.onmousemove = e => {
        if (!isMouseDown) return

        const currentPageY = e.pageY

        const moveY = currentPageY - startPageY
        let newHeight = -moveY + originHeight

        if (newHeight < 40) newHeight = 40
        if (newHeight > 120) newHeight = 120

        emit('update:height', newHeight)
      }

      document.onmouseup = () => {
        isMouseDown = false
        document.onmousemove = null
        document.onmouseup = null
      }
    }

    //国际化语言
    const cacheLangCon=ref(localStorage.getItem('userLangCon'))

    //国际化语言赋值
    const setLangLabel=(id:string)=>{
      let langCon=cacheLangCon.value;
      return setLangId(langCon,id)
    }

    //监听缓存变化
    watch(useStorage("userLangCon"), (newValue, oldValue) => {
      cacheLangCon.value=newValue;
    });

    return {
      pageDesc,
      handleInput,
      resize,
      isViewReport,
      setLangLabel
    }
  },
})
</script>

<style lang="scss" scoped>
.remark {
  position: relative;
  background-color: $lightGray;
  line-height: 1.5;
  padding: 6px 0;
  display: flex;
  justify-content: center;
  :deep(.el-textarea){
    .el-input__count{
      bottom:28px;
    }
  }
  .remark-con{
    width: 99%;
    display: flex;
    justify-content: center;
    :deep(.el-textarea__inner) {
      box-shadow: unset;
      border: 1px solid #dcdfe6;
      border-radius: 4px;
      color:#333!important;
    }
  }
  h3{
    display: flex;
    font-size: 14px;
    color:#333;
    position:relative;
    margin: 8px 10px 0 0;
    &:before{
      content: "";
      display: inline-block;
      width: 3px;
      height: 21px;
      background: var(--el-color-primary);
      position: absolute;
      top:-2px;
    }
    span{
      padding-top: 2px;
      margin-left: 10px;
      font-weight: 650;
    }
  }

  textarea {
    width: 90%;
    height: 78px;
    overflow-y: auto;
    resize: none;
    border: 0;
    outline: 0;
    padding: 8px;
    font-size: 12px;
    background-color: transparent;
    border:1px solid #ebebeb;
    border-radius: 7px;
    font-size: 14px;
    color: #333;

    //@include absolute-0();
  }
}
.resize-handler {
  height: 7px;
  position: absolute;
  top: -3px;
  left: 0;
  right: 0;
  cursor: n-resize;
  z-index: 2;
}
.remark-con.view-report-remark{
  background-color: #fcfcfc;

  justify-content: start;
  span.remarks{
    padding:8px 10px;
    border:1px solid #ebebeb;
    border-radius: 7px;
    width: calc(100% - 90px);
    overflow-y: auto;
  }
}
</style>
