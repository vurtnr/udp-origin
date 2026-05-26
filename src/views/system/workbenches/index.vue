<template>
  <div v-if="props.from != 'indexCardDialog'" style="height: 100%;">
    <!-- 非工作台路由 -->
    <div class="default-header" :style="defaultHeaderStyle"
      v-if="(!isWorkbenches || isPublishContentMode) && isShowHeader">
      <div class="default-title" v-if="headerVisible">
        <el-row>
          <el-col :span="8">
            <el-form-item :label="getLangLabel('WB-INDEX-0015')" style="margin-right: 10px;margin-top: 14px;">
              <el-input v-model="pageTitle" :placeholder="getLangLabel('WB-INDEX-0016')" :disabled="pageId === '1'"
                maxlength="30" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <!-- {{getLangLabel('MC0001-9')}}： -->
            <el-form-item :label="getLangLabel('MC0001-9')" style="margin-right: 10px;margin-top: 14px;">
              <el-input v-model="homeDesc" :placeholder="getLangLabel('DATA-MARKET-0023')" :disabled="pageId === '1'"
                maxlength="200" show-word-limit />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <!-- {{getLangLabel('DATA-WGY-WORKBENCH-076') }} -->
            <el-form-item :label="getLangLabel('DATA-WGY-WORKBENCH-076')" style="margin-right: 10px;margin-top: 14px;">
              <el-input v-model="roleModuleCode" :placeholder="getLangLabel('DATA-MARKET-0023')"
                :disabled="pageId === '1'" />
            </el-form-item>
          </el-col>
        </el-row>
      </div>
      <div class="default-right" v-if="headerVisible">
        <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0017')" placement="bottom">
          <i class="iconfont icon-fuzhiyiyou" @click="openCopyDialog"></i>
        </el-tooltip>
        <!-- <el-tooltip effect="dark" content="预览" placement="bottom">
          <i class="iconfont icon-yulan" @click="toPcView"></i>
        </el-tooltip> -->
        <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0018')" placement="bottom">
          <i class="iconfont icon-baocun" @click="saveConfig"></i>
        </el-tooltip>
        <el-tooltip effect="dark" :content="getLangLabel('DATA-WGY-WORKBENCH-084')" placement="bottom"
          v-if="(homeType === '0' || isPublishContentMode)">
          <i class="iconfont icon-fabu" @click="publishConfig2"></i>
        </el-tooltip>
        <el-tooltip effect="dark" :content="getLangLabel('DATA-WGY-WORKBENCH-092')" placement="bottom"
          v-if="(homeType === '0' || isPublishContentMode) && !shouldHidePublishApp">
          <i class="iconfont icon-addPlus" @click="publishConfig"></i>
        </el-tooltip>
        <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0020')" placement="bottom">
          <i class="iconfont icon-tuichu" @click="toManager"></i>
        </el-tooltip>
      </div>
      <div v-if="(isAdd || isEdit) && !headerVisible">
        <el-button type="primary" @click="back">{{ getLangLabel('WB-INDEX-0021') }}
        </el-button>
      </div>
    </div>
    <!-- pc端-->
    <div class="home-index" :class="route.name == 'redirectReport' ? 'homeIndexNoMargin' : ''" v-show="viewType === 'pc'">
      <!-- 全屏标题头部 -->
      <div class="workbench-fullscreen-header">
        <img src="@/assets/logo/Logo.png" class="fullscreen-header-logo" alt="logo" />
        <span class="fullscreen-header-title">{{ fullscreenTitle }}</span>
      </div>
      <div class="home-index-header" v-if="saveFlag && isCopyNew">
        <div class="home-index-header-content">
          <div class="hform">
            {{ getLangLabel('WB-INDEX-0015') }}：
            <el-input v-model="pageTitle" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="200" show-word-limit />
          </div>
          <div class="iform hform">
            {{ getLangLabel('MC0001-9') }}：
            <el-input v-model="homeDesc" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="200" show-word-limit />
          </div>
        </div>
        <div class="home-index-header-content">
          <span class="home-index-header-msg">
            {{ '已复制为个人工作台,你也可以编辑后保存' }}
          </span>
          <el-button type="primary" @click="handlePublishContent"
            v-if="isYw">{{ getLangLabel('DATA-WGY-WORKBENCH-085') }}</el-button>
          <el-button type="primary" @click="saveAsDialogFn">{{ getLangLabel('DATA-WGY-WORKBENCH-063') }}</el-button>
          <el-button @click="closeSaveHeader2">{{ getLangLabel('DATA-WGY-WORKBENCH-021') }}</el-button>
        </div>
      </div>

      <div class="home-index-header" v-if="saveFlag && (isZj || isZjCard || isNewWork || isNewWorkBb || isZjBb)">
        <div class="home-index-header-content">
          <div class="hform">
            {{ getLangLabel('WB-INDEX-0015') }}：
            <el-input v-model="pageTitle" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="200" show-word-limit />
          </div>
          <div class="iform hform">
            {{ getLangLabel('MC0001-9') }}：
            <el-input v-model="homeDesc" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="200" show-word-limit />
          </div>
        </div>
        <div class="home-index-header-content">
          <span class="home-index-header-msg">
            {{ '已追加工作台内容，你可以编辑内容或布局' }}
          </span>
          <el-button type="primary" @click="handlePublishContent"
            v-if="isYw">{{ getLangLabel('DATA-WGY-WORKBENCH-085') }}</el-button>
          <el-button type="primary" @click="saveConfig(true)" v-if="hometype == 1">{{ '保存' }}</el-button>
          <el-button type="primary" @click="saveAsDialogFn" v-else>{{ getLangLabel('DATA-WGY-WORKBENCH-063')
            }}</el-button>
          <el-button @click="closeSaveHeader2">{{ getLangLabel('DATA-WGY-WORKBENCH-021') }}</el-button>
        </div>
      </div>

      <div class="home-index-header"
        v-if="saveFlag && !isZjCard && !isZjBb && !isNewWork && !isNewWorkBb && !isCopyNew && !isZj && !isPublishContentMode">
        <div class="home-index-header-content">
          <div class="hform">
            {{ getLangLabel('WB-INDEX-0015') }}：
            <el-input v-model="pageTitle" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="30" show-word-limit />
          </div>
          <div class="iform hform">
            {{ getLangLabel('MC0001-9') }}：
            <el-input v-model="homeDesc" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
              :disabled="pageId === '1'" maxlength="200" show-word-limit />
          </div>
        </div>
        <div class="home-index-header-content" v-if="isNewBranch">
          <el-button type="primary" @click="handlePublishContent"
            v-if="isYw">{{ getLangLabel('DATA-WGY-WORKBENCH-085') }}</el-button>
          <el-button type="primary" @click="saveAsDialogFn">{{ getLangLabel('RP0001-1') }}</el-button>
          <el-button @click="closeSaveHeader">{{ getLangLabel('DATA-WGY-WORKBENCH-021') }}</el-button>
        </div>
        <div class="home-index-header-content" v-else>
          <span class="home-index-header-msg">
            {{ getLangLabel('DATA-WGY-WORKBENCH-019') }}
          </span>
          <el-button type="primary" @click="handlePublishContent"
            v-if="chooseWorkBenchesHomeType !== '0' && isYw">{{ getLangLabel('DATA-WGY-WORKBENCH-085') }}</el-button>
          <el-button type="primary" @click="saveConfig(true)" v-if="chooseWorkBenchesHomeType == '1'">{{
            getLangLabel('DATA-WGY-WORKBENCH-062') }}</el-button>
          <el-button type="primary" @click="saveAsDialogFn" v-if="chooseWorkBenchesHomeType == '1'">{{
            getLangLabel('DATA-WGY-WORKBENCH-027') }}</el-button>
          <el-button type="primary" @click="saveAsDialogFn" v-else>{{ getLangLabel('DATA-WGY-WORKBENCH-064')
          }}</el-button>
          <el-button @click="closeSaveHeader">{{ getLangLabel('DATA-WGY-WORKBENCH-021') }}</el-button>
        </div>

      </div>
      <div class="home-index-header m-t-12" v-if="newHomePage && isWorkbenches">

        <div class="home-index-header-content">
          {{ getLangLabel('DATA-WGY-WORKBENCH-048') }}： {{ newHomePage.homeName }}
        </div>
        <div class="home-index-header-content">
          <el-button type="primary" @click="chooseWorkBenches('chat')">{{ getLangLabel('MS0001-24') }}</el-button>
          <el-button type="primary" @click="closeWorkBenches">{{ getLangLabel('MS0001-GL-2') }}</el-button>
        </div>
      </div>
       <FilterComponent v-if="showFilterComponent" />
      <div class="setting-btn root" v-if="route.name != 'redirectReport'">
        <div class="setting-btn move-btn">
          <div>
            <div class="target" :class="{ 'h-reset': !(isWorkbenches && !isPreview) }" ref="targetRef">
              <span class="moveable-area"><i class="iconfont icon-yidongheng" v-if="!isPreview"></i></span>
              <div style="position: relative;height: calc(100% - 30px);">
                <div class="setting-btn">
                  <el-tooltip effect="dark" :content="'筛选器'" placement="left">
                    <span @click="showFilterComponent = !showFilterComponent"><el-icon><Filter /></el-icon></span>
                  </el-tooltip>
                </div>
                <el-popover placement="left-start"
                  v-if="route.name != 'add-workbenches' && route.name != 'edit-workbenches'" :width="860"
                  trigger="click" :teleported="false" ref="todoPopover" :popper-style="{ maxHeight: '576px' }">
                  <template #reference>
                    <div class="setting-btn todo-btn" id="workRargetRightTodo">
                      <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0001')" placement="top">
                        <span class="rotate-text">
                          <svg version="1.1" width="18px" height="19px">
                            <g transform="matrix(1 0 0 1 -1967 -405 )">
                              <path
                                d="M 9 18.1517857142857  C 9.11538461538462 18.1517857142857  9.17307692307693 18.0952380952381  9.17307692307692 17.9821428571429  C 9.17307692307693 17.8690476190476  9.11538461538462 17.8125  9 17.8125  C 8.57451923076923 17.8125  8.20853365384616 17.6622953869048  7.90204326923077 17.3618861607143  C 7.59555288461539 17.0614769345238  7.44230769230769 16.7027529761905  7.44230769230769 16.2857142857143  C 7.44230769230769 16.172619047619  7.38461538461539 16.1160714285714  7.26923076923077 16.1160714285714  C 7.15384615384615 16.1160714285714  7.09615384615385 16.172619047619  7.09615384615385 16.2857142857143  C 7.09615384615385 16.8017113095238  7.28185096153846 17.2417224702381  7.65324519230769 17.6057477678571  C 8.02463942307692 17.9697730654762  8.47355769230769 18.1517857142857  9 18.1517857142857  Z M 4.84615384615385 6.10714285714286  C 4.84615384615385 9.86755952380953  3.88701923076923 12.8080357142857  1.96875 15  L 16.03125 15  C 14.1129807692308 12.8080357142857  13.1538461538462 9.86755952380953  13.1538461538462 6.10714285714286  C 13.1538461538462 5.74665178571428  13.0673076923077 5.37555803571428  12.8942307692308 4.99386160714286  C 12.7211538461538 4.61216517857143  12.4723557692308 4.24813988095238  12.1478365384615 3.90178571428572  C 11.8233173076923 3.55543154761905  11.3852163461538 3.27092633928572  10.8335336538462 3.04827008928572  C 10.2818509615385 2.82561383928572  9.67067307692308 2.71428571428572  9 2.71428571428572  C 8.32932692307692 2.71428571428572  7.71814903846154 2.82561383928572  7.16646634615385 3.04827008928572  C 6.61478365384615 3.27092633928572  6.17668269230769 3.55543154761905  5.85216346153846 3.90178571428572  C 5.52764423076923 4.24813988095238  5.27884615384615 4.61216517857143  5.10576923076923 4.99386160714286  C 4.93269230769231 5.37555803571428  4.84615384615385 5.74665178571428  4.84615384615385 6.10714285714286  Z M 17.015625 13.9955357142857  C 17.3112980769231 14.3206845238095  17.6394230769231 14.6316964285714  18 14.9285714285714  C 18 15.296130952381  17.8629807692308 15.6142113095238  17.5889423076923 15.8828125  C 17.3149038461538 16.1514136904762  16.9903846153846 16.2857142857143  16.6153846153846 16.2857142857143  L 11.7692307692308 16.2857142857143  C 11.7692307692308 17.0349702380952  11.4987980769231 17.6746651785714  10.9579326923077 18.2047991071429  C 10.4170673076923 18.7349330357143  9.76442307692308 19  9 19  C 8.23557692307692 19  7.58293269230769 18.7349330357143  7.04206730769231 18.2047991071429  C 6.50120192307692 17.6746651785714  6.23076923076923 17.0349702380952  6.23076923076923 16.2857142857143  L 1.38461538461538 16.2857142857143  C 1.00961538461538 16.2857142857143  0.685096153846154 16.1514136904762  0.411057692307692 15.8828125  C 0.137019230769231 15.6142113095238  0 15.296130952381  0 14.9285714285714  C 0.360576923076923 14.6316964285714  0.688701923076923 14.3206845238095  0.984375 13.9955357142857  C 1.28004807692308 13.6703869047619  1.58653846153846 13.248046875  1.90384615384615 12.728515625  C 2.22115384615385 12.208984375  2.48978365384615 11.6488095238095  2.70973557692308 11.0479910714286  C 2.9296875 10.4471726190476  3.10997596153846 9.71912202380953  3.25060096153846 8.86383928571428  C 3.39122596153846 8.00855654761905  3.46153846153846 7.08965773809524  3.46153846153846 6.10714285714286  C 3.46153846153846 5.03273809523809  3.88341346153846 4.03431919642857  4.72716346153846 3.11188616071428  C 5.57091346153846 2.189453125  6.67788461538462 1.62927827380952  8.04807692307692 1.43136160714286  C 7.99038461538462 1.29706101190476  7.96153846153846 1.15922619047619  7.96153846153846 1.01785714285714  C 7.96153846153846 0.735119047619047  8.0625 0.494791666666666  8.26442307692308 0.296875  C 8.46634615384616 0.098958333333334  8.71153846153846 0  9 0  C 9.28846153846154 0  9.53365384615385 0.098958333333334  9.73557692307692 0.296875  C 9.9375 0.494791666666666  10.0384615384615 0.735119047619047  10.0384615384615 1.01785714285714  C 10.0384615384615 1.15922619047619  10.0096153846154 1.29706101190476  9.95192307692308 1.43136160714286  C 11.3221153846154 1.62927827380952  12.4290865384615 2.189453125  13.2728365384615 3.11188616071428  C 14.1165865384615 4.03431919642857  14.5384615384615 5.03273809523809  14.5384615384615 6.10714285714286  C 14.5384615384615 7.08965773809524  14.6087740384615 8.00855654761905  14.7493990384615 8.86383928571428  C 14.8900240384615 9.71912202380953  15.0703125 10.4471726190476  15.2902644230769 11.0479910714286  C 15.5102163461538 11.6488095238095  15.7788461538462 12.208984375  16.0961538461538 12.728515625  C 16.4134615384615 13.248046875  16.7199519230769 13.6703869047619  17.015625 13.9955357142857  Z "
                                fill-rule="nonzero" fill="var(--el-color-primary)" stroke="none"
                                transform="matrix(1 0 0 1 1967 405 )" />
                            </g>
                          </svg>
                          <!-- <span v-if="todoTotal == 0"  class="todoEmptyTotalClass">{{ todoTotal }}</span> -->
                          <span v-if="todoTotal > 99" class="todoTotalClass">99+</span>
                          <span v-else-if="todoTotal > 0" class="todoTotalClass">{{ todoTotal }}</span>
                        </span>
                      </el-tooltip>
                    </div>
                  </template>
                  <template #default>
                    <my-to-do @getTotal="getTotal" @close="todoPopover.hide()" />
                  </template>
                </el-popover>
                <div class="setting-btn full-screen-btn" id="workRargetRightScreen"
                  :class="lang === 'en' ? 'en-list-btn-full' : ''" v-if="isWorkbenches && !isPreview"
                  @click="toFullScreen">
                  <el-tooltip effect="dark"
                    :content="isFullScreen ? getLangLabel('WB-INDEX-0003') : getLangLabel('WB-INDEX-0002')"
                    placement="left">
                    <span><i class="iconfont icon-fullscreen-line"></i></span>
                  </el-tooltip>
                  <!-- <span>
                    <span class="ver-text" v-if="isFullScreen" :class="lang==='en'?'en-list-btn1':''">
                      {{getLangLabel('WB-INDEX-0003')}}
                    </span>
                    <span class="ver-text" :class="lang==='en'?'en-list-btn2':''" v-else>
                      {{getLangLabel('WB-INDEX-0002')}}
                    </span>
                  </span> -->
                </div>
                <div class="setting-btn full-screen-btn" :class="lang === 'en' ? 'en-list-btn-full' : ''"
                  v-if="isAdd || isEdit" @click="toAppView">
                  <el-tooltip effect="dark" :content="getLangLabel('DATA-COMMON-0090')" placement="left">
                    <span><el-icon>
                        <Iphone />
                      </el-icon></span>
                  </el-tooltip>
                  <!-- <span>
                    <i class="iconfont icon-fullscreen-line"></i>
                    <span class="ver-text app-ver-text" :class="lang==='en'?'en-list-btn1':''">
                      {{getLangLabel('DATA-COMMON-0090')}}
                    </span>
                  </span> -->
                </div>
                <!-- 配置按钮：鼠标移入打开抽屉 -->
                <div class="setting-btn todo-st" id="workRargetRightSetting"
                  :class="{ 'top-reset': !(isWorkbenches && !isPreview), 'en-list-btn': lang === 'en' }"
                  @mouseenter="handleConfigMouseEnter" v-if="!isPreview">
                  <span><i class="iconfont icon-settings-3-fill"></i></span>
                </div>
                <!-- 分享截图 -->
                <!-- <div class="setting-btn" v-if="route.name != 'add-workbenches' && route.name != 'edit-workbenches'" @click="handleSelectUsers(true)">
                <span><el-icon>
                    <Share />
                  </el-icon></span>
              </div> -->

                <!-- 配置抽屉：使用原生事件处理鼠标移入移出 -->
                <el-drawer ref="drawerRef" append-to-body v-model="drawer" direction="rtl" class="my-custom-drawer"
                  :modal="true" :show-close="true" @opened="handleDrawerOpened" @close="handleDrawerClose">
                  <template #header>
                    <div>
                      <img src="../../../assets/images/tianhe/u1587.svg" />
                      <!-- <i class="iconfont icon-settings-3-fill"></i> -->
                      <span>{{ getLangLabel('WB-INDEX-0005') }}</span>
                    </div>
                  </template>
                  <!-- 我的工作台区域 -->
                  <div class="sub-tlt sub-add" v-if="!headerVisible">

                    <div class="btns">
                      <el-button type="primary" size="small" @click="clearWorkBenches">{{
                        getLangLabel('DATA-WGY-WORKBENCH-032')
                        }}</el-button>
                      <el-button type="primary" size="small" @click="eidtWorkBenches">{{
                        getLangLabel('WB-INDEX-RP-0008') }}</el-button>
                    </div>
                    <div class="current-workbench-title">
                      <span class="currTip">{{ getLangLabel('DATA-WGY-WORKBENCH-026') }}：</span>
                      <span class="workbench-title-text">{{ pageTitle }}</span>
                    </div>
                    <!--                    <el-button type="primary" size="small"-->
                    <!--                               @click="chooseWorkBenches('choose')">{{ getLangLabel('DATA-COMMON-0021') }}</el-button>-->
                  </div>

                  <!--工作台选择区域 -->
                  <div class="workbench-select-area" v-if="!headerVisible">
                    <div class="workbench-select-header">
                      <el-input v-model="workbenchKeyword" :placeholder="getLangLabel('DATA-APP-021')" clearable
                        size="default" style="width: 160px;" @input="handleWorkbenchSearch">
                        <template #prefix>
                          <el-icon>
                            <Search />
                          </el-icon>
                        </template>
                      </el-input>
                      <el-radio-group v-model="workbenchType" size="small" @change="handleWorkbenchTypeChange">
                        <el-radio-button :value="1">{{ getLangLabel('DATA-WGY-WORKBENCH-024') }}</el-radio-button>
                        <el-radio-button :value="0">{{ getLangLabel('DATA-WGY-WORKBENCH-025') }}</el-radio-button>
                      </el-radio-group>
                    </div>
                    <div class="workbench-list" v-loading="workbenchLoading">
                      <div v-for="item in workbenchList" :key="item.id" class="workbench-item"
                        @click="handleSelectWorkbench(item)">
                        <div class="workbench-item-left">
                          <el-radio v-model="selectedWorkbenchId" :value="item.id">
                            <el-tooltip :content="item.homeDesc || getLangLabel('DATA-WGY-WORKBENCH-090')"
                              placement="top" :show-after="500">
                              <span class="workbench-name">
                                {{ item.homeName }}
                                <span class="new-tag" v-if="item.readOrNot == 0">new</span>
                              </span>
                            </el-tooltip>
                          </el-radio>
                        </div>
                        <div class="workbench-item-right">
                          <el-button v-if="workbenchType === 1 && item.id !== pageId" type="danger" link size="small"
                            @click.stop="handleDeleteWorkbench(item)">{{ getLangLabel('RP0001-47') }}</el-button>
                        </div>
                      </div>
                      <el-empty v-if="(workbenchList || []).length === 0 && !workbenchLoading"
                        :description="getLangLabel('DATA-MARKET-0007')" :image-size="60" />
                    </div>
                  </div>

                  <p v-if="newHomePage" class="new-drawer-home">
                    <span>*</span>
                    {{ getLangLabel('DATA-WGY-WORKBENCH-048') }}，{{ getLangLabel('DATA-WGY-WORKBENCH-053') }}
                  </p>
                  <!-- 应用组件区域 - 改造为可展开收起 -->
                  <el-collapse v-model="activeCompCollapse">
                    <el-collapse-item :title="getLangLabel('DATA-WGY-WORKBENCH-044')" name="appComp">
                      <template #title>
                        <span class="sub-tlt sub-tlt-p">{{ getLangLabel('DATA-WGY-WORKBENCH-044') }}</span>
                      </template>
                      <ul class="comp-list">
                        <li v-for="comp in compList1" class="comp-item">
                          <img :src="comp.imgUrl" class="comp-item-img" />
                          <div class="comp-item-title">{{ comp.title }}</div>
                          <div class="comp-item-oper">
                            <el-switch v-if="comp.isOne" size="small" :model-value="isAddedComp(comp)"
                              @change="(val) => changeCompStatus(val, comp)"></el-switch>
                            <el-button circle type="primary" plain size="small" @click="addCompToPage(comp)"
                              v-else>+</el-button>
                          </div>
                        </li>
                      </ul>
                    </el-collapse-item>
                  </el-collapse>
                  <!-- 自定义组件区域 -->
                  <el-collapse v-model="activeCustomCollapse">
                    <el-collapse-item :title="getLangLabel('DATA-WGY-WORKBENCH-045')" name="customComp">
                      <template #title>
                        <span class="sub-tlt sub-tlt-p">{{ getLangLabel('DATA-WGY-WORKBENCH-045') }}</span>
                      </template>
                      <ul class="comp-list">
                        <li v-for="comp in compList2" class="comp-item">
                          <img :src="comp.imgUrl" class="comp-item-img" />
                          <div class="comp-item-title">{{ comp.title }}</div>
                          <div class="comp-item-oper">
                            <el-switch v-if="comp.isOne" size="small" :model-value="isAddedComp(comp)"
                              @change="(val) => changeCompStatus(val, comp)"></el-switch>
                            <el-button circle type="primary" plain size="small" @click="addCompToCanvas(comp)"
                              v-if="!comp.isOne && comp.name !== 'Tool'">+</el-button>
                            <el-button circle type="primary" plain size="small" @click="addCompToPage(comp)"
                              v-if="comp.name == 'Tool'">+</el-button>
                          </div>
                        </li>
                      </ul>
                    </el-collapse-item>
                  </el-collapse>
                </el-drawer>
              </div>
            </div>
            <!--          :dragTarget="'.drag-area'"-->
            <Moveable :dragTarget="'.moveable-area'" :target="targetRef" :draggable="true" :snappable="true"
              :bounds="bounds" @drag="onDrag" />
          </div>
        </div>
      </div>

      <div class="grid-container unselect" :class="{ 'isOperable': !isOperable }"
        :style="isFullScreen ? { 'height': '92%', 'overflow-y': 'auto' } : ''" :key="key" ref="screenshotTarget">
        <GridLayout :class="{ 'show-grid': showGrid }" v-model:layout="state.layout" :margin="state.margin" :key="key"
          :col-num="state.colNum" :row-height="state.rowHeight" :is-draggable="state.draggable && isOperable"
          :is-resizable="isOperable" :vertical-compact="true" :use-css-transforms="true">
          <GridItem v-for="(item, index) in state.layout" :key="item.i" :static="item.static" :x="item.x" :y="item.y"
            :w="item.w" :h="item.h" :i="item.i" :max-w="item.maxW" :max-h="item.maxH" :min-w="item.minW"
            :min-h="item.minH" drag-allow-from=".drag-area" class="show-drag-area"
            :class="[item.name == 'Text' && 'bg-reset', item.name == 'CardCombination' && 'scroll-grid', (item.checked) && 'grid-checked']"
            @click.native="checkGrid(item, index)" @resized="resizedEvent" @resize="() => isDrag = true"
            @move="() => isDrag = true" @moved="movedEvent" @mouseup="mouseup">
            <div class="drag-area">
              <i class="iconfont icon-yidongheng"></i>
            </div>
            <div v-show="showGrid" class="divBlock"></div>
            <!-- {{ getRawComp(item.name) }} -->
            <div v-if="item.name == 'CardCombination'" class="handldPreview">
              <el-button icon="ZoomIn" class="zoom-btn" @click="showZoomPreview(item)"></el-button>
            </div>
            <component :class="item.name == 'CardCombination' &&'grid-content'" ref="layoutItemRef" :is="getRawComp(item.name)" :width="item.w" :height="item.h" :info="item"
              :parentRowHeight="state.rowHeight" :parentRowWidth="state.rowWidth" :enable="false" :id="item.id"
              :editFlag="!(!saveFlag && !headerVisible)" @sizeChange="info => sizeChange(info, item)" v-if="item.id"
              @resizeComp="(newH) => combinationResize(item, newH)" @change="(info) => changeCompInfo(info, item)"
              @delete="deleteComp" @loadIndexCard="metaData => loadIndexCard(metaData, item)" :key="item.i"></component>
          </GridItem>
        </GridLayout>
      </div>

      <el-dialog :title="getLangLabel('WB-INDEX-0022')" v-model="copyVisible" width="500px" class="publish-dialog"
        append-to-body @close="copyDialogCancel">
        <p class="copy-tips"><img src="@/assets/images/firstPage/caliberIcon.svg" />{{ getLangLabel('WB-INDEX-0023') }}
        </p>
        <el-form ref="copyFormRef" label-width="auto" :model="copyData" :rules="rules">
          <el-form-item :label="`${getLangLabel('WB-INDEX-0024')}：`" prop="pageId" style="margin-right: 0;">
            <el-select v-model="copyData.pageId" :placeholder="getLangLabel('WB-INDEX-0025')" style="width: 100%;">
              <el-option v-for="item in pageList" :key="item.id" :label="item.homeName" :value="item.id"
                :disabled="item.id == 1" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="copyDialogCancel">{{ getLangLabel('WB-INDEX-0026') }}</el-button>
            <el-button type="primary" @click="copyDialogConfirm">{{ getLangLabel('WB-INDEX-0027') }}</el-button>
          </div>
        </template>
      </el-dialog>
      <Modal v-model:visible="chooseIndexVisible" :footer="null" centered :width="1205"
        :bodyStyle="{ 'overflow-y': 'auto' }" destroyOnClose :maskClosable="false">
        <template #title>
          <div class="dialog-title">
            <span>{{ getLangLabel('WB-INDEX-0034') }}</span>
            <el-button type="primary" link @click="goToMore">{{ getLangLabel('DATA-COMMON-0071') }} >></el-button>
          </div>
        </template>
        <dataIndex @chooseCard="(item) => chooseCardItem(item)"
          :pageType="!isWorkbenches ? 'addIndex2WorkBenches' : 'workbench'" :layout="state.layout" />
      </Modal>
      <tool-dialog ref="toolRef" />
      <el-dialog :title="zoomPreviewTitle" v-model="zoomPreviewVisible" width="85%" class="zoom-preview-dialog" >
        <div class="zoom-preview-content">
          <img v-if="zoomPreviewImage" :src="zoomPreviewImage" alt="预览图" class="preview-image" />
        </div>
      </el-dialog>
    </div>
    <!-- app端 -->
    <div v-if="viewType === 'app'" class="app-view">
      <div>
        <iframe id="appIframe" :key="iframeKey" :src="`${appIndexUrl}?from=pc&token=${getToken()}&lang=${lang}`"
          @load="appIframeLoad" frameborder="0" width="400px" height="100%" />
      </div>
      <div v-loading="iframeLoading">
        <app-comp-sort :layout="appLayout" :comp-list1="compList1" :comp-list2="compList2"
          @update-layout="updateAppLayout"></app-comp-sort>
      </div>
      <div class="setting-btn full-screen-btn" :class="lang === 'en' ? 'en-list-btn-full' : ''" style="top: 292px;"
        @click="toPCView">
        <el-tooltip effect="dark" :content="getLangLabel('DATA-COMMON-0092')" placement="left">
          <span><el-icon>
              <Monitor />
            </el-icon></span>
        </el-tooltip>
        <!-- <span>
          <i class="iconfont icon-fullscreen-line"></i>
          <span class="ver-text pc-ver-text" :class="lang==='en'?'en-list-btn1':''">
            {{getLangLabel('DATA-COMMON-0092')}}
          </span>
        </span> -->
      </div>
    </div>
    <select-user ref="selectRef" />
    <select-user2 ref="selectRef2" :fileUrl="fileUrl" :reportObjList="reportObjList" :pageTitle="pageTitle"
      :pageId="pageId" />

    <!--发布（立即 定时）-->
    <el-dialog :title="getLangLabel('WB-INDEX-0028')" v-model="publishType.visible" width="500px" class="publish-dialog"
      @close="publishCloseCallBack">
      <div class="publish-box">
        <el-radio-group v-model="publishType.optType" @change="changePublishOpr">
          <el-radio value="1" key="1">{{ getLangLabel('WB-INDEX-0029') }}</el-radio>
          <el-radio value="2" key="2">{{ getLangLabel('WB-INDEX-0030') }}</el-radio>
        </el-radio-group>
        <p v-if="publishType.optType == '2'">
          <el-date-picker v-model="publishType.date" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD"
            :editable="false" :placeholder="getLangLabel('WB-INDEX-0031')" :disabled-date="disableDate"
            style="width: 160px;" @change="changeDate"></el-date-picker>
          <el-select v-model="publishType.time" :placeholder="getLangLabel('WB-INDEX-0032')"
            style="width: 140px;margin-left: 10px;" :disabled="!publishType.date">
            <el-option v-for="item in timeOptions" :key="item.value" :label="item.label" :value="item.value"
              :disabled="item.disabled" />
          </el-select>
        </p>
        <p><span style="color:red;font-size:12px;font-weight:bold">*</span>{{ getLangLabel('WB-INDEX-0033') }}
        </p>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="publishType.visible = false">{{ getLangLabel('WB-INDEX-0026') }}</el-button>
          <el-button @click="submitPublish" type="primary">{{ getLangLabel('WB-INDEX-0027') }}</el-button>
        </div>
      </template>
    </el-dialog>
    <el-drawer :title="'发布内容'" v-model="ishowTjPublish" direction="rtl" width="1100px" top="5vh" :footer="null"
      :close-on-click-modal="false" :close-on-press-escape="false" destroy-on-close append-to-body
      class="add-index-dialog" @close="isClickPublish = false">
      <addTjMarket @closeDrawer="closeDrawer"></addTjMarket>
    </el-drawer>
    <cardConfigDrawer ref="cardConfigRef" :key="'cardConfigDrawerIndex'" @saved="handleCardSaved"
      @reload="handleCardReload"></cardConfigDrawer>
  </div>
</template>
<script setup>
import { reactive, nextTick, computed  } from 'vue';
import eventBus from "@/utils/eventBus"
import { GridLayout, GridItem } from 'vue-grid-layout-v3';
import compMap from "@/views/system/workbenches/compMap";
import layoutSetting from "@/views/system/workbenches/layoutSetting";
import { ElForm, ElMessageBox } from "element-plus";
import useUserStore from '@/store/modules/user'
import MyToDo from "./templates/myToDo.vue";
import CardImg from '@/assets/images/tianhe/u1579.svg';
import FilterImg from '@/assets/images/tianhe/filter.svg';
import StateImg from '@/assets/images/tianhe/u1577.svg';
import ReportImg from '@/assets/images/tianhe/u1581.svg';
import NewsImg from '@/assets/images/tianhe/u1617.svg';
import ImageImg from '@/assets/images/tianhe/u1611.svg';
import TextImg from '@/assets/images/tianhe/u1616.svg';
import CardConfigDrawer from '@/views/indexCard/components/cardConfigDrawer.vue'
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue';
import FilterComponent from "./templates/filter.vue";      // 筛选组件模板
/**
 * 分享截图lib
 */
import html2canvas from 'html2canvas';
import WorkBenchDrawer from './components/WorkBenchDrawer.vue';
import WorkBenchDrawer1 from './components/workbenchdrawer1.vue';
import { uploadFile, batchQueryFilterRel } from "@/api/marketManage/marketManage";

import {
  getCopyHomePageList,
  getEditHomePageInfo,
  getDgHomePageInfo,
  getInitOnLine,
  onlineOrOffHomePage,
  saveHomePage,
  copyHomePage,
  getApprovingBusiCount,
  getNewHomePageMsg,
  getHomePageInfo,
  saveDefaultHomePage,
  changeHomePageReadStatus,
  getHomePageServList,
  getHomePageListByHomeType,
  delHomePage,
  queryRoleAuthHomePage,
  saveHomePageComRel
} from "@/api/system/home";
import { Search } from '@element-plus/icons-vue';
import { getIndexDetailOnLineLang } from '@/api/dataIndex/index';
import _, { get } from "lodash";
import { v4 as uuidv4 } from 'uuid';
import ToolDialog from './components/toolDialog.vue';
import useHomeStore from '@/store/modules/home';
import Moveable from "vue3-moveable";
import useLanguage from "@/configs/language";
import AppCompSort from "@/views/indexCard/components/comps/appCompSort.vue";
import { getToken } from "@/utils/auth";
import chooseWorkBenchesDialog from './components/workBenchesTableDialog'
import saveAsDialog from './components/saveAsDialog'
import { addHomepageStatistics } from "@/api/marketManage/marketManage.js";
import { getDicts } from '@/api/system/dict/data';
const { getLangLabel } = useLanguage();
const userStore = useUserStore()
const layoutItemRef = ref(null);
const refreshFlag = ref(true)
const isYw = computed(() => userStore.roles.indexOf('businessApproval') > -1)
// const isYw = ref(false)
console.log(isYw, 'isYwisYwisYwisYwisYwisYw');
import {getYongHongImg} from "@/views/report/api"

import SelectUser from "./templates/selectUser.vue";
import SelectUser2 from "./templates/selectUser2.vue";
import addTjMarket from '@/views/marketManage/addTjMarket.vue';
const ishowTjPublish = ref(false)
const reportObjList = ref([])
const screenshotTarget = ref(null);
const canvasEl = ref(null)
const workbenchDrawer = ref(null)
const cardConfigRef = ref()

const props = defineProps({
  //我的配置,从工作台传过来
  myStateData: {    //渲染数据
    type: Object,
    default: () => null,
  },
  from: {    //来源
    type: String,
    default: ''
  },
  homepageId: {
    type: String,
    default: ''
  },
  // 工作台名称 - 用于报表访问页面全屏标题显示
  workbenchName: {
    type: String,
    default: ''
  }
})
const emit = defineEmits(['refresh'])    //事件对象
const targetRef = ref(null);
const selectRef = ref(null)
const zoomPreviewVisible = ref(false);
const zoomPreviewImage = ref('');
const zoomPreviewTitle = ref('');
const currentZoomItem = ref(null);
const selectRef2 = ref(null)
const bounds = { "left": 0, "top": 0, "right": 0, "bottom": 0, "position": "css" };
/**
 * 拖拽触发的方法
 */
const onDrag = e => {
  e.target.style.transform = e.transform;
};
const homeStore = useHomeStore();
const mouseup = async () => {
  isDrag.value = false;
}
const { proxy } = getCurrentInstance();   //当前页面组件实例
const router = useRouter();
const route = useRoute();
const appIndexUrl = ref(import.meta.env.VITE_APP_INDEX_URL);   //静态资源路径前缀
const iframeKey = ref(1);   //为每个iframe生成唯一的key
const chooseWorkBenchesHomeType = ref();
const iframeLoading = ref(true);    //组件加载标识
const saveFlag = ref(false);       //保存按钮
const isCopyNew = ref(false)
const isZj = ref(false)
const isZjCard = ref(false)
const isZjBb = ref(false)
const hometype = ref('0')   //追加工作台的类型
const isNewWork = ref(false)
const isNewWorkBb = ref(false)
const baseHomeId = ref('')          //id
const isSavedAfterEdit = ref(false); // 标记是否在编辑后已保存，用于控制申请上架按钮的可用性
const chooseIndexVisible = ref(false);   //控制是否显示指标卡弹窗
const key = ref(0)    //组件唯一标识
const newHomePage = ref()
const isAdd = route.name === 'add-workbenches';//新增的路由
const isEdit = route.name === 'edit-workbenches';//编辑的路由
const isWorkbenches = route.name === 'Index';//工作台的路由
const isRedirectReport = route.name === 'redirectReport';//报表详情页路由（只读模式）
const isShowHeader = !isRedirectReport
const viewType = ref('pc');    //展示模式
const appLayout = ref([]);
const isPreview = route.query.type === 'preview';//是否指标卡预览
//const isTodo = ref(false);
const headerVisible = ref(!isWorkbenches);
const isOperable = ref(false);
const toolRef = ref(ToolDialog);
const loading = ref(false);
const pageTitle = ref('');    //标题
// 全屏标题 - 在报表访问页面时优先使用父组件传递的工作台名称
const fullscreenTitle = computed(() => {
  // 报表访问页面：优先使用父组件传递的 workbenchName (即 reportInfo.reportName)
  if (isRedirectReport && props.workbenchName) {
    return props.workbenchName;
  }
  if (isRedirectReport && pageTitle.value && pageTitle.value.includes('>')) {
    return pageTitle.value.split('>').pop().trim();
  }
  return pageTitle.value;
});
const desc = ref('')
const homeDesc = ref('');     //描述
const fileUrl = ref('')
const roleModuleCode = ref('')
let pageId = route.params.id;
let homeType = isWorkbenches ? '1' : (route.params.type || '1');
const copyVisible = ref(false);
const pageList = ref([]);               //数据列表
const copyFormRef = ref(ElForm);       //ref元素
const copyData = ref({});             //复制数据
const isDrag = ref(false);
const isNewBranch = ref(false)
const sjFlag = ref(false)   //  上架状态
const rules = {
  pageId: [
    { required: true, message: `${getLangLabel('WB-INDEX-0070')}！` }
  ],
};  //校验规则

const timeOptions = ref([
  {
    value: 0,
    label: '00:00:00'
  },
  {
    value: 1,
    label: '01:00:00'
  },
  {
    value: 2,
    label: '02:00:00'
  },
  {
    value: 3,
    label: '03:00:00'
  },
  {
    value: 4,
    label: '04:00:00'
  },
  {
    value: 5,
    label: '05:00:00'
  },
  {
    value: 6,
    label: '06:00:00'
  },
  {
    value: 7,
    label: '07:00:00'
  },
  {
    value: 8,
    label: '08:00:00'
  },
  {
    value: 9,
    label: '09:00:00'
  },
  {
    value: 10,
    label: '10:00:00'
  },
  {
    value: 11,
    label: '11:00:00'
  },
  {
    value: 12,
    label: '12:00:00'
  },
  {
    value: 13,
    label: '13:00:00'
  },
  {
    value: 14,
    label: '14:00:00'
  },
  {
    value: 15,
    label: '15:00:00'
  },
  {
    value: 16,
    label: '16:00:00'
  },
  {
    value: 17,
    label: '17:00:00'
  },
  {
    value: 18,
    label: '18:00:00'
  },
  {
    value: 19,
    label: '19:00:00'
  },
  {
    value: 20,
    label: '20:00:00'
  },
  {
    value: 21,
    label: '21:00:00'
  },
  {
    value: 22,
    label: '22:00:00'
  },
  {
    value: 23,
    label: '23:00:00'
  },
]);

const showFilterComponent = ref(false);

/**当前小时 */
const currentHour = (() => {
  return new Date().getHours();
});

/**当前日期 */
const currentDate = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
});

const languageValue = ref('cn');
const themeEn = ref('blue');
const themeList = ref([
  { id: 'blue', themeName: '蓝色(默认)' },
  { id: 'red', themeName: '红色' },
  { id: 'black', themeName: '黑白' },
  { id: 'orange', themeName: '橙色' },
  { id: 'green', themeName: '绿色' },
]);
const lang = localStorage.getItem('userLang') || 'zh-cn';

const todoTotal = ref(0);
const todoPopover = ref(null);
const showGrid = ref(false);
const drawer = ref(false);
const drawerRef = ref(null); // 抽屉组件引用

// 新增：工作台选择区域相关变量
const workbenchKeyword = ref('');
const workbenchType = ref(1); // 1: 我的工作台(个人创建), 0: 系统工作台(系统配置)
const workbenchList = ref([]);
const workbenchLoading = ref(false);
const selectedWorkbenchId = ref('');

// 新增：控制应用组件和自定义组件的展开收起状态（默认展开）
const activeCompCollapse = ref(['appComp']); // 应用组件默认展开
const activeCustomCollapse = ref([]); // 自定义组件默认收起

const compList1 = ref([
  {
    id: '1', name: 'CardCombination', title: computed(() => getLangLabel('WB-INDEX-0008')),
    x: 0, y: 0, w: 12, h: 4, i: '16', static: false, minW: 2, minH: 2, isOne: false,
    imgUrl: CardImg,
    info: {},
  },
  // {
  //   id: '2', name: 'StateBoard', title: computed(()=>getLangLabel('WB-INDEX-0009')), status: false,
  //   x: 0, y: 0, w: 6, h: 8, i: '2', static: false, minW: 4, minH: 8, isOne: true,
  //   imgUrl: StateImg,
  // },
  {
    id: '2', name: 'StateNew', title: computed(() => getLangLabel('WB-INDEX-0009')), status: false,
    x: 0, y: 0, w: 24, h: 8, i: '2', static: false, minW: 4, minH: 6, maxH: 99, isOne: false,
    imgUrl: StateImg,
  },
  {
    id: '8', name: 'MyCollect', title: computed(() => getLangLabel('DATA-COMMON-0093')), status: false,
    x: 8, y: 0, w: 3, h: 4, i: '3', static: false, minW: 2, minH: 4, maxW: 3, isOne: true,
    imgUrl: NewsImg,
  },
  {
    id: '4', name: 'Report', title: computed(() => getLangLabel('WB-INDEX-0010')),
    x: 0, y: 0, w: 12, h: 4, i: '3', static: false, minW: 4, minH: 4, isOne: true,
    imgUrl: ReportImg,
    info: {},
  },
  {
    id: '5', name: 'Tool', title: computed(() => getLangLabel('DATA-COMMON-0068')),
    x: 0, y: 0, w: 2, h: 2, i: '16', static: false, minW: 1, minH: 1, isOne: false,
    imgUrl: ImageImg,
    info: {},
  },
  // {
  //   id: '9', name: 'Filter', title: '筛选器',
  //   x: 0, y: 0, w: 4, h: 2, i: '4', static: false, minW: 4, minH: 2, isOne: false,
  //   imgUrl: FilterImg,
  //   info: {},
  // },
  // {
  //   id: '3', name: 'News', title: computed(()=>getLangLabel('WB-INDEX-0011')), status: false,
  //   x: 8, y: 0, w: 6, h: 4, i: '4', static: false, minW: 3, minH: 4, isOne: true,
  //   imgUrl: NewsImg,
  // }
])
const compList2 = ref([
  {
    id: '6', name: 'Image', title: computed(() => getLangLabel('WB-INDEX-0012')),
    x: 0, y: 0, w: 4, h: 2, i: '6', static: false, minW: 2, minH: 1, isOne: false,
    imgUrl: ImageImg,
    info: {},
  },
  {
    id: '7', name: 'Text', title: computed(() => getLangLabel('WB-INDEX-0013')),
    x: 0, y: 0, w: 12, h: 1, i: '7', static: false, minW: 1, minH: 1, isOne: false,
    imgUrl: TextImg,
    info: {},
  },
  {
    id: '8', name: 'IFrame', title: computed(() => getLangLabel('WB-INDEX-0014')),
    x: 0, y: 0, w: 12, h: 4, i: '8', static: false, minW: 2, minH: 2, isOne: false,
    imgUrl: TextImg,
    info: {}
  },
]);
const approvingComCount = ref(0);
const approvingFormCount = ref(0);

const dialogVisible = ref(false);
const isFullScreen = ref(false);
const isClickPublish = ref(false)   //点击发布内容
const isPublishContentMode = ref(false) // 是否处于发布内容后的特殊模式
const shouldHidePublishApp = ref(false) // 是否隐藏发布应用按钮
// 发布内容
// 保存发布前的新建状态，用于取消时恢复
let isNewBranchBeforePublish = false;
const handlePublishContent = async () => {
  // 如果是在配置抽屉中点击的编辑按钮（即非新建状态且处于保存/编辑模式），则自动调用复制已有首页功能
  if (!isNewBranch.value && saveFlag.value) {
    handleAutoCopyPublish();
    return;
  }

  // 如果是在配置抽屉中点击的新建按钮（即新建状态），则直接进入发布内容模式，不调用复制功能
  if (isNewBranch.value) {
    isPublishContentMode.value = true;
    headerVisible.value = true;
    // 新建工作台默认为个人工作台，所以显示发布应用按钮
    shouldHidePublishApp.value = false;
    return;
  }

  homeStore.setPageTitle(pageTitle.value)
  homeStore.setDesc(homeDesc.value)
  isClickPublish.value = true
  // 保存发布前的新建状态
  isNewBranchBeforePublish = isNewBranch.value

  // 同步最新的 layout 数据到 store，确保发布内容抽屉能获取到新添加的指标卡组件
  homeStore.setLayout(state.layout)

  // 发布之前获取工作台的关联报表，传入最新的 state.layout 数据，并等待完成
  await getAllReport(state.layout)

  // 将工作台数据缓存到 localStorage，不调用 saveHomePage 接口
  // 在发布内容抽屉中保存时再同步调用 saveHomePage
  let saveData = _.cloneDeep(state);
  saveData.layout.forEach((item) => {
    item.checked = false
    if (item.name === 'CardCombination') {
      item.saved = true;
    }
  });
  saveData.bgLayout = [];

  // 缓存工作台数据到 localStorage，供发布内容抽屉使用
  const workBenchCacheData = {
    id: pageId,
    homeName: pageTitle.value,
    homeType: '0', // 发布到系统预置工作台
    homeDesc: homeDesc.value,
    roleModuleCode: roleModuleCode.value,
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    baseHomeId: baseHomeId.value,
    // 标记是否为新建工作台
    isNewBranch: isNewBranch.value
  };
  localStorage.setItem('workBenchCacheData', JSON.stringify(workBenchCacheData));

  // 等待关联报表获取完成后，再打开发布内容抽屉
  ishowTjPublish.value = true
}

const handleAutoCopyPublish = async () => {
  // 获取可复制的首页列表
  // 按照用户要求，强制使用 homeType: '0' (系统预置) 且不传 currHomeId (避免被排除)，以匹配"新建"按钮的逻辑
  try {
    const res = await getCopyHomePageList({ homeType: '0' });
    if (res.code === 200) {
      pageList.value = res.rows;

      // 自动选择当前首页工作台页面的数据
      // 尝试通过 ID 匹配
      let targetPage = pageList.value.find(item => item.id === pageId);

      // 如果没有通过 ID 匹配到，尝试通过名称匹配（作为兜底，虽然 ID 应该能匹配到）
      if (!targetPage) {
        targetPage = pageList.value.find(item => item.homeName === pageTitle.value);
      }

      if (targetPage) {
        copyData.value.pageId = targetPage.id;
        // 直接执行复制逻辑，避开弹窗表单校验
        loading.value = true;
        try {
          copyContent();
          proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
          // 等待 saveCopyConfig 完成，确保 pageId 已更新
          await saveCopyConfig();

          // 复制成功后，进入特殊模式：显示类似预置工作台管理页面的头部
          isPublishContentMode.value = true;
          headerVisible.value = true; // 确保头部可见
          // 如果在配置抽屉中选择的是系统预置标签（workbenchType === 0），则隐藏发布应用按钮
          shouldHidePublishApp.value = (workbenchType.value === 0);

        } catch (e) {
          console.error(e);
          ElMessage.error('复制失败');
        } finally {
          loading.value = false;
        }
      } else {
        // 如果没找到匹配的页面，提示用户或打开弹窗让用户选择
        // 这里根据需求，如果没有匹配到，可以回退到打开弹窗
        copyVisible.value = true;
        ElMessage.warning('未找到匹配的首页数据，请手动选择');
      }
    } else {
      ElMessage.error('获取首页列表失败');
    }
  } catch (err) {
    console.error(err);
    ElMessage.error('获取首页列表异常');
  }
}
const closeDrawer = () => {
  // 取消发布工作台之后的处理
  // 取消发布时，保持当前工作台的 pageId 不变，不恢复到之前的工作台
  // 只有在新建状态下才需要恢复 isNewBranch 标志
  if (isNewBranchBeforePublish) {
    // 新建状态：恢复新建状态标志，保留当前新建的数据
    isNewBranch.value = true
  }
  // 注意：不再恢复 pageId，因为取消发布不应该改变当前工作台的 id
  // 当前工作台可能已经保存过，pageId 已经是正确的值
  ishowTjPublish.value = false;
  isClickPublish.value = false
  // 重置发布前状态标志
  isNewBranchBeforePublish = false
  // 关闭发布内容抽屉时清除缓存，避免污染其他场景
  localStorage.removeItem('workBenchCacheData');
  localStorage.removeItem('relateReportList');
}
const dialogClose = () => {
  let data = localStorage.getItem('TY_USER_ID')
  if (data) {
    sessionStorage.setItem(data + 'user-Tip', '1')
  }
}
const checkGrid = (item, i) => {
  if (!saveFlag.value && !headerVisible.value) {
    return
  }
  state.layout[i] = {
    ...state.layout[i],
    checked: !state.layout[i].checked
  }
}
const loadMorePage = ref(null);
/**分页加载数据 */
const loadWorkBench = (layout = []) => {
  // 取消之前的分批加载（避免快速切换时多个加载并行）
  if (loadMorePage.value) {
    clearTimeout(loadMorePage.value);
    loadMorePage.value = null;
  }
  const fullLayout = layout.map(item => ({ ...item, checked: false }));

  // 分批加载配置
  const batchSize = Number(localStorage.getItem('WORKBENCH_BATCH_SIZE')) || 6;
  const waitTime = Number(localStorage.getItem('WORKBENCH_WAIT_TIME')) || 300;
  let currentBatch = 0;
  state.layout = []; // 初始化为空数组

  // 添加加载状态（可选）
  state.isLoadingLayout = true;

  // 分批加载函数
  const loadNextBatch = () => {
    try {
      const start = currentBatch * batchSize;
      const end = start + batchSize;
      const batchItems = fullLayout.slice(start, end);

      console.log(`加载第 ${currentBatch + 1} 批数据，共 ${batchItems.length} 个项目`);

      // 添加当前批次到布局
      state.layout = [...state.layout, ...batchItems];

      // 更新批次计数
      currentBatch++;

      // 如果还有更多数据，等待渲染后继续加载
      if (end < fullLayout.length) {
        nextTick(() => {
          // 可以添加微小延迟以让浏览器有喘息机会
          loadMorePage.value = setTimeout(loadNextBatch, waitTime); // 约一帧的时间
        });
      } else {
        // 所有数据加载完成
        console.log(`布局数据加载完成，共 ${fullLayout.length} 个项目`);
        state.isLoadingLayout = false;

        nextTick(() => {
          addBgEventListener();
          state.layout = fullLayout
          if (state.layout.findIndex(item => item.name === 'StateBoard') !== -1) {
            homeStore.setPopoverIsVisible(false);
          }
        });
      }
    } catch (error) {
      console.error('分批加载布局数据时出错:', error);
      state.isLoadingLayout = false;
    }
  };

  // 开始第一批加载
  nextTick(() => {
    loadNextBatch();
  });
}

//工作台元数据`
let state = reactive(_.cloneDeep(layoutSetting));
/**
 * 监听myStateData对象获取标题（pageTitle）描述（homeDesc）页面id（pageId）并加载一页数据
 */
watch(() => homeStore.id, async (newVal) => {
  newVal && (selectedWorkbenchId.value = newVal)
  console.log(selectedWorkbenchId.value, 'selectedWorkbenchId11111111111111');

}, { deep: true, immediate: true });


watch(() => props.myStateData, (v, o) => {
  if (!isMounted.value) return;
  if (!!props.myStateData && Object.keys(props.myStateData).length > 0) {
    if (pageId === undefined) {
      return
    }
    if (pageId === v.pageId) {
      return
    } else {
      let cloneDeep = _.cloneDeep(props.myStateData);
      chooseWorkBenchesHomeType.value = props.myStateData?.homeType
      // 将 homeType 存储到 store，供子组件（如 stateNew.vue）使用
      homeStore.setHomeType(props.myStateData?.homeType || '')
      // 基础数据赋值 - 直接使用原始名称，不追加日期后缀
      if (route.query.isCopyNew) {
        pageTitle.value = props.myStateData.homeName + '-个人';
      } else {
        pageTitle.value = props.myStateData.homeName || ''
      }
      homeDesc.value = props.myStateData.homeDesc || ''
      roleModuleCode.value = props.myStateData.roleModuleCode || ''
      selectedWorkbenchId.value = pageId = props.myStateData.pageId;
      console.log('#1 watch props.myStateData')
      loadWorkBench(cloneDeep.content?.layout)
    }
  }
}, { immediate: false, deep: true });


//报表组合选中工作台展示工作台内容
watch(() => props.homepageId, async (curr) => {
  if (!curr) return
  homeStore.setDefaultId(props.homepageId)
  console.log(curr, isShowHeader.value, homeStore.id, 122222);
  let workInfo = await getHomePageInfo({ id: curr })
  // 存储接口返回的 homeType 到 store，供子组件使用
  homeStore.setHomeType(workInfo.data?.homeType || '')
  // 在报表访问页面时，更新pageTitle为正确的工作台名称
  if (isRedirectReport && workInfo.data?.homeName) {
    pageTitle.value = workInfo.data.homeName
  }
  let layoutList = JSON.parse(workInfo.data?.content || "{}")?.layout || []
  clearWorkBenches()
  // let currLayout = props.myStateData.content.layout.concat(layoutList)
  //  console.log(currLayout,'currLayoutcurrLayoutcurrLayoutcurrLayoutcurrLayout');
  setTimeout(() => {
    loadWorkBench(layoutList)
  }, 1000)
}, { immediate: true })
watch(selectedWorkbenchId, (curr) => {
  localStorage.setItem('prevPageId', curr)
})
if (isEdit) {
  //初始化编辑数据
  homeStore.setDefaultId(pageId)
  getHomePageInfo({ id: pageId }).then((res) => {
    if (res.code === 200) {
      const _state = !!res.data.content ? JSON.parse(res.data.content) : [];
      appLayout.value = !!res.data.appContent ? JSON.parse(res.data.appContent) : [];
      state.layout = _state.layout || [];
      pageTitle.value = res.data.homeName ?? pageTitle.value;
      homeDesc.value = res.data.homeDesc || ''
      roleModuleCode.value = res.data.roleModuleCode || ''
      homeStore.setLayout(_state.layout || []);
      // 存储接口返回的 homeType 到 store，供子组件使用
      homeStore.setHomeType(res.data.homeType || '')
      if (state.layout && state.layout.findIndex(item => item.name === 'StateBoard') !== -1) {
        homeStore.setPopoverIsVisible(false);
      }
      const currentIndexIds = state.layout.filter((item) => item.name === 'CardCombination').map((item) => item.langConfigId) || []
      fetchFilterData(currentIndexIds.join(','))
      console.log(appLayout.value, 5656565)
      // 编辑模式下，初始加载的数据是已保存的，设置为已保存状态
      isSavedAfterEdit.value = true;
    } else {
      console.error('查询编辑数据失败');
    }
  });
}
if (isAdd) {
  homeStore.setLayout([]);
  // 新增工作台场景：清除旧的缓存数据，避免与首页工作台的缓存混淆
  localStorage.removeItem('workBenchCacheData');
  localStorage.removeItem('workBenchData');
}
let perWidth = ref(0);
const _w_h_radio = layoutSetting._w_h_radio;//格栅的宽高比

/**编辑 */
const eidtWorkBenches = () => {
  isOperable.value = true
  saveFlag.value = true

  // headerVisible.value = true
  drawer.value = false
  key.value = key.value + 1
  setTimeout(() => {
    addBgEventListener()
  }, 200);
}
//从内容详情跳转至工作台  应用为新的个人工作台
const copyNewWork = () => {
  isCopyNew.value = true
  //如果追加的报表是工作台   不需要添加报表外壳
  if (route.query.isWork == 'true') return
  clearWorkBenches()
  pageTitle.value = homeStore.getPageTitle + '-个人'
  setTimeout(() => {
    addCompToPage(compList1.value[1])

  }, 500)
}

//追加工作台
const zjWork = async () => {
  isZj.value = true
  hometype.value = route.query.homeType
  //如果追加的报表是工作台   不需要添加报表外壳
  console.log(route.query.isWork, 'routerouteroute');

  if (route.query.isWork == 'true') {
    let reportInfo = JSON.parse(localStorage.getItem('reportInfo'))
    let zjWorkInfo = await getHomePageInfo({ id: reportInfo.homepageId })
    let zjLayoutList = JSON.parse(zjWorkInfo.data?.content || "{}")?.layout || []

    // 获取现有布局
    let currentLayout = _.cloneDeep(props.myStateData.content.layout) || [];
    const targetPageId = route.query.id; // 目标工作台ID

    // 1. 处理指标卡去重
    const existingCardIds = new Set(
      currentLayout
        .filter(item => item.name === 'CardCombination')
        .map(item => item.id)
    );

    // 2. 处理报表组件 (StateNew) 合并
    const targetReportComp = currentLayout.find(item => item.name === 'StateNew');

    // 准备要添加的组件列表
    const compsToAdd = [];

    for (const item of zjLayoutList) {
      if (item.name === 'CardCombination') {
        if (!existingCardIds.has(item.id)) {
          compsToAdd.push(item);
        }
      } else if (item.name === 'StateNew') {
        if (targetReportComp) {
          // 如果现有布局已有报表组件，则合并数据
          try {
            // 获取源组件的报表
            const resSource = await getHomePageServList({
              homePageId: reportInfo.homepageId, // 源工作台ID
              componentId: item.id, // 源组件ID
              homeType: '1'
            });

            // 获取目标组件已有的报表，用于去重
            const resTarget = await getHomePageServList({
              homePageId: targetPageId,
              componentId: targetReportComp.id,
              homeType: '1'
            });

            // 使用 Map 存储每个组合下的报表 ID 集合: Map<combinationId, Set<reportId>>
            const existingReportsMap = new Map();
            if (resTarget.code === 200 && resTarget.data) {
              resTarget.data.forEach(cat => {
                const reportSet = new Set();
                cat.children?.forEach(rep => reportSet.add(rep.langConfigId));
                existingReportsMap.set(cat.langConfigId, reportSet);
              });
            }

            if (resSource.code === 200 && resSource.data) {
              // 遍历源组件的报表
              for (const category of resSource.data) {
                if (category.children && category.children.length > 0) {
                  // 获取该组合在目标组件中已存在的报表集合
                  const targetReportSet = existingReportsMap.get(category.langConfigId) || new Set();

                  for (const report of category.children) {
                    // 去重：检查当前组合下是否已存在该报表
                    if (!targetReportSet.has(report.langConfigId)) {
                      await saveHomePageComRel({
                        combinationLangConfigId: category.langConfigId,
                        homePageId: targetPageId, // 目标工作台ID
                        componentId: targetReportComp.id,
                        reportLangConfigId: report.langConfigId,
                        busiType: report.busiType || report.serviceType,
                        homeType: '1'
                      });
                      // 更新本地集合，防止源数据中有重复项时重复添加
                      targetReportSet.add(report.langConfigId);
                    }
                  }
                  // 更新 Map
                  existingReportsMap.set(category.langConfigId, targetReportSet);
                }
              }
            }
          } catch (e) {
            console.error('合并报表组件失败', e);
          }
        } else {
          // 如果现有布局没有报表组件，则直接添加，并复制数据关联
          compsToAdd.push(item);
          try {
            const res = await getHomePageServList({
              homePageId: reportInfo.homepageId,
              componentId: item.id,
              homeType: '1'
            });
            if (res.code === 200 && res.data) {
              for (const category of res.data) {
                if (category.children) {
                  for (const report of category.children) {
                    await saveHomePageComRel({
                      combinationLangConfigId: category.langConfigId,
                      homePageId: targetPageId,
                      componentId: item.id,
                      reportLangConfigId: report.langConfigId,
                      busiType: report.busiType || report.serviceType,
                      homeType: '1'
                    });
                  }
                }
              }
            }
          } catch (e) {
            console.error('复制报表组件数据失败', e);
          }
        }
      } else {
        // 其他组件直接添加
        compsToAdd.push(item);
      }
    }

    //追加工作台
    setTimeout(() => {
      // 计算新组件的位置 (y坐标)
      let maxY = 0;
      if (currentLayout.length > 0) {
        maxY = Math.max(...currentLayout.map(item => item.y + item.h));
      }

      // 找到 compsToAdd 中最小的 y
      let minSourceY = 0;
      if (compsToAdd.length > 0) {
        minSourceY = Math.min(...compsToAdd.map(item => item.y));
      }

      compsToAdd.forEach(item => {
        item.y = item.y - minSourceY + maxY;
        // 重新生成唯一标识，避免 key 冲突
        item.i = new Date().getTime() + Math.random();
      });

      let currLayout = currentLayout.concat(compsToAdd);
      //  console.log(currLayout,'currLayoutcurrLayoutcurrLayoutcurrLayoutcurrLayout');
      loadWorkBench(currLayout)
    }, 500)
    return
  }
  let layout = homeStore.getLayout
  const reportList = layout.filter(v => v.title == '报表');
  //现有工作台没有报表  就新增一个
  if (!reportList.length) {
    setTimeout(() => {
      addCompToPage(compList1.value[1])

    }, 500)
  }
}

const updatePerWidth = async () => {
  let element = document.querySelector('.vue-grid-layout');
  if (element) {
    perWidth.value = (element.clientWidth - 24) / 12;
    state.rowWidth = Math.round(perWidth.value);
    state.rowHeight = Math.round(perWidth.value / _w_h_radio) - state.margin[0] / 2;
  }
};
const addBgEventListener = () => {
  const handles = document.querySelectorAll('.vue-resizable-handle');
  const handles1 = document.querySelectorAll('.drag-area');
  let scrollHeight = 0;
  let clientHeight = 0;
  [...handles, ...handles1].forEach(handle => {
    const mouseDownEvent = (event) => {
      if (event.button === 0) {
        showGrid.value = true;
        isMouseDown.value = true;
        scrollHeight = document.querySelector('.vue-grid-layout').scrollHeight;
        clientHeight = document.querySelector('.app-main').clientHeight;
      }
    };
    handle.removeEventListener('mousedown', event => mouseDownEvent(event));
    handle.addEventListener('mousedown', event => mouseDownEvent(event));
    const mouseUpEvent = (event) => {
      if (event.button === 0) {
        showGrid.value = false;
        isMouseDown.value = false;
      }
    };
    handle.removeEventListener('mouseup', event => mouseUpEvent(event));
    handle.addEventListener('mouseup', event => mouseUpEvent(event));
    const mouseMoveEvent = (event) => {
      // if (isMouseDown.value) {
      //   if (event.clientY < 200) {
      //     document.querySelector('.app-main').scrollTop -= 10;
      //   }
      //   if (event.clientY > window.innerHeight - 200) {
      //       document.querySelector('.app-main').scrollTop += 10;
      //     }
      // }
    }
    document.removeEventListener('mousemove', event => mouseMoveEvent(event));
    document.addEventListener('mousemove', event => mouseMoveEvent(event));
  });
  document.addEventListener('mouseup', (event) => {
    if (event.button === 0) {
      showGrid.value = false;
      isMouseDown.value = false;
    }
  });
}

watch(() => lang, () => {
  iframeKey.value++;
})
/**新建工作台 */
const clearWorkBenches = () => {
  // 取消正在进行的分批加载
  if (loadMorePage.value) {
    clearTimeout(loadMorePage.value);
    loadMorePage.value = null;
  }
  state.isLoadingLayout = false;
  state.layout = []
  homeStore.setLayout([])
  pageId = ''
  homeDesc.value = ''
  roleModuleCode.value = ''
  saveAnyTime()
  pageTitle.value = userStore.nickname + '默认工作台'
  isNewBranch.value = true;
  // headerVisible.value = true
  drawer.value = false
}

const getDateWithRandomTwoDigits = () => {
  const today = new Date();
  const year = today.getFullYear().toString().slice(-2);
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  const randomTwoDigits = Math.floor(Math.random() * 100).toString().padStart(2, '0');
  const result = year + month + day + randomTwoDigits;
  return result;
}

/**选择 */
const chooseWorkBenches = async (fromOrigin) => {
  // console.log(pageId,'11111111111111111111');

  // 当从横幅点击"查看"时，打开右侧配置抽屉并定位到系统预置标签，同时切换到新工作台
  if (fromOrigin === 'chat') {
    exitFullscreen();
    drawer.value = true;
    // 设置为系统预置标签（workbenchType: 0 = 系统工作台）
    workbenchType.value = 0;
    workbenchKeyword.value = '';

    // 获取新工作台的ID和名称
    const newWorkbenchId = newHomePage.value?.id;
    const newWorkbenchName = newHomePage.value?.homeName;

    // 加载工作台列表（不重置选中状态，由后续逻辑控制）
    await getWorkbenchListFn({ resetSelection: false });

    // 从工作台列表中找到对应的工作台数据
    // 优先通过ID匹配，如果ID不存在则通过名称匹配
    let targetWorkbench = null;
    if (newWorkbenchId) {
      // 使用宽松比较（==）以处理字符串和数字类型不一致的情况
      targetWorkbench = workbenchList.value.find(item => item.id == newWorkbenchId);
    }
    // 如果通过ID找不到，尝试通过名称匹配
    if (!targetWorkbench && newWorkbenchName) {
      targetWorkbench = workbenchList.value.find(item => item.homeName === newWorkbenchName);
    }

    // 自动选中并切换到新工作台
    if (targetWorkbench) {
      selectedWorkbenchId.value = targetWorkbench.id;

      // 如果新工作台与当前工作台不同，执行切换逻辑
      if (targetWorkbench.id != pageId) {
        // 如果该工作台是未读的，标记为已读并更新本地列表状态
        if (targetWorkbench.readOrNot == 0) {
          changeHomePageReadStatus({
            homeIdList: [targetWorkbench.id]
          });
          // 更新本地列表中的状态，移除 new 标签
          const index = workbenchList.value.findIndex(item => item.id === targetWorkbench.id);
          if (index !== -1) {
            workbenchList.value[index].readOrNot = 1;
          }
        }

        await saveDefaultHomePage({ id: targetWorkbench.id });
        loading.value = true;
        pageId = targetWorkbench.id;
        pageTitle.value = targetWorkbench.homeName || '';
        chooseWorkBenchesHomeType.value = targetWorkbench?.homeType;
        homeDesc.value = targetWorkbench.homeDesc;
        roleModuleCode.value = targetWorkbench.roleModuleCode;
        saveFlag.value = false;
        homeStore.setLayout(JSON.parse(targetWorkbench.content).layout);
        homeStore.setDefaultId(targetWorkbench.id);
        loadWorkBench(JSON.parse(targetWorkbench.content).layout);
        proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
        loading.value = false;
        isNewBranch.value = false;
        clearTimeout(loadMorePage.value);
      }
    } else {
      // 如果找不到目标工作台，保持当前选中状态
      selectedWorkbenchId.value = pageId;
    }

    // 关闭横幅（标记为已读）
    closeWorkBenches();
    return;
  }

  const res = await chooseWorkBenchesDialog({ pageId: pageId, fromOrigin: fromOrigin }).catch(() => {
    closeWorkBenches()
    getNewHomePageMsgFn()
  })
  if (!res) {
    return
  }
  await saveDefaultHomePage({ id: res.id });
  drawer.value = false
  loading.value = true;
  pageId = res.id
  // 直接使用原始名称，不追加日期后缀
  pageTitle.value = res.homeName
  chooseWorkBenchesHomeType.value = res?.homeType
  homeDesc.value = res.homeDesc
  roleModuleCode.value = res.roleModuleCode
  saveFlag.value = false
  //  state.layout = JSON.parse(res.content).layout;
  homeStore.setLayout(JSON.parse(res.content).layout)
  homeStore.setDefaultId(res.id);
  loadWorkBench(JSON.parse(res.content).layout);
  proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
  loading.value = false;
  isNewBranch.value = false;
  clearTimeout(loadMorePage.value)
  getNewHomePageMsgFn()
}
const closeWorkBenches = async () => {
  await changeHomePageReadStatus({
    isAll: "1"
  })
  getNewHomePageMsgFn();
}

/**
 * 获取工作台列表（用于抽屉内嵌列表）
 * @param {Object} options - 配置选项
 * @param {boolean} options.resetSelection - 是否重置选中状态为当前 pageId，默认为 true
 */
const getWorkbenchListFn = async (options = {}) => {
  const { resetSelection = true } = options;
  workbenchLoading.value = true;
  try {
    // if (workbenchType.value === 0) {
    //   // 系统工作台 - 使用新接口 queryRoleAuthHomePage
    //   // 优先使用新的userRoleIds，如果不存在则降级使用旧的rolesList
    //   let roleIds = '';
    //   const userRoleIds = localStorage.getItem('userRoleIds');
    //   if (userRoleIds) {
    //     roleIds = JSON.parse(userRoleIds).join(',');
    //   } else {
    //     // 降级方案：使用旧的rolesList
    //     const rolesList = localStorage.getItem('rolesList');
    //     roleIds = rolesList ? JSON.parse(rolesList).join(',') : '';
    //   }

    //   if (!roleIds) {
    //     workbenchList.value = [];
    //     workbenchLoading.value = false;
    //     return;
    //   }

    //   const res = await queryRoleAuthHomePage({
    //     roleIds,
    //     keyword: workbenchKeyword.value
    //   });
    //   let dataList = res.data || [];

    //   // 注意：不再在获取列表时自动标记已读，改为在用户选择工作台时才标记
    //   // 这样可以保持 new 标签的显示，直到用户真正选择该工作台

    //   workbenchList.value = dataList;
    // } else {
    // 我的工作台
    const res = await getHomePageListByHomeType({
      homeType: workbenchType.value,
      keyword: workbenchKeyword.value,
    });
    // 注意：不再在获取列表时自动标记已读，改为在用户选择工作台时才标记
    // 这样可以保持 new 标签的显示，直到用户真正选择该工作台
    workbenchList.value = res.data || [];
    // }
    // 设置当前选中的工作台（仅在 resetSelection 为 true 时）
    if (resetSelection) {
      selectedWorkbenchId.value = pageId;
    }
  } catch (error) {
    console.error('获取工作台列表失败:', error);
    workbenchList.value = [];
  }
  workbenchLoading.value = false;
};

/**
 * 工作台搜索
 */
const handleWorkbenchSearch = _.debounce(() => {
  getWorkbenchListFn();
}, 300);

/**
 * 工作台类型切换
 */
const handleWorkbenchTypeChange = () => {
  workbenchKeyword.value = '';
  getWorkbenchListFn();
};

/**
 * 选择工作台
 */
const handleSelectWorkbench = async (row) => {
  if (row.id === pageId) {
    return;
  }

  // 如果该工作台是未读的，标记为已读并更新本地列表状态
  if (row.readOrNot == 0) {
    changeHomePageReadStatus({
      homeIdList: [row.id]
    });
    // 更新本地列表中的状态，移除 new 标签
    const index = workbenchList.value.findIndex(item => item.id === row.id);
    if (index !== -1) {
      workbenchList.value[index].readOrNot = 1;
    }
  }

  await saveDefaultHomePage({ id: row.id });
  loading.value = true;
  pageId = row.id;
  // 直接使用原始名称，不追加日期后缀
  pageTitle.value = row.homeName || '';
  chooseWorkBenchesHomeType.value = row?.homeType;
  homeDesc.value = row.homeDesc;
  roleModuleCode.value = row.roleModuleCode;
  saveFlag.value = false;
  homeStore.setLayout(JSON.parse(row.content).layout);
  homeStore.setDefaultId(row.id);
  loadWorkBench(JSON.parse(row.content).layout);
  proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
  loading.value = false;
  isNewBranch.value = false;
  clearTimeout(loadMorePage.value);
  getNewHomePageMsgFn();
};

/**
 * 删除工作台
 */
const handleDeleteWorkbench = async (row) => {
  try {
    await ElMessageBox.confirm(`${getLangLabel('DATA-WGY-WORKBENCH-060')}`, getLangLabel('RP0001-131'), {
      confirmButtonText: getLangLabel('RP0001-92'),
      cancelButtonText: getLangLabel('WB-INDEX-RP-0017'),
      type: 'warning'
    });
    await delHomePage({ id: row.id, homeType: '1' });
    proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
    getWorkbenchListFn();
  } catch (error) {
    // 用户取消删除
  }
};

const getRawComp = (name) => {
  return compMap[name];
};
const addCompToPage = (comp) => {
  if (comp.name === 'CardCombination') {
    drawer.value = false;
    //显示指标卡弹窗
    chooseIndexVisible.value = true;
  } else if (comp.name === 'Tool') {
    drawer.value = false;
    //显示工具弹窗
    toolRef.value.show();
  }else if (comp.name === 'Filter') {
    if (state.layout.some(item => item.name === comp.name)) {
      return ElMessage.error('筛选器已存在');
    }else {
      addCompToCanvas(comp);
    }
  } else {
    addCompToCanvas(comp);
  }
};
const addCompToCanvas = async (comp) => {
  //drawer.value = false;
  if (comp.isOne) {
    const hasComp = state.layout?.find(item => item.name === comp.name);
    if (hasComp) {
      ElMessageBox.alert(`${getLangLabel('WB-INDEX-0053')}`, `${getLangLabel('WB-INDEX-0054')}`, {
        confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
        type: 'warning'
      });
      return;
    }
  }
  if (comp.name == 'CardCombination' && state.layout?.find(item => item.id === comp.id)) {
    ElMessageBox.alert(`${getLangLabel('WB-INDEX-0056')}`, `${getLangLabel('WB-INDEX-0054')}`, {
      confirmButtonText: `${getLangLabel('WB-INDEX-0055')}`,
      type: 'warning'
    });
    channelB.postMessage('repeat');
    return;
  }
  // if (comp.name == 'MyToDo') {
  //   isTodo.value = true;
  //   return;
  // }
  //计算state.layout中最大的y
  let maxY = 0;
  for (let i = 0; i < state.layout.length; i++) {
    if (state.layout[i].y > maxY) {
      maxY = state.layout[i].y;
    }
  }
  //找到state.layout中y=maxY的元素中最大的x的组件
  let maxX = 0;
  for (let i = 0; i < state.layout.length; i++) {
    if (state.layout[i].y === maxY && state.layout[i].x > maxX) {
      maxX = state.layout[i].x;
    }
  }
  let filter = state.layout.filter(item => item.x === maxX && item.y === maxY);
  let newComp = { ..._.cloneDeep(comp), i: new Date().getTime() };
  if (filter.length === 0) {
    newComp.x = 0;
    newComp.y = 0;
  } else {
    newComp.x = 0;
    newComp.y = maxY + 1;
  }
  if (comp.name == 'StateNew') {
    newComp.id = uuidv4();
  }
  console.log('newComp============', newComp);
  let statesArr = state.layout.filter(item => item.name === 'StateNew');
  if (comp.name == 'StateNew' && statesArr.length > 4) {
    ElMessageBox.confirm(getLangLabel('DATA-COMMON-0098'), `${getLangLabel('WB-INDEX-0054')}`, {
      confirmButtonText: getLangLabel('DATA-COMMON-0099'),
      cancelButtonText: getLangLabel('DATA-COMMON-0100'),
      type: 'warning',
      closeOnClickModal: false,
      closeOnPressEscape: false,
    }).then(() => {
      state.layout.push(newComp);
    }).catch(() => {
      return;
    })
  } else {
    state.layout.push(newComp);
    homeStore.setLayout(state.layout)
  }
  console.log(state.layout)
  setTimeout(() => {
    let element = document.querySelector('.app-main');
    element.scrollTop = element.scrollHeight;
    nextTick(() => {
      addBgEventListener();
    });
  }, 500);
  if (props.from === 'indexCardDialog') {
    //实时保存
    saveConfig(false);
  }
  await saveAnyTime();
  homeStore.setLayout(state.layout)
  if (isAdd || isEdit) {
    homeStore.setLayout(state.layout)
  } else {
    channelB?.postMessage('saveComp');
  }
  setTimeout(() => {
    channel.postMessage();
  }, 500);

  // proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0077')}`);
  ElMessage({
    type: 'success',
    message: `${getLangLabel('WB-INDEX-0077')}`,
    grouping: true,
    repeatNum: 0
  })
};
const deleteComp = async (i) => {
  console.log('删除组件', i);
  state.layout = state.layout.filter(item => item.i !== i);
  homeStore.setLayout(state.layout)
  await saveAnyTime();
  // if(isAdd || isEdit) {
  //   channelB.postMessage(JSON.stringify(state.layout));
  // } else {
  //   channelB.postMessage('deleteComp');
  // }
  channelB.postMessage(JSON.stringify(state.layout));

  // setTimeout(() => {
  //   channel.postMessage();
  // }, 500);
}

const deleteCompByName = (name) => {
  // if (name == 'MyToDo') {
  //   isTodo.value = false;
  //   return;
  // }
  state.layout = state.layout.filter(item => item.name !== name);
  saveAnyTime();
}
const chooseCardItem = async (cardItem) => {
  addHomepageStatistics({ busiType: '2', opType: '2', busiId: cardItem.langConfigId, anyDog: JSON.stringify({ homePage: homeStore.getDefaultId }) })
  let find = [...compList1.value, ...compList2.value].find(i => i.name === 'CardCombination');
  let cloneDeep = _.cloneDeep(find);
  let res = await getIndexDetailOnLineLang({ langConfigId: cardItem.langConfigId });
  let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
  let _metaData = JSON.parse(obj?.indexDetail) || {};
  const indexSizeW = Number(cardItem.indexSize?.split('*')[0])
  const indexSizeH = Number(cardItem.indexSize?.split('*')[1])
  cloneDeep.id = cardItem.langConfigId;
  cloneDeep.cardId = cardItem.id
  cloneDeep.langConfigId = cardItem.langConfigId;
  // 在创建指标卡时就设置 indexName，确保发布内容抽屉能正确显示指标卡名称
  cloneDeep.indexName = obj?.indexName || cardItem.indexName || '';
  cloneDeep.w = indexSizeW || _metaData.w || 4;
  cloneDeep.h = indexSizeH || _metaData.h || 3;
  cloneDeep.minH = _metaData.minH || 2;
  cloneDeep.minW = _metaData.minW || 2;
  console.log(cloneDeep)
  addCompToCanvas(cloneDeep);
  //记录操作日志
}
const compBgLayout = async (newLayout) => {
  if (!!newLayout) {
    //获取当前页面的最大高度
    let clientHeight1 = document.querySelector('.grid-container').clientHeight;
    let clientHeight2 = document.querySelector('.vue-grid-layout').clientHeight;
    let clientHeight = Math.max(clientHeight1, clientHeight2);
    let optionalParams = Math.round(clientHeight / (state.rowHeight + 20));
    state.bgLayout = state.bgLayout.filter(item => item.y <= optionalParams);
    //计算newLayout中y+h的最大值
    let maxY = Math.max(...newLayout.map(item => item.y + item.h));
    optionalParams = Math.max(optionalParams, maxY);
    // console.log('当前拖拽区域最大高度', clientHeight1, clientHeight2, clientHeight, optionalParams);
    for (let i = 0; i < state.colNum; i++) {
      for (let j = 0; j < optionalParams; j++) {
        if (state.bgLayout.findIndex(item => item.x === i && item.y === j) > -1) {
          continue;
        }
        state.bgLayout.push({ x: i, y: j, w: 1, h: 1, static: true, })
      }
    }
  }
}
const maxYH = ref(10);
const getMaxYH = async () => {
  //找到y的最大值
  let maxy = Math.max(...state.layout.map(item => item.y));
  let item_maxy = state.layout.filter(item => item.y === maxy);
  let item_maxy_h = Math.max(...item_maxy.map(item => item.h));
  maxYH.value = maxy + item_maxy_h;
}
const layoutUpdatedEvent = (newLayout) => {
  nextTick(() => {
    getMaxYH();
  });
  // 布局更新时，标记为未保存状态，需要重新保存后才能申请上架
  isSavedAfterEdit.value = false;
};
const initAppLayout = () => {
  const orderMap = new Map(appLayout.value.map((item, index) => [item.i, index]));
  appLayout.value = [...appLayout.value].sort((a, b) => {
    return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
  });
  // let filterLayout = state.layout.filter(item => item.name === 'CardCombination' || item.name === 'Text');
  // if (appLayout.value.length === 0) {
  //   appLayout.value = filterLayout;
  // } else {
  //   appLayout.value?.forEach(item => {
  //     let find = state.layout?.find(_item => item.id === _item.id);
  //     !!find && (item.indexName = find.indexName);
  //   })
  //   let oldChartLayoutData = filterLayout.filter(item => appLayout.value.map(m => m.i).includes(item.i));
  //   //判断appLayout.value和chartLayoutData顺序是否一致
  //   let every = appLayout.value.length === oldChartLayoutData.length && appLayout.value.every((item, index) => item.i === oldChartLayoutData[index].i);
  //   //如果不一致，新增的组件放到最后
  //   if (!every) {
  //     appLayout.value = appLayout.value.filter(item => filterLayout.map(m => m.i).includes(item.i));
  //     appLayout.value = [...appLayout.value, ...filterLayout.filter(c => !appLayout.value.map(item => item.i).includes(c.i))];
  //   } else { //如果一致,则按照从左到右,从上到下的排序
  //     const orderMap = new Map(filterLayout.map((item, index) => [item.i, index]));
  //     appLayout.value = [...filterLayout].sort((a, b) => {
  //       return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
  //     });
  //   }
  // }
}

const toAppView = () => {
  saveConfig(false, {}, true);
  // initAppLayout();
  // viewType.value = 'app';
  // iframeLoading.value = true;
}
const postLayoutToApp = () => {
  const iframe = document.getElementById('appIframe');
  iframe?.contentWindow.postMessage({
    cmd: 'pcUpdate',
    data: _.cloneDeep(appLayout.value)
  }, '*');
}
const updateAppLayout = (_appLayout) => {
  // let filterLayout = state.layout.filter(item => item.name === 'CardCombination' || item.name === 'Text');
  // 获取当前布局数据
  // const currentLayoutData = filterLayout;
  // 创建一个 Map 来加速查找排序索引
  const orderMap = new Map(_appLayout.map((item, index) => [item.i, index]));
  // 按照 _appLayout 的顺序对 currentLayoutData 排序
  appLayout.value = [..._appLayout].sort((a, b) => {
    return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
  });
  postLayoutToApp();
}
window.addEventListener('message', (event) => {
  if (event.data.cmd === 'appLoad') {
    postLayoutToApp();
  }
})
const appIframeLoad = () => {
  iframeLoading.value = false;
}
const handleConfig = () => {
  exitFullscreen();
  //解决发布内容取消并且不保存之后  未选中任何工作台bug
  selectedWorkbenchId.value = pageId = localStorage.getItem('prevPageId')
  drawer.value = !drawer.value;
  // 打开抽屉时加载工作台列表
  if (drawer.value && !headerVisible.value) {
    // 根据当前工作台类型自动选中对应标签
    // homeType: '0' = 系统预置, '1' = 个人创建
    // workbenchType: 0 = 系统工作台, 1 = 我的工作台
    // 优先使用 chooseWorkBenchesHomeType，其次使用 homeStore.isSelfHomePage，最后使用 homeType
    let currentHomeType = chooseWorkBenchesHomeType.value || homeStore.getSelfHomePage || homeType;

    if (currentHomeType === '0') {
      workbenchType.value = 0; // 系统预置
    } else {
      workbenchType.value = 1; // 个人创建
    }
    workbenchKeyword.value = '';
    getWorkbenchListFn();
  }
}

// 配置抽屉hover相关的定时器和状态
let drawerCloseTimer = null;

/**
 * 检查鼠标是否在抽屉区域内（包括抽屉内容和遮罩层的抽屉部分）
 * 通过实时检测鼠标位置来判断，而不是依赖事件
 */
const isMouseOverDrawer = (event) => {
  if (!event) return false;
  const drawerEl = document.querySelector('.my-custom-drawer');
  if (!drawerEl) return false;
  const rect = drawerEl.getBoundingClientRect();
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}

/**
 * 检查鼠标是否在配置按钮区域内
 */
const isMouseOverConfigBtn = (event) => {
  if (!event) return false;
  const configBtn = document.getElementById('workRargetRightSetting');
  if (!configBtn) return false;
  const rect = configBtn.getBoundingClientRect();
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}

/**
 * 启动关闭抽屉的延时检测
 * 使用轮询方式检测鼠标位置，更可靠
 */
const startCloseCheck = () => {
  if (drawerCloseTimer) {
    clearTimeout(drawerCloseTimer);
  }
  drawerCloseTimer = setTimeout(() => {
    // 获取当前鼠标位置（通过监听 document 的 mousemove 事件获取最新位置）
    const checkAndClose = (e) => {
      document.removeEventListener('mousemove', checkAndClose);
      if (!isMouseOverDrawer(e) && !isMouseOverConfigBtn(e)) {
        drawer.value = false;
      }
    };
    // 添加一次性的 mousemove 监听来获取当前鼠标位置
    document.addEventListener('mousemove', checkAndClose, { once: true });
    // 如果 500ms 内没有鼠标移动，也触发一次检查
    setTimeout(() => {
      document.removeEventListener('mousemove', checkAndClose);
    }, 500);
  }, 300);
}

// 鼠标移入配置按钮时打开抽屉
const handleConfigMouseEnter = () => {
  // 清除关闭定时器，防止抽屉被关闭
  if (drawerCloseTimer) {
    clearTimeout(drawerCloseTimer);
    drawerCloseTimer = null;
  }
  exitFullscreen();
  if (!drawer.value) {
    drawer.value = true;
    // 打开抽屉时加载工作台列表
    if (!headerVisible.value) {
      let currentHomeType = chooseWorkBenchesHomeType.value || homeStore.getSelfHomePage || homeType;
      if (currentHomeType === '0') {
        workbenchType.value = 0;
      } else {
        workbenchType.value = 1;
      }
      workbenchKeyword.value = '';
      getWorkbenchListFn();
    }
  }
}

// 抽屉完全打开后，绑定原生DOM事件到实际的抽屉元素
const handleDrawerOpened = () => {
  nextTick(() => {
    // 获取实际渲染的抽屉DOM元素（append-to-body后在body下）
    const drawerEl = document.querySelector('.my-custom-drawer');
    if (drawerEl) {
      // 鼠标移入抽屉时，清除关闭定时器
      const onMouseEnter = () => {
        if (drawerCloseTimer) {
          clearTimeout(drawerCloseTimer);
          drawerCloseTimer = null;
        }
      };
      // 鼠标移出抽屉时，启动关闭检测
      const onMouseLeave = () => {
        startCloseCheck();
      };
      // 移除旧的事件监听器
      drawerEl._onMouseEnter && drawerEl.removeEventListener('mouseenter', drawerEl._onMouseEnter);
      drawerEl._onMouseLeave && drawerEl.removeEventListener('mouseleave', drawerEl._onMouseLeave);
      // 保存引用以便后续移除
      drawerEl._onMouseEnter = onMouseEnter;
      drawerEl._onMouseLeave = onMouseLeave;
      // 绑定新的事件监听器
      drawerEl.addEventListener('mouseenter', onMouseEnter);
      drawerEl.addEventListener('mouseleave', onMouseLeave);
    }
  });
}

// 抽屉关闭时清理事件监听器和状态
const handleDrawerClose = () => {
  if (drawerCloseTimer) {
    clearTimeout(drawerCloseTimer);
    drawerCloseTimer = null;
  }
  // 清理DOM事件监听器
  const drawerEl = document.querySelector('.my-custom-drawer');
  if (drawerEl) {
    drawerEl._onMouseEnter && drawerEl.removeEventListener('mouseenter', drawerEl._onMouseEnter);
    drawerEl._onMouseLeave && drawerEl.removeEventListener('mouseleave', drawerEl._onMouseLeave);
    drawerEl._onMouseEnter = null;
    drawerEl._onMouseLeave = null;
  }
}
const isAddedComp = (comp) => {
  return !!state.layout?.find(item => item.name === comp.name);
}
const toFullScreen = () => {
  const element = document.querySelector('.home-index');
  let full = document.fullscreenElement;
  if (!full) {
    element.requestFullscreen();
    addHomepageStatistics({ busiType: '3', opType: '4', busiId: homeStore.getDefaultId })
    isFullScreen.value = true;
  } else {
    document.exitFullscreen();
    isFullScreen.value = false;
  }
}

const exitFullscreen = () => {
  let full = document.fullscreenElement;
  if (full) {
    document.exitFullscreen();
  }
}

// let isFullScreen = () => {
//   return !!(
//     document.fullscreenElement ||
//     document.webkitFullscreenElement ||
//     document.mozFullScreenElement ||
//     document.msFullscreenElement
//   );
// };
const saveAsDialogFn = async () => {
  // chooseWorkBenchesHomeType.value = '1'
  saveConfig(true, {
    saveFlag: 1,
  })
}
//不保存  回退内容详情页
const closeSaveHeader2 = () => {
  // 清除追加操作相关的状态，防止返回后缓存问题
  isZj.value = false
  isZjCard.value = false
  isZjBb.value = false
  isCopyNew.value = false
  isNewWork.value = false
  isNewWorkBb.value = false
  saveFlag.value = false
  isOperable.value = false

  // 清除 localStorage 中的临时数据
  localStorage.removeItem('reportInfo')
  localStorage.removeItem('reportNodePath')
  localStorage.removeItem('combIdList')

  router.go(-1)
}
const closeSaveHeader = () => {
  if (route.query.isCopyNew) {
    router.go(-1)
    return
  }
  isNewBranch.value = false;
  saveFlag.value = false
  isOperable.value = false
  headerVisible.value = false
  pageId = ''
  emit('refresh')
}
const sizeChange = (info, _item) => {
  console.log('组件信息修改', _item)
  state.layout = state.layout.map(item => {
    if (item.i === _item.i) {
      console.log(222)
      return info
    }
    return item
  });
  console.log(state.layout)
  // saveFlag.value = true
  saveAnyTime();
  console.log('组件信息修改', info)
}
const changeCompInfo = (info, _item) => {
  console.log('组件信息修改', _item)
  state.layout.forEach(item => {
    if (item.i === _item.i) {
      _item.info ? item.info = info : item.title = info.title;
    }
  });
  // saveFlag.value = true
  saveAnyTime();
  console.log('组件信息修改', info)
}

const combinationResize = (item, { h }) => {
  // if(item.name == 'Report') {
  //   item.minH = h;
  //   if (item.h < h) {
  //     item.h = h;
  //   }
  // }
};

const changeCompStatus = (val, comp) => {
  if (val) {
    addCompToCanvas(comp);
  } else {
    deleteCompByName(comp.name);
  }
  //drawer.value = false;
}
const resizedEvent = (i, newH, newW, newHPx, newWPx) => {
  isDrag.value = false;
  saveAnyTime();
  setTimeout(() => {
    layoutItemRef.value.forEach(item => {
      if (item.computeH) {
        item.computeH();
      }
    })
  }, 100);

}
const movedEvent = () => {
  isDrag.value = false;
  saveAnyTime();
}
const saveAnyTime = async () => {
  if (isWorkbenches && !isPreview) {
    console.log('实时保存');
    saveFlag.value = true
    isOperable.value = true
    // saveConfig(false);
  }
}
const openCopyDialog = () => {
  copyVisible.value = true;
  getCopyHomePageList({ homeType, currHomeId: pageId }).then((res) => {
    if (res.code === 200) {
      pageList.value = res.rows;
    }
  })
};
const copyDialogCancel = () => {
  copyFormRef.value.resetFields();
  copyVisible.value = false;
};
const saveCopyConfig = () => {
  let saveData = _.cloneDeep(state);
  const home = pageList.value?.find((i) => i.id === copyData.value.pageId)
  baseHomeId.value = home.id
  let data = {
    id: pageId,
    homeName: pageTitle.value,
    homeType: '0',
    homeDesc: home.homeDesc,
    roleModuleCode: home.roleModuleCode,
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    anyDog: myStateDataCpu.value?.anyDog || null,
  };

  // 返回 Promise，以便调用方可以等待复制完成并获取新的 pageId
  return copyHomePage(data).then(res => {
    pageId = res.data.id
    pageTitle.value = home.homeName
    homeDesc.value = home.homeDesc
    roleModuleCode.value = home.roleModuleCode
    return res.data.id // 返回新的 pageId
  })
}
const copyDialogConfirm = async () => {
  copyFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      copyContent()
      proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
      saveCopyConfig()
      loading.value = false;
      copyDialogCancel();
    }
  });
};
const copyContent = () => {
  state.layout = JSON.parse(pageList.value?.find((i) => i.id === copyData.value.pageId).content).layout;
  copyVisible.value = false;
};
// const toPcView = () => {
//   headerVisible.value = false;
//   isOperable.value = false;
// };
const back = () => {
  headerVisible.value = true;
  isOperable.value = true;
};
let myStateDataCpu = computed(() => props.myStateData);
let lastSavedData = { homeName: '', content: [] };
const saveConfig = async (showSuccessMsg = true, params = {}, qhApp = false) => {
  if (!pageTitle.value) {
    ElMessage.error(`${getLangLabel('DATA-WGY-WORKBENCH-029')}`);
    return false
  }
  let saveData = _.cloneDeep(state);
  saveData.layout.forEach((item) => {
    item.checked = false
    if (item.name === 'CardCombination') {
      item.saved = true;
    }
    // if(isWorkbenches && homeStore.$state.isSelfHomePage == '0' && item.name==='StateNew') {
    //   item.id = uuidv4();
    // }
  })
  // 初始化appLayout 确保appLayout.value有数据
  initAppLayout();
  saveData.bgLayout = [];
  let data = {
    id: pageId,
    homeName: pageTitle.value,
    saveFlag: params.saveFlag || 0,
    homeType: (homeType || '0'),
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    anyDog: myStateDataCpu.value?.anyDog || null,
    homeDesc: homeDesc.value,
    roleModuleCode: roleModuleCode.value,
    baseHomeId: baseHomeId.value,
    langType: "0", // 默认中文，0-中文，1-英文
    ...params,
  };
  if (isClickPublish.value || headerVisible.value) {//发布内容取消去重判断
    data.isCancelQc = true
    data.homeType = '0'
  }
  //记录发布工作台之前保存到个人工作台的数据    为了在发布内容时保存到系统预置工作台
  localStorage.setItem('workBenchData', JSON.stringify(data))
  if ((isAdd || isEdit) && !validateData(saveData.layout, data.homeName)) {
    return;
  }
  let loadingInstance = null;
  if (showSuccessMsg) {
    loadingInstance = ElLoading.service({ text: `${getLangLabel('WB-INDEX-0058')}`, background: 'rgba(0, 0, 0, 0.7)' })
  }
  await saveHomePage(data).then((res) => {
    if (res.code === 200) {
      showSuccessMsg && ElMessage.success(`${getLangLabel('WB-INDEX-0059')}`);
      lastSavedData = _.cloneDeep({ homeName: pageTitle.value, content: saveData });
      pageId = res.data.id || pageId;
      if (isWorkbenches) {
        isOperable.value = false
      }
      if (res?.data?.appContent) {
        appLayout.value = JSON.parse(res?.data?.appContent)
      }
      localStorage.setItem('prevPageId2', localStorage.getItem('prevPageId'))
      console.log('保存成功===========saveData.layout', saveData.layout);
      homeStore.setSelfHomePage(res?.data?.isSelfHomePage);
      homeStore.setLayout(saveData.layout);
      homeStore.setDefaultId(pageId);

      emit('refresh')
      if (qhApp) {
        initAppLayout();
        viewType.value = 'app';
        iframeLoading.value = true;
      }
      if (showSuccessMsg = true) {
        chooseWorkBenchesHomeType.value = '1'
      }
      if (!isClickPublish.value) {
        saveFlag.value = false
      }
      isNewBranch.value = false;
      isClickPublish.value = false
      // 保存成功后，标记为已保存状态，允许申请上架
      isSavedAfterEdit.value = true;
    } else {
      ElMessage.error(res.msg);
    }
  }).catch((err) => {

    console.log(err)
    return Promise.reject('err')
  }).finally(() => {
    !!loadingInstance && loadingInstance.close();
  });
};
const validateData = (contentData, homeName) => {
  if (!homeName) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0060')}`);
    return false;
  }
  if (contentData.length === 0) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0061')}`);
    return false;
  }
  return true;
};
const publishType = ref({
  visible: false,
  optType: '1', //立即发布
  date: '',
  time: '',
  id: ''
});
const publishConfig2 = async () => {
  // // 检查是否已保存，如果未保存则提示用户先保存
  // if (!isSavedAfterEdit.value) {
  //   ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
  //   return;
  // }
  // // 同步最新的 layout 数据到 store
  // homeStore.setLayout(state.layout)
  // // 申请上架之前获取工作台的关联报表，传入最新的 state.layout 数据，并等待完成
  // await getAllReport(state.layout)
  // homeStore.setPageTitle(pageTitle.value)
  // homeStore.setDesc(homeDesc.value)
  // viewType.value = 'pc';
  // publishType.value.id = pageId ? pageId : '';
  // if (!pageId) {
  //   ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
  //   return;
  // }
  // let saveData = _.cloneDeep(state);
  //   saveData.bgLayout = [];
  //   let data = {
  //     id: pageId,
  //     homeName: pageTitle.value,
  //     saveFlag: 0,
  //     homeType: homeType || '0',
  //     content: JSON.stringify(saveData),
  //     appContent: JSON.stringify(appLayout.value),
  //     anyDog: myStateDataCpu.value?.anyDog || null,
  //     homeDesc: homeDesc.value,
  //     baseHomeId: baseHomeId.value,
  //   };
  //   //记录发布工作台之前保存到个人工作台的数据    为了在发布内容时保存到系统预置工作台
  //   localStorage.setItem('workBenchData', JSON.stringify(data))
  //   ishowTjPublish.value = true
  // // router.push({ path: '/market-manage/addTjMarket', query: { pageId } });
  // // router.push({path:`/market-manage/addTjMarket?pageId=${pageId}`});
  // return

  // viewType.value = 'pc';
  publishType.value.id = pageId ? pageId : '';
  if (!pageId) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
    return;
  }
  await getInitOnLine(pageId).then((res) => {
    if (res.code === 200) {
      if (res.data.onlineTime) {
        publishType.value.optType = '2';
        publishType.value.date = res.data.onlineTime?.split(' ')[0];
        publishType.value.time = timeOptions.value.find((el) => el.label == res.data.onlineTime?.split(' ')[1])?.value || '';
      } else {
        publishType.value.optType = '1';
        publishType.value.date = '';
        publishType.value.time = '';
      }
    }
  })
  publishType.value.visible = true;
};
const publishConfig = async () => {
  // 检查是否已保存，如果未保存则提示用户先保存
  if (!(route.query.status == '12' || sjFlag.value)) {
    ElMessage.error(`${getLangLabel('DATA-WGY-WORKBENCH-091')}`);
    return;
  }
  // 同步最新的 layout 数据到 store
  homeStore.setLayout(state.layout)
  // 申请上架之前获取工作台的关联报表，传入最新的 state.layout 数据，并等待完成
  await getAllReport(state.layout)
  homeStore.setPageTitle(pageTitle.value)
  homeStore.setDesc(homeDesc.value)
  viewType.value = 'pc';
  publishType.value.id = pageId ? pageId : '';
  if (!pageId) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
    return;
  }
  let saveData = _.cloneDeep(state);
  saveData.bgLayout = [];
  let data = {
    id: pageId,
    homeName: pageTitle.value,
    saveFlag: 0,
    homeType: homeType || '0',
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    anyDog: myStateDataCpu.value?.anyDog || null,
    homeDesc: homeDesc.value,
    baseHomeId: baseHomeId.value,
  };
  //记录发布工作台之前保存到个人工作台的数据    为了在发布内容时保存到系统预置工作台
  localStorage.setItem('workBenchData', JSON.stringify(data))
  ishowTjPublish.value = true
  // router.push({ path: '/market-manage/addTjMarket', query: { pageId } });
  // router.push({path:`/market-manage/addTjMarket?pageId=${pageId}`});
  return

  // viewType.value = 'pc';
  publishType.value.id = pageId ? pageId : '';
  if (!pageId) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
    return;
  }
  await getInitOnLine(pageId).then((res) => {
    if (res.code === 200) {
      if (res.data.onlineTime) {
        publishType.value.optType = '2';
        publishType.value.date = res.data.onlineTime?.split(' ')[0];
        publishType.value.time = timeOptions.value.find((el) => el.label == res.data.onlineTime?.split(' ')[1])?.value || '';
      } else {
        publishType.value.optType = '1';
        publishType.value.date = '';
        publishType.value.time = '';
      }
    }
  })
  publishType.value.visible = true;
};
const toManager = () => {
  if (isPublishContentMode.value) {
    // 退出发布内容模式，返回到编辑模式
    isPublishContentMode.value = false;
    headerVisible.value = false; // 隐藏顶部管理头
    // 恢复编辑状态的头部显示
    saveFlag.value = true;
    return;
  }
  const pass = validateLastData();
  let path = homeType === '0' ? '/system/systemIndex' : '/system/person-home-manage';

  proxy?.$modal.confirm(`${getLangLabel('WB-INDEX-0063')}？`).then(() => {
    if (route.name == 'edit-workbenches') {
      router.push({ path: '/system/systemIndex' });
      return
    }
    router.push({ path: path });
  }).catch(() => {
    ElMessage.info(`${getLangLabel('WB-INDEX-0064')}？`)
  });

  /*  if (!pass) {
      //确认退出
      proxy?.$modal.confirm(`是否已对修改内容进行保存？请保存后再确认退出。`).then(() => {
        router.push({path: path});
      }).catch(() => {
        ElMessage.info('已取消')
      });
    } else {
      router.push({path: path});
    }*/
};
const validateLastData = () => {
  //有修改内容尚未保存，直接退出将丢失编辑内容，是否确认退出？
  return true;
};
//关闭发布弹窗
const publishCloseCallBack = () => {
  publishType.value.visible = false;
  publishType.value = {
    visible: false,
    optType: '1', //立即发布
    date: '',
    time: '',
    id: ''
  };
};
//切换发布方式
const changePublishOpr = (val) => {
  publishType.value.optType = val;
  if (publishType.value.optType == '1') {
    publishType.value.date = '';
    publishType.value.time = '';
  }
};
/* 限制天 */
const disableDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7;
}
const changeDate = (val) => {
  if (val == currentDate()) {
    timeOptions.value.forEach((item) => {
      if (item.value < currentHour() + 1) {
        item.disabled = true;
      } else {
        item.disabled = false;
      }
    })
  } else {
    timeOptions.value.forEach((item) => {
      item.disabled = false;
    })
  }
}

//发布提交
const submitPublish = async () => {
  if (publishType.value.optType == '2' && (publishType.value.date == '' || publishType.value.time == '')) {
    proxy?.$modal.msgError(`${getLangLabel('WB-INDEX-0065')}！`);
    return;
  }
  let time = timeOptions.value.find((el) => el.value == publishType.value.time)?.label || '';
  let onlineTime = publishType.value.date.concat(' ' + time);
  if (publishType.value.optType == '1') {
    onlineTime = ''
  }
  await onlineOrOffHomePage({
    id: pageId ? pageId : '',
    homeStatus: '12',
    onlineTime: onlineTime
  });
  proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0066')}`);
  //上架成功
  sjFlag.value = true
  publishCloseCallBack();
};

const getTotal = (total) => {
  todoTotal.value = total || 0;
};

const loadIndexCard = (metaData, item) => {
  state.layout.forEach((indexItem) => {
    // 同时检查 langConfigId 和 id，因为从服务器加载的数据可能只有 id
    if (indexItem.langConfigId === metaData.baseInfo.langConfigId ||
      indexItem.id === metaData.baseInfo.langConfigId) {
      indexItem.indexName = metaData.baseInfo.indexName;
      // 确保 langConfigId 也被设置，以便后续匹配
      if (!indexItem.langConfigId) {
        indexItem.langConfigId = metaData.baseInfo.langConfigId;
      }
    }
  });
  item.minW = metaData?.myMinW || item.minW || 1;//最小宽度就是设置时的宽度
  item.minH = metaData?.myMinH || item.minH || 1;//最小高度就是设置时的高度
  if (item.saved) {
    return
  }
  item.w = item.w || metaData?.w || 4;
  item.h = item.h || metaData?.h || 4;

};

/**
 * 处理指标卡保存事件 - 确定按钮触发，保持原有逻辑
 */
const handleCardSaved = async (savedData) => {
  console.log('指标卡保存成功', savedData);
  // 确定按钮：保持原有逻辑，不刷新工作台页面
};

/**
 * 处理指标卡重新加载事件 - 确定并上架按钮触发，刷新工作台页面
 */
const handleCardReload = async () => {
  console.log('指标卡上架成功，刷新工作台页面');

  // 遍历布局中的所有指标卡，重新加载指标卡数据以更新名称
  for (const item of state.layout) {
    if (item.langConfigId && item.name === 'CardCombination') {
      try {
        // 重新获取指标卡详情
        const res = await getIndexDetailOnLineLang({ langConfigId: item.langConfigId });
        if (res && res.code === 200) {
          // 根据当前语言获取对应的指标卡名称
          const currentLangItem = res.data.indexLangList?.find(
            langItem => langItem.langTypeTitle === lang
          ) || res.data.indexLangList?.find(
            langItem => langItem.langType === res.data.defaultLangType
          );

          if (currentLangItem) {
            item.indexName = currentLangItem.indexName;
          }
        }
      } catch (error) {
        console.error('更新指标卡名称失败:', error);
      }
    }
  }

  // 触发视图更新
  key.value = new Date().getTime();
};

const getNewHomePageMsgFn = async () => {
  const res = await getNewHomePageMsg()
  newHomePage.value = res.data
}
const changeLanguage = () => {
  proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0067')}`);
}
const changeTheme = () => {
  proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0068')}`);
}

const channel = new BroadcastChannel("my-channel");
const channelB = new BroadcastChannel('my-channel1');
const channelC = new BroadcastChannel('my-channel2');
channel.onmessage = async (event) => {
  console.log('接收到消息=======channel', event.data);
  const data = JSON.parse(event.data);
  let find = [...compList1.value, ...compList2.value].find(i => i.name === 'CardCombination');
  let cloneDeep = _.cloneDeep(find);
  let res = await getIndexDetailOnLineLang({ langConfigId: data.langConfigId });
  let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
  let _metaData = JSON.parse(obj?.indexDetail) || {};
  const indexSizeW = data.indexSize?.split('*')[0]
  const indexSizeH = data.indexSize?.split('*')[1]
  cloneDeep.id = data.langConfigId;
  cloneDeep.langConfigId = data.langConfigId;
  cloneDeep.w = indexSizeW || _metaData.w || 4;
  cloneDeep.h = indexSizeH || _metaData.h || 3;
  cloneDeep.minH = _metaData.minH || 2;
  cloneDeep.minW = _metaData.minW || 2;
  addCompToCanvas(cloneDeep);
};
const handleGlobalKeydown = (event) => {
  if (event.key === 'Delete') {
    if (!saveFlag.value && !headerVisible.value) {
      return
    }
    state.layout = state.layout.filter(item => !item.checked)
    if (!headerVisible.value) {
      saveFlag.value = true
    }
  }
};
const showZoomPreview = async (item) => {
  console.log(111,item)
  zoomPreviewTitle.value = item.indexName
  let { langConfigId } = item
  if(langConfigId){
    const res=await getYongHongImg('',langConfigId);
    if(res.code==200){
      if(res.msg){
        zoomPreviewImage.value = res.msg
        zoomPreviewVisible.value=true
      }else{
        ElMessage.error('暂无预览图');
        zoomPreviewImage.value = ''
      }
    }
  }
};
const takeScreenshot1 = () => {
  html2canvas(screenshotTarget.value, {
    useCORS: true, // 支持跨域图片
    scale: 2, // 提高截图清晰度，2倍图
    logging: false, // 关闭 html2canvas 控制台日志
  }).then(canvas => {
    // 将canvas转换为图片并下载
    const imgData = canvas.toDataURL('image/png');
    const file = dataURLtoFile(imgData, '工作台.png')
    let form = new FormData();
    form.append('file', file)
    //上传图片
    uploadFile(form).then(res => {
      console.log(res, 'res');
      if (res.code == 200) {
        //工作台屏幕截图url
        fileUrl.value = res.data.fileUrl

      }
    })
  });
}
//获取关联报表
// 参数 layoutData: 可选，传入最新的 layout 数据，避免使用缓存的 homeStore.getLayout
const getAllReport = (layoutData) => {
  return new Promise((resolve) => {
    // 优先使用传入的 layoutData，否则使用 homeStore.getLayout
    let layout = layoutData || homeStore.getLayout
    const reportList = layout.filter(v => v.title == '报表');
    let currReportList = [];
    let relateReportList = [];

    // 如果没有报表组件，直接清空并返回
    if (reportList.length === 0) {
      reportObjList.value = []
      localStorage.setItem('relateReportList', JSON.stringify([]))
      resolve()
      return
    }

    // 使用 homeStore 中存储的 homeType
    const currentHomeType = homeStore.getHomeType || '1';
    (async function loop(i) {
      if (i < reportList.length) {
        let res = await getHomePageServList(
          {
            homePageId: homeStore.id,
            componentId: reportList[i].id,
            homeType: currentHomeType
          }
        )
        res.data.forEach(v => v.children.forEach(item => {
          //去重相同报表
          if (!currReportList.includes(item.langConfigId)) {
            relateReportList.push({ serviceTitle: item.title, serviceId: item.langConfigId })
          }
          currReportList.push(item.langConfigId)
        }))
        loop(++i)
      } else {
        let reportListData = currReportList.map(v => {
          return {
            subscribeType: 'report',
            langConfigId: v
          }
        })
        reportObjList.value = reportListData
        //记录发布内容页关联报表数据   去重
        localStorage.setItem('relateReportList', JSON.stringify(relateReportList))
        resolve()
      }
    }(0))
  })
}
const loopAddComp = () => {
  let compIdList = JSON.parse(localStorage.getItem('combIdList'))
  let comId = route.query.langConfigId;
  (async function loop(i) {
    if (i < compIdList.length) {
      let langConfigId = compIdList[i]
      await addHomepageStatistics({ busiType: '1', opType: '1', busiId: langConfigId, anyDog: JSON.stringify({ comId: comId || '', homePage: homeStore.getDefaultId }) })
      loop(++i)
    }
  }(0))
}
const defaultHeaderStyle = ref({})
const calculateZoom = () => {
  let zoom = 1;
  // 区分 Firefox 和其他浏览器
  if (navigator.userAgent.includes('Firefox')) {
    // Firefox 用窗口尺寸比计算（更准确）
    zoom = window.outerWidth / window.innerWidth
  } else {
    // Chrome/Edge/Safari 用 devicePixelRatio
    zoom = window.devicePixelRatio || 1
  }
  // 判断是否大于 1.25 倍
  if (Number(zoom.toFixed(2)) === 1.25) {
    defaultHeaderStyle.value = {
      marginLeft: '-70px',
      marginRight: '-70px'
    }
  } else {
    defaultHeaderStyle.value = {}
  }
}
const setTimeTag = ref(null)
const handleResize = () => {
  // 防抖：避免频繁触发（可选，提升性能）
  clearTimeout(setTimeTag.value)
  setTimeTag.value = setTimeout(() => {
    calculateZoom()
  }, 100)
}

// 监听标题和描述的变化，当用户修改标题或描述时，标记为未保存状态
watch([pageTitle, homeDesc, roleModuleCode], () => {
  // 只有在已经保存过的情况下才重置状态，避免初始加载时误触发
  if (isSavedAfterEdit.value) {
    isSavedAfterEdit.value = false;
  }
});

let isMouseDown = ref(false);
const isMounted = ref(false);
onMounted(async () => {
  isMounted.value = true;
  //进入页面之后自动截屏
  setTimeout(() => {
    //获取工作台关联的报表
    getAllReport()
    // takeScreenshot1()
  }, 1500)
  //应用为新的个人工作台
  if (route.query.isCopyNew) {
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    copyNewWork()
  } else if (route.query.isZj) {//追加至现有工作台
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    zjWork()
  } else if (route.query.isZjCard) {//追加指标卡到现有工作台
    isZjCard.value = true
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    hometype.value = route.query.homeType
    chooseCardItem({ langConfigId: route.query.langConfigId })
  } else if (route.query.isNewWork) {//将指标卡添加到新的个人工作台
    isNewWork.value = true
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    clearWorkBenches()
    pageTitle.value = homeStore.getPageTitle + '-个人'
    chooseCardItem({ langConfigId: route.query.langConfigId })
  } else if (route.query.isNewWorkBb) {//将报表添加到新的个人工作台
    isNewWorkBb.value = true
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    clearWorkBenches()
    setTimeout(() => {
      addCompToPage(compList1.value[1])

    }, 500)
  } else if (route.query.isZjBb) {//追加报表到现有工作台
    saveFlag.value = true
    isOperable.value = true  // 启用拖拽和调整大小功能
    key.value = key.value + 1  // 强制GridLayout重新渲染
    isZjBb.value = true
    hometype.value = route.query.homeType
    let layout = homeStore.getLayout
    const reportList = layout.filter(v => v.title == '报表');
    //现有工作台没有报表  就新增一个
    if (!reportList.length) {
      setTimeout(() => {
        addCompToPage(compList1.value[1])

      }, 500)
    }

  } else if (route.query.isEdit) {
    eidtWorkBenches()
  } else if (isWorkbenches) {
    const savedId = localStorage.getItem('prevPageId');
    if (savedId) {
      loading.value = true;
      getDgHomePageInfo({ id: savedId }).then(res => {
        if (res.code === 200 && res.data) {
          pageId = res.data.id;
          selectedWorkbenchId.value = pageId;
          pageTitle.value = res.data.homeName || '';
          homeDesc.value = res.data.homeDesc || '';
          roleModuleCode.value = res.data.roleModuleCode || '';
          chooseWorkBenchesHomeType.value = res.data.homeType;
          homeStore.setHomeType(res.data.homeType || '')

          const content = !!res.data.content ? JSON.parse(res.data.content) : {};
          state.layout = content.layout || [];
          homeStore.setLayout(state.layout);
          homeStore.setDefaultId(pageId);

          const currentIndexIds = state.layout.filter((item) => item.name === 'CardCombination').map((item) => item.langConfigId) || []
          fetchFilterData(currentIndexIds.join(','))

          if (res.data.appContent) {
            appLayout.value = JSON.parse(res.data.appContent)
          }
          console.log('#4 mounted')
          loadWorkBench(state.layout);
        }
      }).finally(() => {
        loading.value = false;
      })
    }
  }

  updatePerWidth(); // 初始化时调用一次

  // 检测是否有新工作台内容标记（来自组件上架、角色授权、申请权限等操作）
  // 如果有标记，清除标记并强制刷新新内容提示
  const newContentFlag = localStorage.getItem('newWorkbenchContentFlag');
  if (newContentFlag) {
    localStorage.removeItem('newWorkbenchContentFlag');
  }
  getNewHomePageMsgFn()

  document.addEventListener('keydown', handleGlobalKeydown);
  window.addEventListener('resize', updatePerWidth);
  window.addEventListener('fullscreenchange', (event) => {
    let full = document.fullscreenElement;
    if (!full) {
      isFullScreen.value = false;
    }
  });
  /**添加到工作台 */
  eventBus.on('addToWorkbench', async (param) => {
    // 如果已经由发送方（如 basicInfoDetail）处理成功，则此处仅用于更新视图或其他非添加逻辑
    // 避免重复调用 addCompToCanvas 导致"组件已存在"的错误提示
    if (param && param.success) {
      return;
    }
    let find = [...compList1.value, ...compList2.value].find(i => i.name === 'CardCombination');
    let cloneDeep = _.cloneDeep(find);
    let res = await getIndexDetailOnLineLang({ langConfigId: param.langConfigId });
    let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
    let _metaData = JSON.parse(obj?.indexDetail) || {};
    const indexSizeW = Number(param.indexSize?.split('*')[0])
    const indexSizeH = Number(param.indexSize?.split('*')[1])
    cloneDeep.id = param.langConfigId;
    cloneDeep.langConfigId = param.langConfigId;
    cloneDeep.w = indexSizeW || _metaData?.w || find.w;
    cloneDeep.h = indexSizeH || _metaData?.h || find.h;
    cloneDeep.minH = _metaData?.minH || find.minH;
    cloneDeep.minW = _metaData?.minW || find.minW;
    addCompToCanvas(cloneDeep);
  });

  eventBus.on('addToWorkbenchTool', async (param) => {
    let find = [...compList1.value, ...compList2.value].find(i => i.name === 'Tool');
    let cloneDeep = _.cloneDeep(find);
    cloneDeep.id = param.id;
    cloneDeep.info = param;
    addCompToCanvas(cloneDeep);
  });

  /**监听刷新工作台事件 */
  eventBus.on('refreshWorkbench', (layout) => {
    console.log('[index.vue] 接收到refreshWorkbench事件, layout:', layout);
    // 调用loadWorkBench重新加载布局，更新state.layout
    loadWorkBench(layout);
  });


  const handles = document.querySelectorAll('.moveable-area');
  handles.forEach(handle => {
    handle.addEventListener('mousedown', () => {
      setTimeout(() => {
        isMouseDown.value = false;
      }, 10);
    });
  });
  // 工作台路由和报表详情页路由禁用编辑功能
  // 注意：如果已经通过追加/编辑场景设置了 isOperable = true，则不覆盖
  if (!isOperable.value) {
    isOperable.value = !isWorkbenches && !isRedirectReport
  }
  proxy.$nextTick(() => {
    setTimeout(() => {
      addBgEventListener()
    }, 200);
  })
  calculateZoom()
  window.addEventListener('resize', handleResize)
  /*
  if(isWorkbenches) {
    let res = await getApprovingBusiCount();
    approvingComCount.value = res.data.approvingComCount;
    approvingFormCount.value = res.data.approvingFormCount;
    if(approvingComCount.value > 0 || approvingFormCount.value > 0) {
      let data = localStorage.getItem('TY_USER_ID')
      const userTip = sessionStorage.getItem(data + 'user-Tip')
      dialogVisible.value = userTip != '1';
    }
  }
    */

});

const fetchFilterData = (indexIds) => {
  if (indexIds.length > 0) {
    batchQueryFilterRel({indexIds}).then((res) => {
      if (res.code === 200) {
        if(res.data.length > 0) showFilterComponent.value = true;
      }
    })
  }
}

const goToApproval = (type) => {
  if (type == 'report') {
    router.push({
      path: '/marketManage/online/serviceOnlineManage',
    })
  } else {
    router.push({
      path: '/marketManage/online/combinationApply',
    })
  }
}
const toPCView = () => {
  viewType.value = 'pc';
  nextTick(() => {
    updatePerWidth();
  })
}

const goToMore = () => {
  const href = router.resolve({
    path: '/data-market',
    query: { type: '3' }
  }).href;
  window.open(href, "_blank");
}
//将base64转换为文件
function dataURLtoFile(dataurl, filename) {
  var arr = dataurl.split(','),
    mime = arr[0].match(/:(.*?);/)[1],
    bstr = atob(arr[1]),
    n = bstr.length,
    u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

const handleSelectUsers = (flag) => {
  selectRef2.value.show(null, 'report');
  selectRef2.value.changeWorkbenchFlag(flag)
}

onUnmounted(() => {
  channel.close();
  channelB.close();
  channelC.close();
  window.removeEventListener('resize', updatePerWidth);
  document.removeEventListener('keydown', handleGlobalKeydown);
  eventBus.off('addToWorkbench');
  eventBus.off('refreshWorkbench');
});

defineExpose({
  isFullScreen,
})
</script>
<style lang="scss">
.my-custom-drawer {
  width: 400px !important;

  // 覆盖全局样式中的 transition: none，恢复抽屉的滑入滑出动画
  &.el-drawer.rtl {
    transition: transform 0.3s cubic-bezier(0.7, 0.3, 0.1, 1) !important;
  }

  .el-drawer__header {
    margin: 0 -1px;
    background: url(../../../assets/images/tianhe/u1584.png) no-repeat;
    background-size: 100% 100%;
    color: #fff !important;

    img {
      margin-right: 5px;
    }
  }

  .el-drawer__body {
    padding: 10px;
  }

  .el-drawer__close-btn {
    margin-right: -12px;

    &:hover {
      .el-icon {
        color: #fff;
      }
    }
  }

  // 新增：工作台选择区域样式
  .workbench-select-area {
    margin: 10px 0;
    padding: 10px;
    background: #f5f7fa;
    border-radius: 8px;

    .workbench-select-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      gap: 10px;

      .el-input {
        .el-input__inner {
          font-size: 12px;
        }
      }

      .el-radio-group {
        flex-shrink: 0;
      }
    }

    .workbench-list {
      background: #fff;
      border-radius: 4px;
      overflow-x: hidden;
      overflow-y: auto;
      max-height: 260px; // 每条约52px高度，5条约260px

      .workbench-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 12px;
        border-bottom: 1px solid #f0f0f0;
        transition: background-color 0.2s;
        cursor: pointer;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background-color: #f5f7fa;
        }

        .workbench-item-left {
          flex: 1;
          min-width: 0;

          .el-radio {
            margin-right: 0;
            width: 100%;

            .el-radio__label {
              padding-left: 8px;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
        }

        .workbench-item-right {
          flex-shrink: 0;
          margin-left: 10px;

          .current-tag {
            color: #999;
            font-size: 12px;
          }
        }

        .workbench-name {
          display: inline-flex;
          align-items: center;
          gap: 5px;

          .new-tag {
            color: var(--el-color-danger);
            font-size: 12px;
            font-weight: bold;
          }
        }
      }

      .el-empty {
        padding: 20px 0;
      }
    }
  }
}

.approval-tip-dialog {
  border-width: 2px;
  box-shadow: none;
  background: linear-gradient(#e8ded4 0%, #e6e6e6 20%, #fff 100%);

  .el-dialog__header {
    padding: 0 12px !important;
    font-size: 16px;
    font-weight: normal;
    color: #333;

    &::before {
      content: url(../../../assets/icons/svg/warning.svg);
      position: relative;
      top: 6px;
      margin-right: 10px;
    }
  }

  .el-dialog__body {
    height: 100px;
    padding-left: 48px !important;
  }

  .cursor-pointer {
    cursor: pointer;
    color: var(--el-color-primary);
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

.dialog-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-right: 30px;
}

.home-index,
.bottom-word {
  margin: 0 -260px;
}

.share-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  cursor: pointer;
  padding: 0.2rem;

  .share-item {
    padding: 2px 2px;
  }

  .share-item:hover {
    color: var(--el-color-primary)
  }
}

.grid-container {
  //padding: 0 20px;
  min-height: calc(100vh - 140px);
  padding: 0 24px;
  background-color: #f2f2f2;
  overflow-y: auto;
}

.homeIndexNoMargin {
  margin: 0 !important;
  height: 100%;
  // min-height: 1900px;
  overflow: auto;

  .grid-container {
    min-height: 100vh;
  }
}

// .homeIndexNoMargin{
//   margin: 0 !important;
//   height: 100%;
//   // min-height: 1900px;
//   overflow: visible;
//   &:fullscreen {
//     overflow-y: auto;
//     height: 100%;
//     background-color: #fff;
//   }
//   .grid-container{
//     height: 100%;
//   }
// }
// :deep(.vue-grid-layout) {
//   min-height: calc(100vh - 140px);
// }

:deep(.vue-resizable-handle) {
  z-index: 9999;
}

.vue-grid-item:not(.vue-grid-placeholder) {
  box-sizing: content-box;
  background: #fff;
  border: 1px solid #fff;
  border-radius: 12px;
  box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.09);

  &.bg-reset {
    background: rgba(255, 255, 255, 0.2);
    border-color: transparent;
  }
}


:deep(.vue-grid-item) {
  &:hover {
    border: 1px solid var(--el-color-primary);

    .vue-resizable-handle {
      display: block;
    }
  }

  .vue-resizable-handle {
    background: var(--el-color-primary);
    border: 1px solid var(--el-color-primary);
    border-radius: 50%;
    bottom: -2px;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    cursor: nwse-resize;
    display: none;
    height: 12px;
    overflow: hidden;
    position: absolute;
    right: -4px;
    width: 12px;
  }
}

.vue-grid-item.static {
  background: #cce;
}

.vue-grid-item .text {
  font-size: 24px;
  text-align: center;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  margin: auto;
  height: 100%;
  width: 100%;
}

.vue-grid-item.resizing {
  opacity: 1;
}

:deep(.vue-grid-item.vue-grid-placeholder) {
  background: #ccc;
  border-radius: 12px;
}

.drag-area {
  width: 60%;
  height: 18px;
  position: absolute;
  left: 20%;
  //background-color: rgba(30, 98, 255, 0.38);
  z-index: 9999999;
  opacity: 0.5;
  text-align: center;
  display: none;

  &:hover {
    display: block;
  }

  .icon-yidongheng {
    position: relative;
    top: -12px;
    font-size: 24px;
  }
}

.show-drag-area {
  &:hover {
    .drag-area {
      display: block;
    }
  }
}

.unselect {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

.vertical-text {
  writing-mode: vertical-rl;
  /* 从上到下垂直排列 */
  text-orientation: upright;
}

.setting-btn {
  //top: 440px;
  right: 0;
  z-index: 2;
  //width: 43px;
  text-align: center;
  background-color: #fff;
  border: none;
  border-radius: 4px;
  box-shadow: 0px 2px 8px rgba(223, 227, 235, 1);
  font-family: 'PingFangHK-Regular', 'PingFang HK';
  //transform: rotate(-180deg);
  //transform: rotate(-90deg) translate3d(0px, 19px, 0);
  display: flex;
  flex-wrap: wrap;
  cursor: pointer;

  >span {
    display: block;
    //width: 24px;
    height: fit-content;
    padding: 0 3px;
    margin: 6px;
    border: none;
    border-radius: 4px;
    background-color: var(--el-color-bg-light);
    //writing-mode: sideways-rl;
    padding: 2px 6px;
    color: var(--el-color-primary);

    >img {
      vertical-align: middle;
      margin-top: -2px;
      margin-left: -1px;
    }
  }

  &.top-reset {
    top: 0;
  }

  &.root {
    height: calc(100vh - 60px);
    //width: 40px;
    position: fixed;
    background-color: transparent;
    box-shadow: none;
    right: 6px;
  }

  // &.en-list-btn{
  //   height:210px;
  //   .ver-text{
  //     word-break: break-all;
  //     display: block;
  //     width: 5px;
  //     height: 100px;
  //     line-height: 18px;
  //     text-align: center;
  //     margin-left: 5px;

  //   }
  // }
}


.todo-btn {
  top: 0;
  //transform: rotate(-90deg) translate3d(0px, 25px, 0);
}

// .todo-st {
//   top: 95px;
//   transform: rotate(-90deg) translate3d(0px, 25px, 0);
// }
.full-screen-btn {
  top: 55px;

  // &.en-list-btn-full{
  //   top:215px!important;
  //   .ver-text{
  //     word-break: break-all;
  //     display: block;
  //     width: 5px;
  //     height: 100px;
  //     line-height: 18px;
  //     text-align: center;
  //     margin-left: 5px;
  //   }
  //   .en-list-btn2{
  //     height: 185px;
  //   }
  //   .en-list-btn1{
  //     height: 260px;
  //     &.app-ver-text{
  //       height: 170px;
  //       margin-left: 2px;
  //     }
  //     &.pc-ver-text{
  //       height: 195px;
  //       margin-left: 2px;
  //     }
  //   }

  // }

  //transform: rotate(-90deg) translate3d(0px, 32px, 0);
}

.move-btn {
  height: calc(100vh - 60px);
  width: 40px;
  //top: 70px;
  pointer-events: none;
  background-color: transparent;
  box-shadow: none;
}

.setting-btn.move-btn .target {
  pointer-events: auto;
  /* 单独启用目标区域的事件 */
}

.sub-tlt {
  margin: 0;
  padding: 10px 8px;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-weight: 500;
  font-size: 16px;
  color: #6A747C;
}

.sub-tlt-p {
  padding: 0 !important;
}

.sub-add {
  width: 100%;
  // display: flex;
  justify-content: space-between;
  align-items: center;

  .btns {
    display: flex;
    justify-content: flex-end;
  }

  .current-workbench-title {
    flex: 1;
    min-width: 0;
    margin-top: 6px;
    margin-right: 10px;
    font-size: 14px;
    color: #454545;
    display: flex;
    align-items: flex-start;

    .currTip {
      white-space: nowrap;
      padding-top: 2px;
    }

    .workbench-title-text {
      word-break: break-all;
      margin-top: 2px;
      // display: inline-block;
      // max-width: 150px;
      // overflow: hidden;
      // text-overflow: ellipsis;
      // white-space: nowrap;
      // vertical-align: middle;
    }
  }

  >div {
    flex-shrink: 0;
  }
}

.target {
  position: absolute;
  top: 90px;
  width: 40px;
  height: 220px;

  &.h-reset {
    height: 110px;
  }
}

.rCS1w3zcxh {
  --moveable-color: transparent;
  --bounds-color: transparent;

  :deep(.moveable-control.moveable-origin) {
    display: none;
    transform: unset;
  }
}

.el-radio-group {
  margin: 10px 8px;
}

.comp-list {
  .comp-item {
    display: flex;
    align-items: center;
    height: 48px;
    margin: 0 10px 0 20px;

    &-img {
      width: 16px;
      height: 16px;
    }

    &-title {
      width: calc(100% - 90px);
      margin: 0 20px 0 12px;
      font-family: 'PingFangSC-Regular', 'PingFang SC';
      font-weight: 400;
      font-size: 14px;
      color: #454545;
    }

    &-oper {
      :deep(.el-switch--small .el-switch__core) {
        height: 20px;
        min-width: 36px;
        border-radius: 25px;

        .el-switch__action {
          height: 16px;
          width: 16px;
        }
      }

      :deep(.el-switch--small.is-checked .el-switch__core) {
        .el-switch__action {
          left: calc(100% - 16px) !important;
        }
      }

      .el-button {
        width: 20px;
        height: 20px;
        padding: 0 0 3px 0;
        border-radius: 50%;
        font-size: 18px;
        color: var(--el-color-primary);
      }
    }

    &+.comp-item {
      border-top: 1px solid #ebeef5;
    }
  }
}

.default-header {
  // width: 100vw;
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-content: flex-start;
  margin: 0 -260px;

  padding: 0 20px;
  line-height: 60px;
  background-color: #fff;
  box-sizing: border-box;
  border-bottom: 1px solid #d9d9d9;

  .default-title {
    font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
    font-weight: 500;
    font-size: 16px;
    color: #171a1d;
    width: 70%;

    .el-icon {
      vertical-align: middle;
      margin: -2px 0 0 8px;
      color: var(--el-color-primary);
    }
  }

  .default-right {
    display: flex;
    align-items: center;
    gap: 28px;

    .iconfont {
      font-size: 20px;
      cursor: pointer;
    }
  }
}

.show-grid {
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-size: calc((100% - 20px) / 12) v-bind('state.rowHeight + 20 + "px"');
    background-image: linear-gradient(to right, #ffffff 20px, transparent 1px),
      linear-gradient(to bottom, #ffffff 20px, transparent 1px);
    z-index: 0;
    pointer-events: none;
    opacity: 0.3;
  }
}

.divBlock {
  width: 100%;
  height: calc(100% - 60px);
  opacity: 0;
  position: absolute;
  top: 60px;
  left: 0;
  z-index: 99999999999999;
  background-color: #fff;
}

.app-view {
  //margin: 0 -220px;
  height: calc(100% - 64px);
  display: flex;
  justify-content: space-between;

  >div {
    &:first-child {
      width: 100%;
      display: flex;
      justify-content: center;
    }

    &:nth-child(2) {
      margin-top: 2px;
      background-color: #ffffff;
      width: 400px
    }
  }
}

.home-index-header {
  border: 1px solid var(--el-color-primary);
  background: var(--el-color-bg-light);
  border-radius: 8px;
  margin: auto;
  width: 98%;
  padding: 12px;
  position: sticky;
  top: 10px;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.isOperable :deep(.vue-grid-item:hover) {
  border: 1px solid transparent !important;
}

/* 非编辑模式下隐藏拖拽手柄和缩放手柄 */
.isOperable :deep(.drag-area) {
  display: none !important;
}

.isOperable :deep(.vue-resizable-handle) {
  display: none !important;
}

.hform {
  display: flex;
  align-items: center;
}

.iform {
  margin-top: 12px;
}

.home-index-header-msg {
  margin-right: 12px;
}

:deep(.el-collapse-item__header) {
  padding: 10px 8px;
  font-family: 'PingFangSC-Medium', 'PingFang SC Medium', 'PingFang SC';
  font-weight: 500;
  font-size: 14px;
  color: #6A747C;
}

.m-t-12 {
  z-index: 1;
  margin-top: 24px;
  align-items: center;
}

.new-drawer-home {
  padding-left: 12px;

  span {
    color: var(--el-color-danger);
  }
}

.grid-virtual-scroller {
  min-height: calc(100vh - 140px);
  padding: 0 24px;
  background-color: #f2f2f2;
}

.grid-checked {
  border: 1px solid var(--el-color-primary) !important;
}

.todoTotalClass {
  background: #f00;
  color: #fff;
  padding: 0px 2px;
  border-radius: 6px;
  font-size: 12px;
}

.todoEmptyTotalClass {
  background: #9D9D9D;
  color: #fff;
  padding: 0px 2px;
  border-radius: 6px;
}

:deep(.el-table__body) {
  padding-bottom: 10px;
}

/* 工作台全屏标题栏样式 */
.workbench-fullscreen-header {
  display: none;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 8px 16px;
  align-items: center;
}

.workbench-fullscreen-header .fullscreen-header-logo {
  height: 35px;
  margin-right: 12px;
}

.workbench-fullscreen-header .fullscreen-header-title {
  font-weight: 500;
  font-size: 16px;
  color: #303133;
}

.home-index:fullscreen .workbench-fullscreen-header {
  display: flex;
}

.home-index:fullscreen {
  background: #f0f2f5;
}

.grid-content {
  height: 100%;
  width: 100%;
  box-sizing: border-box;
  padding: 0;
  margin: 0;
}

.handldPreview {
  position: absolute;
  top: 8px;
  right: 30px;
  z-index: 10;
  opacity: 1;
}

.zoom-btn {
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  border: none;

}

.zoom-preview-dialog {
  .el-dialog__body {
    padding: 20px;
    max-height: 80vh;
    overflow-y: auto;
  }
}

.zoom-preview-content {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.preview-image {
  width: 100%;
  height: auto;
}

.preview-loading {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
}
</style>
