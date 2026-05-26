<template>
  <div class="my-subscription">
    <div class="sub-title-sty">
      <i class="iconfont icon-xinxi-quan"></i>
      <div class="content">
        <p>菜单多语言信息维护，请跳转<span @click="router.push('/system/quanxianguanli/menu')">【菜单管理】</span></p>
        <p>标签多语言信息维护，请跳转<span @click="router.push('/system/class')">【内容标签管理】</span></p>
        <p>资讯栏目多语言信息维护，请跳转<span>【资讯栏目】</span></p>
      </div>
    </div>
    <div class="user-table merge-panel">
      <div class="content">
        <div class="content-class">
          <el-radio-group v-model="activeName" size="large" @change="handleClick">
            <el-radio-button label="静态资源信息" value="1" />
            <el-radio-button label="参数信息" value="2" />
          </el-radio-group>
          <div class="content-body">
            <static v-if="activeName === '1'" />
            <dict v-if="activeName === '2'" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import Dict from './components/dict.vue';
import Static from './components/static.vue';

const router = useRouter();
const activeName = ref('1');

const handleClick = async(tab:string) => {
  activeName.value = tab;
}
</script>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.my-subscription {
  //height: 100vh;
  margin: 0 -260px;
  padding: 0 260px;
  .sub-title-sty {
    display: flex;
    align-items: baseline;
    height: fit-content;
    margin: 20px 0;
    padding: 10px;
    line-height: 28px;
    border: 1px solid var(--el-color-primary);
    .content {
      margin-left: 6px;
      p {
        margin: 0;
        >span {
          color: var(--el-color-primary);
          cursor: pointer;
        }
      }
    }
  }
}
.merge-panel {
  //margin-top: -65px;
  border: none;
  background: transparent;
}
:deep(.content) {
  width: 100%;
  .content-class {
    position: relative;
    width: 100%;
    height: 56px;
    padding: 0 16px;
    border-radius: 6px 6px 0 0;
    background-color: #fff;
    .el-radio-group {
      .el-radio-button,
      .el-radio-button__inner {
        border: none;
        font-size: 16px;
        color: #333;
      }
      .el-radio-button__inner {
        padding: 20px 30px;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        background-color: unset;
        border-color: unset;
        color: var(--el-color-primary);
        background: url('@/assets/images/tianhe/u266_selected.png') no-repeat;
        background-size: 100% 100%;
      }
      .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
        box-shadow: unset;
      }
    }
  }
  .content-body {
    //width: 100%;
    //height: calc(100vh - 275px);
    margin: 0 -16px;
    border-radius: 6px;
    background-color: #fff;
    .content-body__search {
      padding: 0 16px 20px;
      font-size: 14px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      color: #171a1d;
      .el-radio-group {
        margin-bottom: 16px;
        .el-radio-button__inner {
          padding: 12px 20px;
        }
        .el-radio-button.is-active .el-radio-button__original-radio:not(:disabled) + .el-radio-button__inner {
          //background-color: unset;
          border-radius: 0;
          border-bottom: 2px solid var(--el-color-primary);
          color: var(--el-color-primary);
          background: transparent;
        }
      }
      .left {
        margin-bottom: 16px;
      }
    }
  }
}

.el-button--danger.is-link:not(.is-disabled):focus {
  color: #f56c6c;
}

.el-button--primary.is-link:not(.is-disabled):focus {
  color: var(--el-color-primary);
}

.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>
