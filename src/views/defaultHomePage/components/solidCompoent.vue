<!-- 
 * 文件名称：solidCompoent.vue
 * 文件描述：报表制作指南组件
 * 创建时间：
 * 最后修改：
 -->
<template>
  <!-- 报表制作指南外层容器 -->
  <div class="solid-outer">
    <!-- 报表制作指南组件容器 -->
    <div class="solid-compontent">
      <!-- 标题 -->
      <p class="name">如何制作一张我自己的报表</p>
      <!-- 内容列表 -->
      <ul class="content">
        <!-- 步骤列表项 -->
        <li v-for="(item, idx) in data" :class="item.class" :key="idx">
          <!-- 步骤图片 -->
          <div>
            <img :src="item.img" class="img" />
          </div>
          <!-- 步骤数字 -->
          <div class="num" v-if="item.btn!==''">
            <span>{{item.num}}</span>
          </div>
          <!-- 步骤按钮 -->
          <div class="btn" v-if="item.btn!==''">{{item.btn}}</div>
          <!-- 步骤描述 -->
          <div class="desc" v-if="item.desc!==''">{{item.desc}}</div>
          <!-- 可点击链接 -->
          <p class="link" v-if="item.link!=='' && item.num !== '3'" @click="jump(idx)">{{item.link}}</p>
          <!-- 不可点击链接 -->
          <p class="link rect" style="cursor:unset" v-if="item.link!=='' && item.num == '3'">{{item.link}}</p>
        </li>
      </ul>
    </div>
  </div>
</template>

<!-- 组件脚本部分 -->
<script lang="ts" setup>
// 导入图片资源
import one from '../assets/1.png';
import two from '../assets/2.png';
import three from '../assets/3.png';
import arrow from '../assets/arrow.png';

// 导入路由
import { useRouter } from 'vue-router';
// 导入响应式API
import { ref } from 'vue';

// 路由实例
const router = useRouter();

// 步骤数据
const data = ref([
  {
    img: one,
    btn: '基础数据准备',
    desc: '通过数据市场-数据商品中查找需要的数据，提出申请，在我的已开通中获取数据连接信息',
    num: '1',
    link: '获取基础数据>',
    class: ''
  },
  {
    img: arrow,
    btn: '',
    desc: '',
    num: '2',
    link: '',
    class: 'arrow-img'
  },
  {
    img: two,
    btn: '数据报表制作',
    desc: '通过数据市场-应用中选择制作报表的工具，跳转到对应工具中引用已获取的数据进行分析，制作报表。',
    num: '2',
    link: '制作数据报表>',
    class: ''
  },
  {
    img: arrow,
    btn: '',
    desc: '',
    num: '4',
    link: '',
    class: 'arrow-img'
  },
  {
    img: three,
    btn: '数据报表发布',
    desc: '通过市场管理，选择已做好的报表，进行发布上架，其他用户可在数据市场-数据报表中查看到并申请使用',
    num: '3',
    link: '● 本期尚未开放，可联系管理员进行报表上架',
    class: ''
  }
]);

/**
 * 跳转函数
 * @param {number} idx - 点击的步骤索引
 */
const jump = (idx: number) => {
  if (idx == 0) {
    //router.push({name:'dataMarket', query: { type: 'sceneMap' }});
    const href = router.resolve({
      name:'dataMarket',
      query: { type: 2 },
    }).href;
    window.open(href, "_blank");
  } else if (idx == 2) {
    //router.push({ name: 'dataMarket', query: { type: 'dataApplication' } });
    const href = router.resolve({
      name:'dataMarket',
      query: { type: 3 },
    }).href;
    window.open(href, "_blank");
  }
};
</script>

<!-- 组件样式部分 -->
<style lang="scss" scoped>
// 导入变量样式
@import '@/assets/styles/variables.module.scss';

// 外层容器样式
.solid-outer {
  width: 100%;
  // position: absolute;
  // top: 1008px;
  height: auto;
  // padding: 0 103px;
  background-color: #f9fbff;
  //height: 300px;
  display: flex;
  justify-content: center;
  //margin: 106px auto 97px;
  padding-top: 106px;
  padding-bottom: 97px;
}

// 组件容器样式
.solid-compontent {
  width: 80%;
  // position: absolute;
  //  top: 1008px;
  //height: 300px;
  padding: 0 103px;
  background-color: #fff;
}

// 段落样式重置
p {
  margin: 0;
}

// 内容列表样式
.content {
  width: 100%;
  padding: 0 20px;
}

// 列表样式重置
ul,
li {
  list-style: none;
  margin: 0;
  float: left;
}

// 无序列表样式
ul {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

// 标题样式
.name {
  width: 100%;
  text-align: center;
  font-size: 30px;
  margin: 40px auto 25px auto;
}

// 列表项样式
li {
  width: 20%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;

  div {
    margin-bottom: 20px;
  }
  // 图片样式
  .img {
    width: 160px;
    height: 160px;
  }
  // 数字样式
  .num {
    span {
      display: inline-block;
      width: 100%;
      text-align: center;
    }
    width: 24px;
    height: 24px;
    border-radius: 23px;
    box-sizing: border-box;
    background-color: var(--el-color-primary);
    color: #fff;
  }
  // 按钮样式
  .btn {
    width: 128px;
    height: 32px;
    padding: 0px 16px 0px 16px;
    border-radius: 100px;
    background-color: var(--el-color-primary);
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: #ffffff;
    text-align: center;
    line-height: 32px;
  }
  // 描述样式
  .desc {
    width: 310px;
    height: 38px;
    background-color: rgba(255, 255, 255, 0);
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: #171a1d;
    text-align: center;
    line-height: normal;
    margin-bottom: 37px;
    font-size: 14px;
  }

  // 链接样式
  .link {
    background-color: rgba(255, 255, 255, 0);
    box-sizing: border-box;
    font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
    color: var(--el-color-primary);
    text-align: center;
    line-height: normal;
    cursor: pointer;
    font-size: 14px;
    margin-bottom: 24px;
  }
}

// 箭头图片样式
.arrow-img {
  margin-top: 62px;
  img {
    width: 91px;
    height: 60px;
  }
}

// 矩形链接样式
.rect {
  width: 335px;
  padding: 2px 2px 2px 2px;
  border-radius: 5px;
  border: 1px solid var(--el-color-primary);
  background-color: #edf5ff;
  box-sizing: border-box;
  font-family: 'PingFangSC-Regular', 'PingFang SC', sans-serif;
  color: var(--el-color-primary);
  text-align: center;
  line-height: 28px;
  background-color: #edf5ff !important;
}
</style>
