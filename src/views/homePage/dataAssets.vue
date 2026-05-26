<!--
 * @文件名称: dataAssets.vue
 * @文件描述: 领域数据资产组件
 * @作者:
 * @日期:
 -->
<template>
  <!-- 数据资产主容器 -->
  <div class="data-assets">
    <!-- 标题 -->
    <h2 class="assets-title">领域数据资产</h2>
    <!-- 副标题 -->
    <h3 class="assets-sub-title">分领域数据资产全景视图</h3>

    <!-- GIF动画背景和资产列表 -->
    <div class="gif">
      <!-- 资产列表行容器 -->
      <el-row class="row" id="menu">
        <!-- 资产卡片列 -->
        <el-col :span="6" v-for="item in assestList" :key="item.id" class="col">
          <!-- 资产卡片 -->
          <div class="card-item">
            <!-- 英文名称 -->
            <h3 style="cursor: pointer;" @click="goToIndex(item.id)">{{ item.enName }}</h3>
            <!-- 中文名称 -->
            <p>{{ item.cnName || '-' }}</p>
            <!-- 业务对象数量 -->
            <div class="busObj">
              <span class="num">{{ item.businessObjectNum?.toLocaleString() }}</span>
              <span class="obj">业务对象</span>
            </div>
            <!-- 数据资产统计信息 -->
            <ul>
              <li>
                <span class="li-title">业务术语</span>
                <span class="li-num">{{ item.businessTermNum?.toLocaleString() }}</span>
              </li>
              <el-divider direction="vertical" />
              <li>
                <span class="li-title">业务指标</span>
                <span class="li-num">{{ item.businessIndicatorNum?.toLocaleString() }}</span>
              </li>
              <el-divider direction="vertical" />
              <li>
                <span class="li-title">数据服务</span>
                <span class="li-num">{{ item.dataServiceNum?.toLocaleString() }}</span>
              </li>
            </ul>
          </div>
        </el-col>
      </el-row>
      <!-- 向上GIF动画 -->
      <img class="up" id="up" :src="upPic" v-if="count" />
      <!-- 向下GIF动画 -->
      <img class="down" id="down" :src="downPic" v-else />
    </div>
    <!-- 向下滚动按钮 -->
    <el-button class="btn-down" :class="{'is-actived': menuScroll?.scrollTop < 360 && menuScroll?.scrollTop > 0}" link @click="handleScroll('down')">
      <svg-icon icon-class="arrow-down-circle-line" style="height: 30px;width: 30px; " class-name="icon-top" />
    </el-button>
    <!-- 向上滚动按钮 -->
    <el-button class="btn-up" :class="{'is-actived': menuScroll?.scrollTop >= 360 }" link @click="handleScroll('up')">
      <svg-icon icon-class="arrow-up-circle-line" style="height: 30px;width: 30px; " class-name="icon-top" />
    </el-button>
  </div>
</template>
<script setup>
// 导入资源
import upGif from '@/assets/images/index/up.gif'
import downGif from '@/assets/images/index/down.gif'
// 导入Vue核心API
import { ref } from 'vue'
// 导入API
import { domainAssets } from './api';
// 导入路由
const router = useRouter();

// 响应式数据
// 资产列表数据
const assestList = ref([]);
// 向上GIF图片
let upPic = ref();
// 向下GIF图片
let downPic = ref();
// 控制GIF切换的计数器
let count = ref(true)
// 定时器
const timer = ref();
// 菜单滚动对象
const menuScroll = ref()

/**
 * 组件挂载时初始化数据
 */
onMounted(async () => {
  // 获取领域数据资产列表
  await domainAssets().then(res => {
    if (res.code == 200) {
      assestList.value = res.data;
      // 临时修改（已注释）
      // assestList.value.forEach(item => {
      //   if(item.enName === 'DSTE') {
      //     item.businessTermNum = 27
      //   }
      //   if(item.enName === 'IPD') {
      //     item.businessTermNum = 45
      //   }
      //   if(item.enName === 'MTC') {
      //     item.businessTermNum = 104
      //   }
      //   if(item.enName === 'ISC') {
      //     item.businessTermNum = 491
      //   }
      //   if(item.enName === 'ISD') {
      //     item.businessTermNum = 25
      //   }
      //   if(item.enName === 'MHR') {
      //     item.businessTermNum = 103
      //   }
      //   if(item.enName === 'MFIN') {
      //     item.businessTermNum = 46
      //   }
      //   if(item.enName === 'MBT&IT') {
      //     item.businessTermNum = 195
      //   }
      //   if(item.enName === 'MBS') {
      //     item.businessTermNum = 721
      //   }
      // })
    }
  });
  
  // 设置GIF动画切换定时器
  timer.value = setInterval(() => {
    upPic.value = upGif + '?' + Math.random();
    downPic.value = downGif + '?' + Math.random();
    count.value = !count.value;
  }, 3000)
});

/**
 * 跳转到领域数据资产详情页
 * @param {string} id - 领域ID
 */
const goToIndex = (id) => {
  console.log(id,'data------')
  router.push({
    path: '/assets-dir',
    query: { subjectDomainCode: id }
  })
}

/**
 * 二次方缓动函数 - 加速
 * @param {number} curtime - 当前时间
 * @param {number} begin - 初始值
 * @param {number} end - 结束值
 * @param {number} duration - 总时长
 * @returns {number} 当前值
 */
const easeInQuad = (curtime, begin, end, duration) => {
  let x = curtime / duration; //x值
  let y = x * x; //y值
  return begin + (end - begin) * y; //套入最初的公式
}

/**
 * 二次方缓动函数 - 减速
 * @param {number} curtime - 当前时间
 * @param {number} begin - 初始值
 * @param {number} end - 结束值
 * @param {number} duration - 总时长
 * @returns {number} 当前值
 */
const easeOutQuad = (curtime, begin, end, duration) => {
  let x = curtime / duration;         //x值
  let y = -x * x + 2 * x;  //y值
  return begin + (end - begin) * y;        //套入最初的公式
}

/**
 * 二次方缓动函数 - 先加速后减速
 * @param {number} curtime - 当前时间
 * @param {number} begin - 初始值
 * @param {number} end - 结束值
 * @param {number} duration - 总时长
 * @returns {number} 当前值
 */
const easeInoutQuad = (curtime, begin, end, duration) => {
  if (curtime < duration / 2) { //前半段时间
    return easeInQuad(curtime, begin, (begin + end) / 2, duration / 2);//改变量和时间都除以2
  } else {
    let curtime1 = curtime - duration / 2; //注意时间要减去前半段时间
    let begin1 = (begin + end) / 2;//初始量要加上前半段已经完成的
    return easeOutQuad(curtime1, begin1, end, duration / 2);//改变量和时间都除以2
  }
}

/**
 * 处理滚动事件
 * @param {string} action - 滚动方向 ('up' | 'down')
 */
const handleScroll = async (action) => {
  // 每次滚动距离
  let dis = 200; // 200
  // 滚动时长
  let duration = 500;
  // 初始距离
  let preX = 0;
  let startTime = new Date().getTime();
  let func = () => {
    let nowTime = new Date().getTime();
    let t = nowTime - startTime;
    // 当时长大于500时，停止滚动
    if (t > duration) {
      return;
    }
    let s = easeInoutQuad(t, 0, dis, duration);
    // 每次滚动距离
    let x = s - preX;
    preX = s;
    if (action === 'up') {
      // 向上滚动
      menuScroll.value.scrollTop -= x

    } else if (action === 'down') {
      // 向下滚动
      menuScroll.value.scrollTop += x;
    }
    // 请求滚动
    requestAnimationFrame(func)
  }
  requestAnimationFrame(func)
}
/**
 * 组件挂载时初始化滚动对象
 */
onMounted(()=>{
  menuScroll.value = document.getElementById('menu')
  console.log(menuScroll.value.scrollTop,'menuScroll.value.scrollTop')
})
</script>
<style lang="scss">
/* 数据资产组件主样式 */
.data-assets {
  position: absolute;
  top: 548px;
  width: 100%;
  background-color: #fff;
  height: 764px;

  .assets-title {
    margin: 40px 0 14px 0;
    text-align: center;
    width: 100%;
    font-size: 32px;
    font-weight: 500;
    color: #333;
  }

  .assets-sub-title {
    margin: 0;
    text-align: center;
    width: 100%;
    font-size: 16px;
    font-weight: 200;
    font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
    color: #333;
  }

  /* GIF背景容器 */
  .gif {
    background: url("../../assets/images/index/data-field.png");
    background-position: center center;
    background-size: cover;
    background-repeat: no-repeat;
    z-index: 0;
    height: 546px;
    margin-left: 100px;
    margin-right: 100px;
    position: absolute;
    top: 145px;
  }

  img[src=""],
  img:not([src]) {
    opacity: 0;
  }

  .up {
    background: url("../../assets/images/index/up.gif");
    background-position: center center;
    background-size: cover;
    background-repeat: no-repeat;
    height: 329px;
    width: 100%;
    position: absolute;
    top: 0;
    z-index: 1;
  }

  .down {
    background: url("../../assets/images/index/down.gif");
    background-position: center center;
    background-size: cover;
    background-repeat: no-repeat;
    height: 329px;
    width: 100%;
    position: absolute;
    top: 0;
    z-index: 1;
  }

  /* 资产列表行容器 */
  .row {
    height: 546px;
    overflow-x: hidden;
    position: relative;

    /* 资产卡片样式 */
      .card-item {
        background: linear-gradient(rgba(255, 255, 255, .9) 20%, rgba(255, 255, 255, .2) 100%);
        position: relative;
        z-index: 2;
        height: 182px;
        box-sizing: border-box;
        padding: 16px 24px;
        border: 1px solid #dce4ec;
        margin: 0 -1px -1px 0;

      h3 {
        font-size: 24px;
        font-weight: 500;
        color: #333;
        margin: 0;
      }

      p {
        font-size: 16px;
        color: #333;
        margin: 24px 0 0 0;
      }

      img {
        width: 100px;
        position: absolute;
        right: 10px;
        top: 90px;
        z-index: -10000;
        opacity: 1;
      }

      .busObj {
        position: absolute;
        top: 30px;
        right: 20px;

        .num {
          display: block;
          font-size: 20px;
          text-align: center;
        }

        .obj {
          font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
          width: 100px;
          color: #666;
          display: inline-block;
          text-align: center;
          font-size: 14px;
          margin-top: 10px;
          margin-left: 5px;
          background: url("../../assets/icons/svg/busObj.svg") no-repeat left center;
          background-size: contain;
        }
      }

      ul {
        padding-top: 50px;
        padding-bottom: 12px;
        list-style: none;
        display: flex;
        justify-content: space-around;
        align-items: center;
        padding-left: 0;
        margin: 0;
        z-index: 3;
      }

      li {
        text-align: center;

        span {
          font-size: 12px;
          color: #666;
        }

        .li-title {
          font-family: 'PingFangSC-Light', 'PingFang SC Light', 'PingFang SC';
          font-weight: 201;
          margin-right: 10px;
        }

        .li-num {
          font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
          font-weight: 500;
        }
      }
    }

    >:nth-child(4n) {
      .card-item {
        margin: 0 0 -1px 0;
      }
    }

    .card-item:hover {
      background: url("../../assets/images/index/domain.png") no-repeat right top, linear-gradient(#f4f5f8, #fff);
      border: 1px solid #f4f5f8;
      z-index: 3;
      box-shadow: 0 0 12px 2px rgba($color: #2f6ef6, $alpha: 0.1);

      h3 {
        color: #2f6ef6;
        transition: .65s;
      }

      p {
        transform: translateY(-10px);
        transition: .65s;
        color: #2f6ef6;
      }

      img {
        display: block;
        transform: translateY(-80px);
        transition: .65s;
        opacity: 1;
      }

      .busObj {
        transform: translateY(-10px);
        transition: .65s;
      }

      ul {
        transform: translateY(-10px);
        transition: .65s;
      }
    }
  }

  .row::-webkit-scrollbar {
    display: none;
  }

  .btn-down {
    position: absolute;
    right: 50px;
    top: 330px;
    color: #e0e1e4;
  }

  .btn-down:hover {
    color: #1263fb;
  }

  .btn-up {
    position: absolute;
    right: 50px;
    top: 280px;
    color: #e0e1e4;
  }

  .btn-up:hover {
    color: #1263fb;
  }

  .is-actived {
    color: #1263fb !important;
  }
}
</style>
