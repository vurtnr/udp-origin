<template v-if="props.from != 'indexCardDialog'">
  <div class="default-header" v-if="!isWorkbenches">
    <div class="default-title" v-if="headerVisible">
      {{ getLangLabel('WB-INDEX-0015') }}：
      <el-input v-model="pageTitle" style="width: 340px" :placeholder="getLangLabel('WB-INDEX-0016')"
        :disabled="pageId === '1'" maxlength="30" show-word-limit />
      {{ getLangLabel('MC0001-9') }}：
      <el-input v-model="homeDesc" style="width: 440px" :placeholder="getLangLabel('DATA-MARKET-0023')"
        :disabled="pageId === '1'" maxlength="200" show-word-limit />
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
      <el-tooltip effect="dark" :content="getLangLabel('DATA-WGY-WORKBENCH-084')" placement="bottom" v-if="homeType === '0'">
        <i class="iconfont icon-fabu" @click="publishConfig"></i>
      </el-tooltip>
      <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0020')" placement="bottom">
        <i class="iconfont icon-tuichu" @click="toManager"></i>
      </el-tooltip>
    </div>
    <div v-if="(isAdd || isEdit) && !headerVisible">
      <el-button type="primary" @click="back">{{ getLangLabel('WB-INDEX-0021') }} </el-button>
    </div>
  </div>
  <div class="home-index" v-show="viewType === 'pc'">
    <div class="home-index-header" v-if="saveFlag">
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
      <div class="home-index-header-content">
        <span class="home-index-header-msg">
          {{ getLangLabel('DATA-WGY-WORKBENCH-019') }}
        </span>
        <el-button type="primary" @click="handlePublishContent">{{getLangLabel('DATA-WGY-WORKBENCH-085')}}</el-button>
        <!-- <el-button type="primary" @click="saveConfig(true)"
          v-if="(chooseWorkBenchesHomeType || props.myStateData.homeType) == '1'">{{ getLangLabel('RP0001-1')
          }}</el-button>
        <el-button type="primary" @click="saveAsDialogFn">{{ getLangLabel('DATA-WGY-WORKBENCH-020') }}</el-button> -->
        <el-button type="primary" @click="saveConfig(true)" v-if="chooseWorkBenchesHomeType == '1'">{{ getLangLabel('DATA-WGY-WORKBENCH-062') }}</el-button>
        <el-button type="primary" @click="saveAsDialogFn" v-if="chooseWorkBenchesHomeType == '1'">{{ getLangLabel('DATA-WGY-WORKBENCH-063') }}</el-button>
        <el-button type="primary" @click="saveAsDialogFn" v-else>{{ getLangLabel('DATA-WGY-WORKBENCH-064') }}</el-button>
        <el-button @click="closeSaveHeader">{{ getLangLabel('DATA-WGY-WORKBENCH-021') }}</el-button>
      </div>
    </div>
    <div class="home-index-header m-t-12" v-if="newHomePage && isWorkbenches">
      <div class="home-index-header-content">{{ getLangLabel('DATA-WGY-WORKBENCH-048') }}： {{ newHomePage.homeName }}
      </div>
      <div class="home-index-header-content">
        <el-button type="primary" @click="chooseWorkBenches">{{ getLangLabel('MS0001-24') }}</el-button>
      </div>
    </div>
    <div class="setting-btn root">
      <div class="setting-btn move-btn">
        <div>
          <div class="target" :class="{ 'h-reset': !(isWorkbenches && !isPreview) }" ref="targetRef">
            <span class="moveable-area"><i class="iconfont icon-yidongheng" v-if="!isPreview"></i></span>
            <div style="position: relative;height: calc(100% - 30px);">
              <el-popover placement="left-start" :width="860" trigger="click" :teleported="false" ref="todoPopover" :popper-style="{maxHeight:'576px'}">
                <template #reference>
                  <div class="setting-btn todo-btn" id="workRargetRightTodo">
                    <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0001')" placement="top">
                      <span class="rotate-text">
                         <svg version="1.1" width="18px" height="19px" >
                          <g transform="matrix(1 0 0 1 -1967 -405 )">
                            <path d="M 9 18.1517857142857  C 9.11538461538462 18.1517857142857  9.17307692307693 18.0952380952381  9.17307692307692 17.9821428571429  C 9.17307692307693 17.8690476190476  9.11538461538462 17.8125  9 17.8125  C 8.57451923076923 17.8125  8.20853365384616 17.6622953869048  7.90204326923077 17.3618861607143  C 7.59555288461539 17.0614769345238  7.44230769230769 16.7027529761905  7.44230769230769 16.2857142857143  C 7.44230769230769 16.172619047619  7.38461538461539 16.1160714285714  7.26923076923077 16.1160714285714  C 7.15384615384615 16.1160714285714  7.09615384615385 16.172619047619  7.09615384615385 16.2857142857143  C 7.09615384615385 16.8017113095238  7.28185096153846 17.2417224702381  7.65324519230769 17.6057477678571  C 8.02463942307692 17.9697730654762  8.47355769230769 18.1517857142857  9 18.1517857142857  Z M 4.84615384615385 6.10714285714286  C 4.84615384615385 9.86755952380953  3.88701923076923 12.8080357142857  1.96875 15  L 16.03125 15  C 14.1129807692308 12.8080357142857  13.1538461538462 9.86755952380953  13.1538461538462 6.10714285714286  C 13.1538461538462 5.74665178571428  13.0673076923077 5.37555803571428  12.8942307692308 4.99386160714286  C 12.7211538461538 4.61216517857143  12.4723557692308 4.24813988095238  12.1478365384615 3.90178571428572  C 11.8233173076923 3.55543154761905  11.3852163461538 3.27092633928572  10.8335336538462 3.04827008928572  C 10.2818509615385 2.82561383928572  9.67067307692308 2.71428571428572  9 2.71428571428572  C 8.32932692307692 2.71428571428572  7.71814903846154 2.82561383928572  7.16646634615385 3.04827008928572  C 6.61478365384615 3.27092633928572  6.17668269230769 3.55543154761905  5.85216346153846 3.90178571428572  C 5.52764423076923 4.24813988095238  5.27884615384615 4.61216517857143  5.10576923076923 4.99386160714286  C 4.93269230769231 5.37555803571428  4.84615384615385 5.74665178571428  4.84615384615385 6.10714285714286  Z M 17.015625 13.9955357142857  C 17.3112980769231 14.3206845238095  17.6394230769231 14.6316964285714  18 14.9285714285714  C 18 15.296130952381  17.8629807692308 15.6142113095238  17.5889423076923 15.8828125  C 17.3149038461538 16.1514136904762  16.9903846153846 16.2857142857143  16.6153846153846 16.2857142857143  L 11.7692307692308 16.2857142857143  C 11.7692307692308 17.0349702380952  11.4987980769231 17.6746651785714  10.9579326923077 18.2047991071429  C 10.4170673076923 18.7349330357143  9.76442307692308 19  9 19  C 8.23557692307692 19  7.58293269230769 18.7349330357143  7.04206730769231 18.2047991071429  C 6.50120192307692 17.6746651785714  6.23076923076923 17.0349702380952  6.23076923076923 16.2857142857143  L 1.38461538461538 16.2857142857143  C 1.00961538461538 16.2857142857143  0.685096153846154 16.1514136904762  0.411057692307692 15.8828125  C 0.137019230769231 15.6142113095238  0 15.296130952381  0 14.9285714285714  C 0.360576923076923 14.6316964285714  0.688701923076923 14.3206845238095  0.984375 13.9955357142857  C 1.28004807692308 13.6703869047619  1.58653846153846 13.248046875  1.90384615384615 12.728515625  C 2.22115384615385 12.208984375  2.48978365384615 11.6488095238095  2.70973557692308 11.0479910714286  C 2.9296875 10.4471726190476  3.10997596153846 9.71912202380953  3.25060096153846 8.86383928571428  C 3.39122596153846 8.00855654761905  3.46153846153846 7.08965773809524  3.46153846153846 6.10714285714286  C 3.46153846153846 5.03273809523809  3.88341346153846 4.03431919642857  4.72716346153846 3.11188616071428  C 5.57091346153846 2.189453125  6.67788461538462 1.62927827380952  8.04807692307692 1.43136160714286  C 7.99038461538462 1.29706101190476  7.96153846153846 1.15922619047619  7.96153846153846 1.01785714285714  C 7.96153846153846 0.735119047619047  8.0625 0.494791666666666  8.26442307692308 0.296875  C 8.46634615384616 0.098958333333334  8.71153846153846 0  9 0  C 9.28846153846154 0  9.53365384615385 0.098958333333334  9.73557692307692 0.296875  C 9.9375 0.494791666666666  10.0384615384615 0.735119047619047  10.0384615384615 1.01785714285714  C 10.0384615384615 1.15922619047619  10.0096153846154 1.29706101190476  9.95192307692308 1.43136160714286  C 11.3221153846154 1.62927827380952  12.4290865384615 2.189453125  13.2728365384615 3.11188616071428  C 14.1165865384615 4.03431919642857  14.5384615384615 5.03273809523809  14.5384615384615 6.10714285714286  C 14.5384615384615 7.08965773809524  14.6087740384615 8.00855654761905  14.7493990384615 8.86383928571428  C 14.8900240384615 9.71912202380953  15.0703125 10.4471726190476  15.2902644230769 11.0479910714286  C 15.5102163461538 11.6488095238095  15.7788461538462 12.208984375  16.0961538461538 12.728515625  C 16.4134615384615 13.248046875  16.7199519230769 13.6703869047619  17.015625 13.9955357142857  Z "
                            fill-rule="nonzero" fill="var(--el-color-primary)" stroke="none" transform="matrix(1 0 0 1 1967 405 )" />
                          </g>
                        </svg>
                        <span v-if="todoTotal == 0"  class="todoEmptyTotalClass">{{ todoTotal }}</span>
                        <span v-else-if="todoTotal > 99" class="todoTotalClass">99+</span>
                        <span v-else  class="todoTotalClass">{{ todoTotal }}</span>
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
              <div class="setting-btn todo-st" id="workRargetRightSetting"
                :class="{ 'top-reset': !(isWorkbenches && !isPreview), 'en-list-btn': lang === 'en' }"
                @click="handleConfig" v-if="!isPreview">
                <el-tooltip effect="dark" :content="getLangLabel('WB-INDEX-0004')" placement="left">
                  <span><i class="iconfont icon-settings-3-fill"></i></span>
                </el-tooltip>
                <!-- <span>
                  <i class="iconfont icon-settings-3-fill"></i>
                  <span class="ver-text">
                    {{ getLangLabel('WB-INDEX-0004') }}
                  </span>
                </span> -->
              </div>
              <!-- 分享截图 -->
              <div class="setting-btn">
                <el-tooltip effect="light" trigger="click" placement="left">
                  <span><el-icon>
                      <Share />
                    </el-icon></span>
                  <template #content>
                    <div
                      class="share-container">
                      <div class="share-item" @click="handleSelectUsers(true)">{{ getLangLabel('DATA-WGY-WORKBENCH-082') }}</div>
                      <div class="share-item" @click="handleSelectUsers(false)">{{ getLangLabel('DATA-WGY-WORKBENCH-083') }}</div>
                    </div>
                  </template>
                </el-tooltip>
              </div>
              <el-drawer append-to-body v-model="drawer" direction="rtl" class="my-custom-drawer">
                <template #header>
                  <div>
                    <img src="../../../assets/images/tianhe/u1587.svg" />
                    <!-- <i class="iconfont icon-settings-3-fill"></i> -->
                    <span>{{ getLangLabel('WB-INDEX-0005') }}</span>
                  </div>
                </template>
                <!-- <p class="sub-tlt">语言</p>
                <el-radio-group v-model="languageValue" @change="changeLanguage">
                  <el-radio value="cn" size="small">中文</el-radio>
                  <el-radio value="en" size="small">English</el-radio>
                </el-radio-group>
                <p class="sub-tlt">主题风格</p>
                <el-radio-group v-model="themeEn" @change="changeTheme">
                  <el-radio v-for="item in themeList" :key="item.id" :value="item.id" size="small">{{ item.themeName }}</el-radio>
                </el-radio-group> -->
                <div class="sub-tlt sub-add" v-if="!headerVisible">
                  <span>
                    {{ getLangLabel('DATA-WGY-WORKBENCH-022') }}
                  </span>
                  <div>
                    <el-button type="primary" size="small" @click="clearWorkBenches">{{
                      getLangLabel('DATA-WGY-WORKBENCH-032')
                    }}</el-button>
                    <el-button type="primary" size="small" @click="eidtWorkBenches">{{ getLangLabel('WB-INDEX-RP-0008')
                    }}</el-button>
                    <el-button type="primary" size="small" @click="chooseWorkBenches">{{
                      getLangLabel('DATA-COMMON-0021')
                    }}</el-button>
                  </div>
                </div>
                <p v-if="newHomePage" class="new-drawer-home">
                  <span>*</span>
                  {{ getLangLabel('DATA-WGY-WORKBENCH-048') }}，{{ getLangLabel('DATA-WGY-WORKBENCH-053') }}
                </p>
                <p class="sub-tlt">{{ getLangLabel('DATA-WGY-WORKBENCH-044') }}</p>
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
                <el-collapse>
                  <el-collapse-item :title="getLangLabel('DATA-WGY-WORKBENCH-045')" name="1">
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
      :style="isFullScreen ? 'min-height: 100vh;' : ''" :key="key" ref="screenshotTarget">
      <GridLayout :class="{ 'show-grid': showGrid }" v-model:layout="state.layout" :margin="state.margin" :key="key"
        :col-num="state.colNum" :row-height="state.rowHeight" :is-draggable="state.draggable && isOperable"
        :is-resizable="isOperable" :vertical-compact="true" :use-css-transforms="true">
        <GridItem v-for="(item, index) in state.layout" :key="item.i" :static="item.static" :x="item.x" :y="item.y" :w="item.w"
          :h="item.h" :i="item.i" :max-w="item.maxW" :max-h="item.maxH" :min-w="item.minW" :min-h="item.minH" drag-allow-from=".drag-area"
          class="show-drag-area"
          :class="[item.name == 'Text' && 'bg-reset',item.name == 'CardCombination' && 'scroll-grid',(item.checked) && 'grid-checked']"
          @click.native="checkGrid(item, index)"
          @resized="resizedEvent" @resize="()=>isDrag=true" @move="()=>isDrag=true" @moved="movedEvent"
          @mouseup="mouseup">
          <div class="drag-area">
            <i class="iconfont icon-yidongheng"></i>
          </div>
          <div v-show="showGrid" class="divBlock"></div>
          <!-- {{ getRawComp(item.name) }} -->
          <component ref="layoutItemRef" :is="getRawComp(item.name)" :width="item.w" :height="item.h" :info="item"
            :parentRowHeight="state.rowHeight" :parentRowWidth="state.rowWidth" :enable="false" :id="item.id"
            :editFlag="!(!saveFlag && !headerVisible)"
            @sizeChange="info => sizeChange(info, item)"
            v-if="item.id" @resizeComp="(newH)=>combinationResize(item,newH)"
            @change="(info)=>changeCompInfo(info,item)" @delete="deleteComp"
            @loadIndexCard="metaData=>loadIndexCard(metaData,item)" :key="item.i"></component>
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
    <!--发布（立即 定时）-->
    <el-dialog :title="'工作台上架'" v-model="publishType.visible" width="500px" class="publish-dialog"
      @close="publishCloseCallBack">
      <div class="publish-box">
        <el-form ref="form" :model="form" label-width="100px">
          <el-form-item label="工作台名称">
            <el-input v-model="pageTitle" disabled></el-input>
          </el-form-item>
          <el-form-item label="申请说明">
            <el-input type="textarea" v-model="desc" :autosize="{ minRows: 4, maxRows: 8 }" maxlength="200" show-word-limit placeholder="请输入" clearable></el-input>
          </el-form-item>
        </el-form>
        <!-- <el-radio-group v-model="publishType.optType" @change="changePublishOpr">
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
        <p><span style="color:red;font-size:12px;font-weight:bold">*</span>{{ getLangLabel('WB-INDEX-0033') }}</p> -->
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="publishType.visible = false">{{ getLangLabel('WB-INDEX-0026') }}</el-button>
          <el-button @click="submitPublish" type="primary">{{ getLangLabel('WB-INDEX-0027') }}</el-button>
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
    <!-- <work-bench-drawer ref="workbenchDrawer" /> -->
     <!-- <work-bench-drawer1 ref="workbenchDrawer" /> -->
  </div>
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

  <!-- <el-dialog
    :title="getLangLabel('RP0001-131')"
    v-model="dialogVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="dialogClose"
    :width="lang == 'en' ? '750px':'500px'"
    class="approval-tip-dialog"
  >
    <p v-if="approvingComCount > 0">{{ getLangLabel('DATA-COMMON-0101') }}，<span class="cursor-pointer" @click="goToApproval('comb')">{{ getLangLabel('DATA-COMMON-0103') }} >></span></p>
    <p v-if="approvingFormCount > 0">{{ getLangLabel('DATA-COMMON-0102') }}，<span class="cursor-pointer" @click="goToApproval('report')">{{ getLangLabel('DATA-COMMON-0103') }} >></span></p>
  </el-dialog> -->
  <cardConfigDrawer ref="cardConfigRef" @saved="handleCardSaved" @reload="handleCardReload"></cardConfigDrawer>
</template>
<script setup>
import { reactive, ref } from 'vue';
import eventBus from "@/utils/eventBus"
import { GridLayout, GridItem } from 'vue-grid-layout-v3';
import compMap from "@/views/system/workbenches/compMap";
import layoutSetting from "@/views/system/workbenches/layoutSetting";
import { ElForm, ElMessageBox, ElLoading, ElMessage } from "element-plus";
import { Finished, Iphone, Monitor, Share } from '@element-plus/icons-vue';
import useUserStore from '@/store/modules/user'
import MyToDo from "./templates/myToDo.vue";
import CardImg from '@/assets/images/tianhe/u1579.svg';
import StateImg from '@/assets/images/tianhe/u1577.svg';
import ReportImg from '@/assets/images/tianhe/u1581.svg';
import NewsImg from '@/assets/images/tianhe/u1617.svg';
import ImageImg from '@/assets/images/tianhe/u1611.svg';
import TextImg from '@/assets/images/tianhe/u1616.svg';
import CardConfigDrawer from '@/views/indexCard/components/cardConfigDrawer.vue'
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue';
/**
 * 分享截图lib
 */
import html2canvas from 'html2canvas';
import WorkBenchDrawer from './components/WorkBenchDrawer.vue';
import WorkBenchDrawer1 from './components/workbenchdrawer1.vue';

import {
  getCopyHomePageList,
  getEditHomePageInfo,
  getInitOnLine,
  onlineOrOffHomePage,
  saveHomePage,
  copyHomePage,
  getApprovingBusiCount,
  getNewHomePageMsg,
  saveDefaultHomePage
} from "@/api/system/home";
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
import { addHomepageStatistics,serviceOffLineRefLang } from "@/api/marketManage/marketManage.js";
const { getLangLabel } = useLanguage();
const userStore = useUserStore()
const layoutItemRef = ref(null);
const refreshFlag = ref(true)
/**
 * 选择人员弹窗
 */
import SelectUser from "./templates/selectUser.vue";
/**
 * 截图区域ref
 */
const screenshotTarget = ref(null);

const workbenchDrawer = ref(null)
const cardConfigRef = ref()
const props = defineProps({
  //我的配置,从工作台传过来
  myStateData: {
    type: Object,
    default: () => null,
  },
  from: {
    type: String,
    default: ''
  },
})
const emit = defineEmits(['refresh'])
const targetRef = ref(null);
const selectRef = ref(null)
const bounds = { "left": 0, "top": 0, "right": 0, "bottom": 0, "position": "css" };
const onDrag = e => {
  e.target.style.transform = e.transform;
};
const homeStore = useHomeStore();
const mouseup = async () => {
  isDrag.value = false;
}
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();
const appIndexUrl = ref(import.meta.env.VITE_APP_INDEX_URL);
const iframeKey = ref(1);
const chooseWorkBenchesHomeType = ref();
const iframeLoading = ref(true);
const saveFlag = ref(false);
const baseHomeId = ref('')
const chooseIndexVisible = ref(false);
const key = ref(0)
const newHomePage = ref()
const isAdd = route.name === 'add-workbenches';//新增的路由
const isEdit = route.name === 'edit-workbenches';//编辑的路由
const isWorkbenches = route.name === 'shareIndex';//工作台的路由
const viewType = ref('pc');
const appLayout = ref([]);
const isPreview = route.query.type === 'preview';//是否指标卡预览
//const isTodo = ref(false);
const headerVisible = ref(!isWorkbenches);
const isOperable = ref(false);
const toolRef = ref(ToolDialog);
const loading = ref(false);
const pageTitle = ref('');
const desc = ref('')
const homeDesc = ref('');
let pageId = route.params.id;
let homeType = isWorkbenches ? '1' : (route.params.type || '1');
const copyVisible = ref(false);
const pageList = ref([]);
const copyFormRef = ref(ElForm);
const copyData = ref({});
const isDrag = ref(false);
const rules = {
  pageId: [
    { required: true, message: `${getLangLabel('WB-INDEX-0070')}！` }
  ],
};
const form = ref({
  name:pageTitle.value,
  desc:''
})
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

const currentHour = (() => {
  return new Date().getHours();
});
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

// 发布内容
const handlePublishContent = () => {
  // workbenchDrawer.value.handleChangeDrawer()
  router.push(`/market-manage/addTjMarket?pageId=${pageId}`);
}

const todoTotal = ref(0);
const todoPopover = ref(null);
const showGrid = ref(false);
const drawer = ref(false);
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
    id: '2', name: 'StateNew', title: computed(()=>getLangLabel('WB-INDEX-0009')), status: false,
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
    id: '7', name: 'Text', title: computed(()=>getLangLabel('WB-INDEX-0013')),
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

const loadWorkBench = (layout = []) => {
    const fullLayout = layout.map(item => ({...item, checked: false}));
    console.log('newvalchangefirst')

    // 分批加载配置
    const batchSize = 5;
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
            setTimeout(loadNextBatch, 500); // 约一帧的时间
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
//工作台元数据
let state = reactive(_.cloneDeep(layoutSetting));
watch(() => props.myStateData, (v, o) => {
  // console.log(v,'vvvvvvvvv');

  if (!!props.myStateData && Object.keys(props.myStateData).length > 0) {
    let cloneDeep = _.cloneDeep(props.myStateData);
// console.log(cloneDeep,'cloneDeepcloneDeep');

    chooseWorkBenchesHomeType.value = props.myStateData?.homeType
    // 基础数据赋值
    pageTitle.value = props.myStateData.homeName;
    homeDesc.value = props.myStateData.homeDesc || ''
    pageId = props.myStateData.pageId;
    loadWorkBench(cloneDeep.content?.layout)
  }
}, { immediate: true });
if (isEdit) {
  //初始化编辑数据
  getEditHomePageInfo({ id: pageId }).then((res) => {
    if (res.code === 200) {
      const _state = !!res.data.content ? JSON.parse(res.data.content) : [];
      appLayout.value = !!res.data.appContent ? JSON.parse(res.data.appContent) : [];
      state.layout = _state.layout || [];
      pageTitle.value = res.data.homeName ?? pageTitle.value;
      homeDesc.value = res.data.homeDesc || ''
      homeStore.setLayout(_state.layout || []);
      if (state.layout && state.layout.findIndex(item => item.name === 'StateBoard') !== -1) {
        homeStore.setPopoverIsVisible(false);
      }
    } else {
      console.error('查询编辑数据失败');
    }
  });
}
if (isAdd) {
  homeStore.setLayout([]);
}
let perWidth = ref(0);
const _w_h_radio = layoutSetting._w_h_radio;//格栅的宽高比
const eidtWorkBenches = () => {
  isOperable.value = true
  saveFlag.value = true
  drawer.value = false
  key.value = key.value + 1
  setTimeout(() => {
    addBgEventListener()
  }, 200);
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
const clearWorkBenches = () => {
  state.layout = []
  homeStore.setLayout([])
  pageId = ''
  homeDesc.value = ''
  saveAnyTime()
  pageTitle.value = userStore.nickname + '默认工作台'
  drawer.value = false
}
const chooseWorkBenches = async (flag=true) => {
 let res = {}
 if(flag){
 res =  await chooseWorkBenchesDialog({pageId: pageId}).catch(() => {
   getNewHomePageMsgFn()
 })
 }else{
  res = {
    id:route.params.id
  }
 }
 if (!res) {
   return
 }
 console.log(res,'res');

 await saveDefaultHomePage({id: res.id});
 drawer.value = false
 loading.value = true;
 pageId = res.id
 pageTitle.value = res.homeName
 chooseWorkBenchesHomeType.value = res?.homeType
 homeDesc.value = res.homeDesc
 saveFlag.value = false
//  state.layout = JSON.parse(res.content).layout;
 loadWorkBench(JSON.parse(res.content).layout);
 proxy?.$modal.msgSuccess(`${getLangLabel('DATA-APP-019')}`);
 loading.value = false;
 getNewHomePageMsgFn()
}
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
    type:'success',
    message:`${getLangLabel('WB-INDEX-0077')}`,
    grouping:true,
    repeatNum:0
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
/**
 * 截图分享 function
 */
const takeScreenshot = async () => {
  // 确保目标元素存在
  if (!screenshotTarget.value) {
    console.error('[截图失败] 截图目标元素未找到');
    ElMessage.error(`截图失败：目标元素未找到`);
    return;
  }

  // 显示加载提示
  const loadingInstance = ElLoading.service({
    text: `正在生成截图...`,
    background: 'rgba(0, 0, 0, 0.7)'
  });

  try {
    // 调用 html2canvas 生成截图
    const canvas = await html2canvas(screenshotTarget.value, {
      useCORS: true, // 支持跨域图片
      scale: 2, // 提高截图清晰度，2倍图
      logging: false, // 关闭 html2canvas 控制台日志
    });

    // 将 canvas 转换为图片 URL
    const imageURL = canvas.toDataURL('image/png');

    // 创建下载链接
    const link = document.createElement('a');
    link.href = imageURL;
    link.download = `workbench-screenshot-${new Date().getTime()}.png`;

    // 触发下载
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 显示成功消息
    ElMessage.success(`截图已成功下载`);
  } catch (error) {
    console.error('[截图失败]', error);
    ElMessage.error(`截图失败，请稍后重试`);
  } finally {
    // 关闭加载提示
    loadingInstance.close();
  }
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
  let find = [...compList1.value, ...compList2.value].find(i => i.name === 'CardCombination');
  let cloneDeep = _.cloneDeep(find);
  let res = await getIndexDetailOnLineLang({ langConfigId: cardItem.langConfigId });
  let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
  let _metaData = JSON.parse(obj?.indexDetail) || {};
  const indexSizeW = Number(cardItem.indexSize?.split('*')[0])
  const indexSizeH = Number(cardItem.indexSize?.split('*')[1])
  cloneDeep.id = cardItem.langConfigId;
  cloneDeep.langConfigId = cardItem.langConfigId;
  cloneDeep.w = indexSizeW || _metaData.w || 4;
  cloneDeep.h = indexSizeH || _metaData.h || 3;
  cloneDeep.minH = _metaData.minH || 2;
  cloneDeep.minW = _metaData.minW || 2;
  console.log(cloneDeep)
  addCompToCanvas(cloneDeep);

  //记录操作日志
  addHomepageStatistics({ busiType: '2', opType: '2', busiId: cardItem.langConfigId })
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
};
const initAppLayout = () => {
  let filterLayout = state.layout.filter(item => item.name === 'CardCombination' || item.name === 'Text');
  if (appLayout.value.length === 0) {
    appLayout.value = filterLayout;
  } else {
    appLayout.value?.forEach(item => {
      let find = state.layout?.find(_item => item.id === _item.id);
      !!find && (item.indexName = find.indexName);
    })
    let oldChartLayoutData = filterLayout.filter(item => appLayout.value.map(m => m.i).includes(item.i));
    //判断appLayout.value和chartLayoutData顺序是否一致
    let every = appLayout.value.length === oldChartLayoutData.length && appLayout.value.every((item, index) => item.i === oldChartLayoutData[index].i);
    //如果不一致，新增的组件放到最后
    if (!every) {
      appLayout.value = appLayout.value.filter(item => filterLayout.map(m => m.i).includes(item.i));
      appLayout.value = [...appLayout.value, ...filterLayout.filter(c => !appLayout.value.map(item => item.i).includes(c.i))];
    } else { //如果一致,则按照从左到右,从上到下的排序
      const orderMap = new Map(filterLayout.map((item, index) => [item.i, index]));
      appLayout.value = [...filterLayout].sort((a, b) => {
        return (orderMap.get(a.i) || 0) - (orderMap.get(b.i) || 0);
      });
    }
  }
}

const toAppView = () => {
  initAppLayout();
  viewType.value = 'app';
  iframeLoading.value = true;
}
const postLayoutToApp = () => {
  const iframe = document.getElementById('appIframe');
  iframe?.contentWindow.postMessage({
    cmd: 'pcUpdate',
    data: _.cloneDeep(appLayout.value)
  }, '*');
}
const updateAppLayout = (_appLayout) => {
  let filterLayout = state.layout.filter(item => item.name === 'CardCombination' || item.name === 'Text');
  // 获取当前布局数据
  const currentLayoutData = filterLayout;
  // 创建一个 Map 来加速查找排序索引
  const orderMap = new Map(_appLayout.map((item, index) => [item.i, index]));
  // 按照 _appLayout 的顺序对 currentLayoutData 排序
  appLayout.value = [...currentLayoutData].sort((a, b) => {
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
  drawer.value = !drawer.value;
}
const isAddedComp = (comp) => {
  return !!state.layout?.find(item => item.name === comp.name);
}
const toFullScreen = () => {
  let full = document.fullscreenElement;
  if (!full) {
    document.querySelector('.app-main').requestFullscreen();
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
  chooseWorkBenchesHomeType.value = '1'
 saveConfig(true, {
  saveFlag: 1,
 })
}
const closeSaveHeader = () => {
  saveFlag.value = false
  isOperable.value = false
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
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    anyDog: myStateDataCpu.value?.anyDog || null,
  };

  copyHomePage(data).then(res => {
    pageId = res.data.id
    pageTitle.value = home.homeName
    homeDesc.value = home.homeDesc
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
const saveConfig = async (showSuccessMsg = true, params = {}) => {
  let saveData = _.cloneDeep(state);
  saveData.layout.forEach((item) => {
    item.checked = false
    if (item.name==='CardCombination') {
      item.saved = true;
    }
    if (isWorkbenches && homeStore.$state.isSelfHomePage == '0' && item.name === 'StateNew') {
      item.id = uuidv4();
    }
  })
  // 初始化appLayout 确保appLayout.value有数据
  initAppLayout();
  saveData.bgLayout = [];
  let data = {
    id: pageId,
    homeName: pageTitle.value,
    saveFlag: params.saveFlag || 0,
    homeType: homeType || '0',
    content: JSON.stringify(saveData),
    appContent: JSON.stringify(appLayout.value),
    anyDog: myStateDataCpu.value?.anyDog || null,
    homeDesc: homeDesc.value,
    baseHomeId: baseHomeId.value,
    ...params
  };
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
      console.log('保存成功===========saveData.layout', saveData.layout);
      homeStore.setSelfHomePage(res?.data?.isSelfHomePage);
      homeStore.setLayout(saveData.layout);
      homeStore.setDefaultId(pageId);
      emit('refresh')
    } else {
      ElMessage.error(res.msg);
    }
  }).catch((err) => {
    console.log(err)
  }).finally(() => {
    !!loadingInstance && loadingInstance.close();
    saveFlag.value = false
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
const publishConfig = async () => {
  viewType.value = 'pc';
  publishType.value.id = pageId ? pageId : '';
  if (!pageId) {
    ElMessage.error(`${getLangLabel('WB-INDEX-0062')}`);
    return;
  }
  form.value = Object.assign(form.value,{
    name:pageTitle.value,
    desc:''
  })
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

  console.log(form.value,pageTitle.value,'formV');

  publishType.value.visible = true;
};
const toManager = () => {
  const pass = validateLastData();
  let path = homeType === '0' ? '/system/systemIndex' : '/system/person-home-manage';

  proxy?.$modal.confirm(`${getLangLabel('WB-INDEX-0063')}？`).then(() => {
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
  console.log(route,'route');
  // return
  let {id} = route.params
  let {status} = route.query
  await proxy?.$modal.confirm(`确认提交工作台上架申请？`)
  await serviceOffLineRefLang({
    langConfigId: id,
    serviceStatus: statusf,
    applyDesc:desc.value
  });
  proxy?.$modal.msgSuccess('上架成功')
  // if (publishType.value.optType == '2' && (publishType.value.date == '' || publishType.value.time == '')) {
  //   proxy?.$modal.msgError(`${getLangLabel('WB-INDEX-0065')}！`);
  //   return;
  // }
  // let time = timeOptions.value.find((el) => el.value == publishType.value.time)?.label || '';
  // let onlineTime = publishType.value.date.concat(' ' + time);
  // if (publishType.value.optType == '1') {
  //   onlineTime = ''
  // }
  // await onlineOrOffHomePage({
  //   id: pageId ? pageId : '',
  //   homeStatus: '12',
  //   onlineTime: onlineTime
  // });
  // proxy?.$modal.msgSuccess(`${getLangLabel('WB-INDEX-0066')}`);
  // publishCloseCallBack();
};

const getTotal = (total) => {
  todoTotal.value = total || 0;
};

const loadIndexCard = (metaData, item) => {
  state.layout.forEach((indexItem) => {
    if (indexItem.langConfigId === metaData.baseInfo.langConfigId) {
      indexItem.indexName = metaData.baseInfo.indexName;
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
    if(!headerVisible.value) {
      saveFlag.value = true
    }
  }
};
let isMouseDown = ref(false);
onMounted(async () => {
  updatePerWidth(); // 初始化时调用一次
  getNewHomePageMsgFn()
  document.addEventListener('keydown', handleGlobalKeydown);
  window.addEventListener('resize', updatePerWidth);
  window.addEventListener('fullscreenchange', (event) => {
    let full = document.fullscreenElement;
    if (!full) {
      isFullScreen.value = false;
    }
  });

  eventBus.on('addToWorkbench', async (param) => {
    let find = [...compList1.value, ...compList2.value].find(i => i.name === 'CardCombination');
    let cloneDeep = _.cloneDeep(find);
    let res = await getIndexDetailOnLineLang({ langConfigId: param.langConfigId });
    let obj = res.data.indexLangList.find(item => item.langTypeTitle === lang) || res.data.indexLangList.find(item => item.langType === res.data.defaultLangType);
    let _metaData = JSON.parse(obj?.indexDetail)||{};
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


  const handles = document.querySelectorAll('.moveable-area');
  handles.forEach(handle => {
    handle.addEventListener('mousedown', () => {
      setTimeout(() => {
        isMouseDown.value = false;
      }, 10);
    });
  });
  isOperable.value = !isWorkbenches
  proxy.$nextTick(() => {
    setTimeout(() => {
      addBgEventListener()
    }, 200);
  })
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


const handleSelectUsers = (flag) => {
  selectRef.value.show(null,'report');
  selectRef.value.changeWorkbenchFlag(flag)
}


onUnmounted(() => {
  channel.close();
  channelB.close();
  channelC.close();
  window.removeEventListener('resize', updatePerWidth);
  document.removeEventListener('keydown', handleGlobalKeydown);
  eventBus.off('addToWorkbench');
});

defineExpose({
  isFullScreen,
})
</script>
<style lang="scss">
.my-custom-drawer {
  width: 400px !important;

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
.publish-box{
  margin-top: 10px;
}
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
  color: withe;
  cursor: pointer;
  padding: 0.2rem;

  .share-item {
    padding:2px 2px;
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

}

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
  width: 100&;
  display: flex;
  justify-content: space-between;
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
  width: 100vw;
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

.hform{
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
.grid-checked{
  border: 1px solid var(--el-color-primary) !important;
}
.todoTotalClass{
  background: #f00;
  color: #fff;
  padding: 0px 2px;
  border-radius: 6px;
  font-size: 12px;
}
.todoEmptyTotalClass{
  background: #9D9D9D;
  color: #fff;
  padding: 0px 2px;
  border-radius: 6px;
}
:deep(.el-table__body){
  padding-bottom: 10px;
}
</style>
