<template>
  <div class="index-page" v-loading="loading">
    <index2view :is-index="isIndex" :isIndexView="isIndexView" @loaded="loading = false"></index2view>
    <div class="bottom-word" :style="`width:${appInnerWidth}px`">© 天合光能股份有限公司版权所有 2024 苏ICP备05061346号-1</div>
  </div>
</template>

<script setup>
import Index2view from "@/views/system/defaultconfig/index2view.vue";

const isIndex = ref(false);
const isIndexView = ref(false);
let route = useRoute();
let id = route.query.id;
if (id) {
  //是从列表跳转过来的预览
  isIndex.value = true;
  isIndexView.value = true;
} else {
  isIndex.value = true;
}
const appInnerWidth=ref(window.innerWidth)
const loading = ref(true);

watch(() => route.query.id, () => {
  //刷新路由
  window.location.reload();
})

onMounted(()=>{
  window.addEventListener('resize',()=>{
    appInnerWidth.value=window.innerWidth;
  })
})

</script>

<style lang="scss">
.index-page {
  margin: 0 -260px;
  background-color: #f9fbff;
  //background: url("../assets/images/index/home-bag.png") no-repeat center, ;
  box-shadow: 10000px 10000px 10000px rgba(255, 255, 255, 0.8) inset;
  display: flex;
  background-size: cover;
  background-attachment: fixed;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  .default-back-config {
    .default-back-pos {
      //display: none;
    }
    .opr-btns-cont {
      //display: none;
    }
    .default-back-inner-content {
      margin-top: -20px;
      .rectangle {
        width: unset;
        margin: 0 -260px;
        height: 124px;
        border: unset;
      }
    }
    // .vue-grid-item.cssTransforms:nth-child(2) {
    //   transform: translate3d(20px, 360px, 0px) !important;
    // }
  }
  .el-backtop {
    background: url(../assets/icons/svg/arrow-down-s-line.svg) no-repeat center;
    transform: rotate(180deg);
    background-size: 25px;
  }
  .el-backtop__icon {
    display: none;
  }

  .bottom-word {
    text-align: center;
    font-size: 13px;
    width: 100%;
    color: #A7B0BB;
    height: 80px;
    background-color: #ecf0f7;
    box-sizing: border-box;
    line-height: 80px;
  }

  .carouse-con{
    text-align: left;
  }

  .comp-pos {
    width: 100%;
    background-color: rgba(255, 255, 255, 1);
    box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);
    //margin-top: 79px;
    //padding: 10%;
    .content-img {
      width: 100%;
      height: 100%;
      //width: 440px !important;
     // height: 248px !important;
    }
    .el-carousel__arrow {
      top: 57%;
    }
  }
}
</style>
