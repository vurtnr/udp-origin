<template>
  <div class="header">
    <div style="display: flex;">
      <logo />
      <nav-menu />
    </div>
    <!-- <breadcrumb id="breadcrumb-container" class="breadcrumb-container" v-if="!settingsStore.topNav" /> -->

    <div class="right-menu flex align-center " :class="lang === 'en' ? 'w100' : ''">
      <!-- 新增  如果没有逻辑处理 click跳转页面可以修改为 <router-link to="/user/profile"></router-link>-->
      <div class="header-search">
        <el-popover placement="bottom" :width="260" :visible="popVisible" @show="queryKey = ''"
          v-if="routesData.length > 5">
          <el-input v-model="queryKey" placeholder="请输入搜索内容" @keydown.enter="popVisible = false; toStationSearch()">
            <template #append>
              <el-button :icon="Search" @click="popVisible = false; toStationSearch()" />
            </template>
          </el-input>
          <template #reference>
            <el-button :icon="Search" v-if="route.path !== '/station-search'" circle @click="popVisible = !popVisible;"
              style="margin-right: 20px" />
          </template>
        </el-popover>
        <el-input v-model.trim="queryKey" :placeholder="getLangLabel('DATA-HOMEPAGE-0002')" class="search-input"
          @keydown.enter="handleEnter" v-if="route.path !== '/station-search' && routesData.length <= 5">
          <template #append>
            <el-button type="primary" @click="popVisible = false; toStationSearch()">{{
              getLangLabel('DATA-HOMEPAGE-0003') }}</el-button>
          </template>
        </el-input>
      </div>

      <div class="global-toolbar">
        <!--<el-tooltip effect="dark" content="我的待办" placement="bottom">
          <span @click="goMyWaitProcess" :color="!toDoList || toDoList.length === 0?'#b0b0b0':themeColor">
            <el-badge is-dot class="item" :hidden="!toDoList || toDoList.length === 0">
              <i class="iconfont icon-daiban1" :class="!toDoList || toDoList.length === 0?'normal':'active'"></i>
              &lt;!&ndash; <svg-icon :icon-class="!toDoList || toDoList.length === 0?'3001':'3001-1'" /> &ndash;&gt;
            </el-badge>
            <span class="tool-bar-title">待办</span>
          </span>
        </el-tooltip>-->
        <!-- <el-tooltip effect="dark" :content="getLangLabel('MS0001-1')" placement="bottom">
          <span @click="onClickOutside" :color="userStore.msglist.length === 0?'#b0b0b0':themeColor">
            <el-badge is-dot class="item" :hidden="userStore.msglist.length === 0">
              <i class="iconfont icon-xiaoxi" :class="userStore.msglist.length === 0?'normal':'active'"></i>
            </el-badge>
            <span class="tool-bar-title">{{getLangLabel('MS0001-26')}}</span>
          </span>
        </el-tooltip> -->
        <el-tooltip effect="dark" :content="getLangLabel('DATA-WGY-WORKBENCH-075')" placement="bottom"
          v-if="route.path === '/index'">
          <span style="color: #b0b0b0" @click="goTurnUserGuideFun">
            <el-icon style="font-size: 20px;margin-right: 20px;">
              <Guide />
            </el-icon>
            <span class="tool-bar-title">{{ getLangLabel('DATA-WGY-WORKBENCH-074') }}</span>
          </span>
        </el-tooltip>
        <el-tooltip effect="dark" :content="getLangLabel('MC0001-2')" placement="bottom">
          <span style="color: #b0b0b0" @click="goMyPocket">
            <i class="iconfont icon-shoucang"></i>
            <!-- <svg-icon color="#b0b0b0" icon-class="3002" /> -->
            <span class="tool-bar-title">{{ getLangLabel('MC0001-1') }}</span>
          </span>
        </el-tooltip>
      </div>
      <!-- //新增 -->
      <div class="avatar-container">
        <el-dropdown ref="dropdownRef" @command="handleCommand"
          @visible-change="(vi: any) => { if (!vi) { visible = false; themeVisible = false; } }" trigger="click"
          :popper-class="userStore.tourTip ? 'user-popup tour-box' : 'user-popup'">
          <div class="avatar-wrapper">
            <img :src="userStore.avatar" class="user-avatar" id="headerUser" />
          </div>
          <template #dropdown>
            <div class="avatar-content">
              <img :src="userStore.avatar" class="user-avatar" />
              {{ userStore.nickname }}
            </div>
            <el-popover :visible="themeVisible" placement="left-start" title="" :width="125">
              <template #reference>
                <span id="headerTheme" class="choose-btn" @click="themeVisible = !themeVisible; visible = false;"><img
                    src="../../assets/images/tianhe/u1348.svg" width="16"
                    height="16" />{{ getLangLabel('DATA-HOMEPAGE-0004') }}</span>
              </template>
              <template #default>
                <el-radio-group v-model="themeEn" @change="changeTheme">
                  <el-radio v-for="item in themeList" :key="item.id" :value="item.id" size="small">{{ item.themeName
                  }}</el-radio>
                </el-radio-group>
              </template>
            </el-popover>
            <el-popover :visible="visible" placement="left-start" title="" :width="125" class="get-lang">
              <template #reference>
                <span class="choose-btn" id="headerLanguage" @click="visible = !visible; themeVisible = false;"><img
                    src="../../assets/images/lang.svg" width="16" height="16" />{{ getLang() }}</span>
              </template>
              <template #default>
                <ul class="chooose-lang">
                  <li v-for="(lang, k) in langList" :key="k" @click="setLange(lang.value)"
                    :class="{ 'on': lang.value === currentLangKey }">
                    {{ lang.name }}
                  </li>
                </ul>
                <!-- <el-button type="primary" size="small" style="margin-top: 10px;" @click="toAdd">新增个人工作台</el-button>-->
              </template>
            </el-popover>
            <el-dropdown-menu class="danger" v-hasPermi="['system:workbench:user']">
              <div>
                <span class="choose-btn flex align-center" @click="goDefaultLogin">
                  <el-icon style="margin-right: 10px;font-size: 16px;">
                    <User />
                  </el-icon>
                  切换用户
                </span>
              </div>
            </el-dropdown-menu>
            <el-dropdown-menu class="danger" style="padding-top: 0;" v-hasPermi="['system:workbench:pwd']">
              <div>
                <span class="choose-btn flex align-center" @click="changePassWord">
                  <el-icon style="margin-right: 10px;font-size: 16px;">
                    <Lock />
                  </el-icon>
                  修改密码
                </span>
              </div>
            </el-dropdown-menu>
            <el-dropdown-menu>
              <!-- <router-link to="/user/profile" v-if="!dynamic">
                <el-dropdown-item divided>
                  <el-icon><User /></el-icon>{{ $t('header.basicInformation') }}
                </el-dropdown-item>
              </router-link> -->
              <el-dropdown-item command="logout" class="danger">
                <span><img src="../../assets/images/tianhe/u1344.svg" width="16" height="16"
                    style="margin-right: 8px;" />{{ getLangLabel('DATA-HOMEPAGE-0005') }}</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import Logo from './Logo/index.vue'
import NavMenu from './NavMenu/index.vue'
import useUserStore from '@/store/modules/user'
import { getTenantList } from "@/api/login";
import { onMounted, ref } from "vue";
import { TenantVO } from "@/api/types";
import { getMyTodoList, saveLange, saveTheme } from "@/api/system/home";
import { getLangCon } from '@/api/login';
// import useHomeStore from '@/store/modules/home';
import { myLocalStorage } from "@/store/modules/myLocalStorage";
import { handleThemeStyle } from '@/utils/theme'
// import { MessageVO } from "@/api/system/message/types"
// import bus from "@/utils/eventBus"
import { Search } from '@element-plus/icons-vue';
import useSettingsStore from "@/store/modules/settings";
import usePermissionStore from '@/store/modules/permission';
import defAva1 from '@/assets/images/tianhe/u686.png';
import defAva2 from '@/assets/images/theme-green/u2166.png';
import defAva3 from '@/assets/images/theme-orange/u2562.png';
import defAva4 from '@/assets/images/theme-red/u2978.png';
import useLanguage from "@/configs/language";
import { getDictList } from "@/api/marketManage/marketManage";
import eventBus from "@/utils/eventBus";
const { getLangLabel } = useLanguage();
const router = useRouter();
const userStore = useUserStore()
const route = useRoute();
const permissionStore = usePermissionStore()
const routesData = computed(() => permissionStore.routesData);
const tenantList = ref<TenantVO[]>([]);
const queryKey = ref('')
const dropdownRef = ref()
// 租户开关
const tenantEnabled = ref(true);
const visible = ref(false);
const themeVisible = ref(false);
const toDoList = ref<any>([]);

const currentLangKey = ref('')
const popVisible = ref(false);
const themeColor = ref<string>('');
const lang = localStorage.getItem('userLang') || 'zh-cn';
//语言
const langList = computed(() => [{ "name": "CN 简体中文", "value": "zh-cn" }, { "name": "EN ENGLISH", "value": "en" }]);
const themeEn = ref('blue');
const themeList = ref<any>([
  { id: 'blue', themeName: '蓝色' },
  { id: 'green', themeName: '绿色' },
  { id: 'red', themeName: '红色' },
  { id: 'orange', themeName: '橙色' },
  { id: 'black', themeName: '黑色' },
]);
watch(() => userStore.tourTip, (val) => {
  if (val) {
    dropdownRef.value.handleOpen()
  } else {
    dropdownRef.value.handleClose()
  }
})
const changePassWord = () => {
  router.push('/changePassword')
}
const goDefaultLogin = async () => {
  sessionStorage.clear()
  await userStore.logout()
  router.push('/login')
  // location.href=import.meta.env.VITE_OAUTH_LOGOUT_URL;
}
const initThemeList = async () => {
  const res = await getDictList({ dictType: 'theme' });
  if (res.code == 200) {
    themeList.value = res.rows.map(item => {
      // Parse the JSON string in dictLabel
      const labelObj = JSON.parse(item.dictLabel);
      return {
        id: item.dictValue,
        themeName: labelObj[lang] // Use Chinese theme name
      };
    });
  }
};
/** 租户列表 */
const initTenantList = async () => {
  const { data } = await getTenantList();
  tenantEnabled.value = data.tenantEnabled === undefined ? true : data.tenantEnabled;
  if (tenantEnabled.value) {
    tenantList.value = data.voList;
  }
}
const handleEnter = (e: any) => {
  e.preventDefault();
  queryKey.value = e.target.value;
  popVisible.value = false;
  toStationSearch();
}
const toStationSearch = () => {
  router.push({ name: 'stationSearch', query: { queryKey: queryKey.value } });
  setTimeout(() => {
    queryKey.value = '';
  }, 2000);
};

defineExpose({
  initTenantList,
})

// 获取默认语言内容
const getLangConList = async (val: string) => {
  const res = await getLangCon({ 'langType': val });
  if (res.code === 200) {
    const userLangCon = res.data;
    localStorage.removeItem('userLangCon');
    //localStorage.setItem('userLangCon', JSON.stringify(userLangCon as any));
    myLocalStorage.setItem("userLangCon", JSON.stringify(userLangCon as any))

    //useSettingsStore().setUserLangCon(userLangCon);
    console.log('获取语言内容了吗--', res)
  }
}

//  登出
const logout = async () => {
  await ElMessageBox.confirm(`${getLangLabel('DATA-HOMEPAGE-0006')}`, getLangLabel('RP0001-131'), {
    confirmButtonText: getLangLabel('RP0001-92'),
    cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
    type: 'warning'
  })
  sessionStorage.clear()
  await userStore.logout()
  location.href = import.meta.env.VITE_OAUTH_LOGOUT_URL
}

const emits = defineEmits(['setLayout'])
const setLayout = () => {
  emits('setLayout');
}
// 定义Command方法对象 通过key直接调用方法
const commandMap: { [key: string]: any } = {
  setLayout,
  logout
};
const handleCommand = (command: string) => {
  // 判断是否存在该方法
  if (commandMap[command]) {
    commandMap[command]();
  }
}
const goMyPocket = () => {
  router.push('/collect/myCollect')
}
const goMyWaitProcess = () => {
  route.path === '/todo/index' ? window.location.reload() : router.push('/todo/index');
}
// 我的消息
userStore.initMsgList()
const onClickOutside = () => router.push('/message-center')

const changeTheme = async (theme: string) => {
  themeEn.value = theme;
  themeVisible.value = false;
  await saveTheme(theme);
  useSettingsStore().setTheme(theme);
  handleThemeStyle(theme);
}
//获取当前语言环境
const getLang = () => {

  let langText = '';
  if (currentLangKey.value === 'zh-cn') {
    langText = '语言-中文'
  }
  if (currentLangKey.value === 'en') {
    langText = 'Lang-English'
  }

  return langText
}

//切换语言
const setLange = async (val: string) => {
  await saveLange({ userLang: val }).then((res: any) => {
    if (res.code === 200) {
      getLangConList(val)
      currentLangKey.value = val;
      //localStorage.setItem('userLang', val);
      visible.value = false;
      myLocalStorage.setItem("userLang", val)
      window.location.reload();
    } else {
      ElMessage.error(res.msg);
    }
  })
}


const getToDoList = () => {
  getMyTodoList().then((res: any) => {
    if (res.code === 200) {
      toDoList.value = res.data?.rows;
    }
  })
}

watch(() => themeEn.value, (newVal) => {
  let defAva = '';
  switch (newVal) {
    case 'blue':
      defAva = defAva1;
      themeColor.value = '#1e62ff';
      break;
    case 'black':
      defAva = defAva1;
      themeColor.value = '#1e62ff';
      break;
    case 'green':
      defAva = defAva2;
      themeColor.value = '#009240';
      break;
    case 'orange':
      defAva = defAva3;
      themeColor.value = '#ea9a20';
      break;
    case 'red':
      defAva = defAva4;
      themeColor.value = '#d13039';
      break;
  }
  userStore.avatar = userStore.user.avatar == '' || userStore.user.avatar == null ? defAva : userStore.user.avatar;
})

window.addEventListener('message', (event) => {
  if (event.data.type === 'refreshTodo') {
    console.log('收到刷新我的代办事件')
    getToDoList();
  }
})

const goTurnUserGuideFun = () => {
  eventBus.emit('turnUserGuide', true);
}

const visibilitychange = () => {
  if (document.visibilityState === 'visible') {
    getToDoList();
  }
}
onMounted(() => {
  getToDoList();

  initThemeList();

  document.removeEventListener("visibilitychange", visibilitychange);
  document.addEventListener("visibilitychange", visibilitychange);

  const lang = localStorage.getItem('userLang');
  if (lang) {
    currentLangKey.value = lang;
  }
  themeEn.value = useSettingsStore().theme;
})
</script>

<style lang="scss" scoped>
@import "@/assets/styles/variables.module.scss";

:deep(.el-select .el-input__wrapper) {
  height: 30px;
}

.flex {
  display: flex;
}

.align-center {
  align-items: center;
}

.header {
  //position: fixed;
  top: 0;
  box-sizing: border-box;
  z-index: 99;
  display: flex;
  justify-content: space-between;
  //width: 100vw;
  height: 60px;
  padding: 0 10px 0 16px;
  border-bottom: 1px solid #f1f1f2;
  background: rgba($color: #fff, $alpha: 0.94);
  backdrop-filter: blur(8px);
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.09);

  .logo-container {
    width: 120px;
  }

  .breadcrumb-container {
    float: left;
  }

  .header-search {
    max-width: 400px;
    width: 100%;
    margin: 0 20px 0 20px;
    line-height: 56px;
  }

  .right-menu {
    width: 100%;
    margin-left: auto;
    height: 100%;
    line-height: 60px;
    display: flex;
    justify-content: flex-end;

    &:focus {
      outline: none;
    }

    &.w100 {
      .global-toolbar {
        span {
          width: 100px;
        }
      }
    }

    .right-menu-item {
      display: inline-block;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background 0.3s;

        &:hover {
          background: rgba(0, 0, 0, 0.025);
        }
      }
    }

    .global-toolbar {
      display: flex;
      align-items: center;
      gap: 6px;

      .el-tooltip__trigger:nth-child(3) {
        .svg-icon {
          font-size: 40px;
        }
      }

      .svg-icon {
        outline: none;
        margin-right: 20px;
        cursor: pointer;
        font-size: 20px;
        fill: #666;
      }

      .iconfont {
        outline: none;
        margin-right: 20px;
        cursor: pointer;
        font-size: 20px;
        fill: #666;

        &.active {
          color: var(--el-color-primary);
        }
      }

      .item {
        margin-top: 5px;
      }

      .tool-bar-title {
        left: -10px;
        position: relative;
      }

      span {
        width: 80px;
        cursor: pointer;
        display: flex;
        align-items: center;
      }
    }

    // 头像
    .avatar-container {
      .avatar-wrapper {
        margin-top: 14px;
        position: relative;
      }

      .user-avatar {
        cursor: pointer;
        width: 30px;
        height: 30px;
        border-radius: 30px;
        vertical-align: middle;
      }
    }
  }
}

:deep(.el-badge__content.is-fixed.is-dot) {
  right: 28px;
  top: 20px;
}

.el-radio-group .el-radio {
  width: 100%;
}

.choose-btn {
  cursor: pointer;
}

.chooose-lang {
  li {
    margin-bottom: 10px;
    cursor: pointer;

    &.on {
      color: var(--el-color-primary);
    }
  }
}

.user-popup {
  :deep(.el-tooltip__trigger:nth-child(2)) {
    background: #000;
  }
}

.search-input {
  position: relative;
  width: 100%;
  height: 36px;
  //margin-right: 20px;

  :deep(.el-input__wrapper) {
    border: 1px solid var(--el-color-primary);
    border-radius: 8px;
    box-shadow: none;
  }

  :deep(.el-input-group__append) {
    position: absolute;
    right: 4px;
    box-shadow: none;
    background-color: unset;

    .el-button {
      width: 72px;
      height: 30px;
      background-color: var(--el-color-primary) !important;
      border-color: var(--el-color-primary) !important;
      border-radius: 6px;
      color: #fff !important;

      &:hover {
        border-radius: 6px;
      }
    }
  }
}

:deep(.tour-box) {
  display: block !important;
}
</style>
