<template>
  <div class="logo-container">
    <transition :enter-active-class="proxy?.animate.logoAnimate.enter" mode="out-in">
      <router-link key="expand" class="logo-link" to="/">
        <img v-if="logo" :src="logo" class="logo" />
        <h1 class="title" :style="{ color: variables.logoLightTitleColor }">
<!--          <p>天玑2.0<span>（内测版）</span></p>-->
        </h1>
      </router-link>
    </transition>
  </div>
</template>
<script setup lang="ts">
import variables from '@/assets/styles/variables.module.scss'
import logo from '@/assets/logo/Logo.png'
import { ComponentInternalInstance } from "vue";
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const title = ref('统一数据门户');
</script>

<style lang="scss" scoped>

.logo-container {
  .logo-link {
    height: 100%;
    width: 100%;
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
 h1{
   font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC', sans-serif;
   font-weight: 500;
   font-style: normal;
   font-size: 20px;
   color: #171A1D;
   p{
     margin-bottom: 0;
     span{
       font-weight: 400;
       font-size: 14px;
       color: rgba(23, 26, 29, 0.6);
     }
   }
 }
  .logo {
    width: 101px;
    height: 27px;
    margin-right: -8px;
    vertical-align: middle;
    object-fit: fill;
  }
  .title {
      display: inline-block;
      margin: 0 0 0 10px;
      color: #fff;
      line-height: 60px;
      font-size: 18px;
      white-space: nowrap;
      vertical-align: middle;
    }
  }
}
</style>
