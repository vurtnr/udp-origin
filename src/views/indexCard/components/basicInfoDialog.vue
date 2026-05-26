<template>
  <el-dialog
    :title="getLangLabel('RP0001-112')"
    v-model="visible"
    width="1100px"
    top="5vh"
    :footer="null"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    append-to-body
    @close="close"
    class="add-index-dialog"
  >
    <el-form :model="formData" :rules="formRules" ref="addFormRef" label-suffix=":" label-width="170px" class="form-dom">
      <el-form-item :label="getLangLabel('DATA-COMMON-0017')" prop="indexConfigType">
        <el-radio-group v-model="formData.indexConfigType" :disabled="!!route.query.id">
          <!-- <el-radio value="0">{{getLangLabel('DATA-COMMON-0018')}}</el-radio> -->
          <el-radio value="1">{{getLangLabel('DATA-COMMON-0019')}}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="getLangLabel('DATA-WGY-WORKBENCH-030')" prop="sourceType" v-if="formData.indexConfigType == '1'">
        <el-select v-model="formData.sourceType" :placeholder="getLangLabel('DATA-MARKET-0002')" style="width: 570px" @change="chooseSourchType">
          <el-option v-for="item in BIList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
        </el-select>
      </el-form-item>
      <div class="defalut-lang_set">
        <el-form-item :label="getLangLabel('DATA-COMMON-0002')">
          <el-checkbox-group v-model="langCheckList">
            <el-checkbox
              v-for="(langItem,key) in allLangList"
              :label="langItem.langTitle"
              :value="langItem.langTitle"
              @change="(val:any)=>chooseLangVal(val,langItem.langTitle,key)"
              :disabled="cancvsLangText===langItem.langTitle&&formData.indexConfigType!=='1'"
            />
          </el-checkbox-group>
          <el-form-item :label="getLangLabel('DATA-COMMON-0001')">
            <el-tooltip class="box-item" effect="dark" :content="getLangLabel('DATA-COMMON-0004')" placement="top">
              <i class="iconfont icon-xinxi-quan"></i>
            </el-tooltip>
            <el-select v-model="formData.defaultLangType" :placeholder="getLangLabel('DATA-MARKET-0002')" clearable style="width: 395px">
              <el-option v-for="item in langList" :key="item.langType" :label="item.langTitle" :value="item.langType" />
            </el-select>
          </el-form-item>
        </el-form-item>
      </div>
      <el-form-item :label="getLangLabel('DATA-WGY-WORKBENCH-076')">
        <el-input
          v-model.trim="formData.roleModuleCode"
          maxlength="150"
          show-word-limit
          clearable
          style="width: 570px"
          :placeholder="getLangLabel('WB-INDEX-0084')"
        />
      </el-form-item>

      <el-tabs v-model="langVal" class="index-langList">
        <el-tab-pane v-for="(indexLangList,key) in formData.indexLangList" :label="indexLangList.langText" :name="indexLangList.langText">
          <el-form-item :label="getLangLabel('DATA-MARKET-0045')" :prop="'indexLangList.'+key+'.indexName'" :rules="formRules.indexName">
            <el-input
              v-model="indexLangList.indexName"
              maxlength="150"
              show-word-limit
              clearable
              style="width: 570px"
              :placeholder="getLangLabel('WB-INDEX-0084')"
            />
          </el-form-item>
          <el-form-item
            v-if="formData.indexConfigType==='1'"
            :label="getLangLabel('DATA-COMMON-0020')"
            :class="!!indexLangList.pcFormUrl?'have-url':''"
            :prop="'indexLangList.'+key+'.pcFormUrl'"
          >
            <el-input v-model="indexLangList.pcFormUrl" readOnly style="width: 570px" :placeholder="getLangLabel('DATA-MARKET-0002')" ref="inputRef">
              <template #append>
                <div class="append-button">
                  <el-button type="primary" @click="choosePcFormUrl(indexLangList,key)">{{getLangLabel('DATA-COMMON-0021')}}</el-button>

                  <el-button type="danger" class="clear-btn" @click="clearFormUrl(key)">{{getLangLabel('RP0001-47')}}</el-button>
                </div>
              </template>
            </el-input>
          </el-form-item>
          <el-form-item
            :label="getLangLabel('DATA-WGY-WORKBENCH-059')"
            :class="!!indexLangList.pcFormUrl ? 'have-url' : ''"
            :prop="'indexLangList.' + key + '.pcFormParam'"
          >
            <el-input v-model="indexLangList.pcFormParam" style="width: 570px" :placeholder="getLangLabel('DATA-MARKET-0002')" ref="inputRef">
            </el-input>
          </el-form-item>

          <el-form-item v-if="formData.indexConfigType==='1'" :label="getLangLabel('DATA-COMMON-0022')">
            {{indexLangList.pcFormOriginId}}
          </el-form-item>
          <el-row v-if="formData.indexConfigType === '1'">
            <el-col :span="8">
              <el-form-item :label="getLangLabel('RP0001-WZ-13')" prop="width" label-width="170px">
                <el-input-number v-model="indexLangList.width" :min="2" :max="12" style="width: 200px" :placeholder="getLangLabel('WB-INDEX-0084')" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="getLangLabel('RP0001-WZ-14')" prop="height" label-width="170px">
                <el-input-number
                  v-model="indexLangList.height"
                  :min="2"
                  :max="12"
                  style="width: 200px"
                  :placeholder="getLangLabel('WB-INDEX-0084')"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item v-if="formData.indexConfigType==='1'" :label="getLangLabel('DATA-COMMON-0023')" prop="appFormUrl">
            <el-input v-model="indexLangList.appFormUrl" style="width: 570px" :placeholder="getLangLabel('DATA-MARKET-0002')">
              <template #append>
                <div class="append-button">
                  <el-button type="primary" @click="chooseAppFormUrl(indexLangList,key)">{{getLangLabel('DATA-COMMON-0021')}}</el-button>
                  <el-button type="danger" class="clear-btn" @click="clearFormUrl(key,'appFormUrl')">{{getLangLabel('RP0001-47')}}</el-button>
                </div>
              </template>
            </el-input>
            <span class="app-height">
              <span>高度</span>
              <el-input-number v-model="indexLangList.appHeight" :min="0" controls-position="right" style="width: 100px"></el-input-number>
              <span>px</span>
            </span>
          </el-form-item>
          <el-form-item
            :label="getLangLabel('DATA-WGY-WORKBENCH-059')"
            :class="!!indexLangList.pcFormUrl ? 'have-url' : ''"
            :prop="'indexLangList.' + key + '.appFormParam'"
          >
            <el-input v-model="indexLangList.appFormParam" style="width: 570px" :placeholder="getLangLabel('DATA-MARKET-0002')" ref="inputRef">
            </el-input>
          </el-form-item>
          <el-form-item v-if="formData.indexConfigType==='1'" :label="getLangLabel('DATA-COMMON-0022')">
            {{indexLangList.appFormOriginId}}
          </el-form-item>
          <el-form-item :label="getLangLabel('DATA-COMMON-0024')" class="tinymce-con">
            <Tinymce v-model:modelValue="indexLangList.indexDesc" :ref="`TinymceRef${key+1}`"></Tinymce>
          </el-form-item>
          <el-form-item :label="getLangLabel('DATA-ZHIBIAOKA-0002')" :prop="'indexLangList.'+key+'.indexInterval'" :rules="formRules.indexInterval">
            <el-input
              v-model="indexLangList.indexInterval"
              maxlength="50"
              show-word-limit
              clearable
              style="width: 570px"
              :placeholder="getLangLabel('WB-INDEX-0084')"
            />
          </el-form-item>

          <!--          <el-form-item :label="getLangLabel('DATA-COMMON-0009')" :prop="'indexLangList.'+key+'. indexDim'">
            <el-input v-model="indexLangList.indexDim" maxlength="50" show-word-limit clearable style="width: 570px"
              :placeholder="getLangLabel('WB-INDEX-0084')" />
          </el-form-item>-->
          <el-form-item :label="getLangLabel('DATA-COMMON-0009')" :prop="'indexLangList.'+key+'. indexDim'">
            <el-tree-select
              ref="dimRef"
              v-model="indexLangList.dimCodeList"
              :data="serviceDimsList"
              :props="{ value: 'dimCode', label: 'dimName', children: '' }"
              node-key="dimCode"
              :placeholder="getLangLabel('WB-INDEX-0084')"
              :teleported="false"
              clearable
              filterable
              multiple
              check-strictly
              :max-collapse-tags="3"
              collapse-tags
              collapse-tags-tooltip
              popper-class="dim-popper"
              show-checkbox
              :check-on-click-node="true"
              style="width: 570px"
            ></el-tree-select>
          </el-form-item>
          <el-form-item :label="getLangLabel('DATA-COMMON-0025')" :prop="'indexLangList.'+key+'.indexSource'" :rules="formRules.indexSource">
            <el-input
              v-model="indexLangList.indexSource"
              maxlength="50"
              show-word-limit
              clearable
              style="width: 570px"
              :placeholder="getLangLabel('WB-INDEX-0084')"
            />
          </el-form-item>
          <el-form-item :label="getLangLabel('DATA-MARKET-0042')" class="full-width" required>
            <div class="upload">
              <span class="upload-tip-text">{{ getLangLabel('DATA-COMMON-0026') }}</span>
              <div class="upload-box">
                <el-upload
                  action="#"
                  list-type="picture-card"
                  accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg"
                  :auto-upload="false"
                  :limit="1"
                  :on-preview="handlePictureCardPreview"
                  :on-change="(uploadFile: UploadFile, uploadFiles: UploadFiles)=>imgPcHandleChange(uploadFile,uploadFiles,indexLangList)"
                  :on-remove="(uploadFile: UploadFile, uploadFiles: UploadFiles)=>handleRemovePc(uploadFile,uploadFiles,indexLangList)"
                  :file-list="indexLangList.fileListPc"
                  :class="{ 'hide': indexLangList.hideUploadBtnPc }"
                >
                  <p>
                    <el-icon>
                      <Plus />
                    </el-icon>
                  </p>
                  <p>{{getLangLabel('DATA-COMMON-0027')}}</p>
                </el-upload>
                <el-upload
                  action="#"
                  list-type="picture-card"
                  accept=".jpg,.JPG,.png,.PNG,.JPEG,.jpeg"
                  :auto-upload="false"
                  :limit="1"
                  :on-preview="handlePictureCardPreview"
                  :on-change="(uploadFile: UploadFile, uploadFiles: UploadFiles)=>imgAppHandleChange(uploadFile,uploadFiles,indexLangList)"
                  :on-remove="(uploadFile: UploadFile, uploadFiles: UploadFiles)=>handleRemoveApp(uploadFile,uploadFiles,indexLangList)"
                  :file-list="indexLangList.fileListApp"
                  :class="{ 'hide': indexLangList.hideUploadBtnApp}"
                >
                  <p>
                    <el-icon>
                      <Plus />
                    </el-icon>
                  </p>
                  <p>{{getLangLabel('DATA-COMMON-0028')}}</p>
                </el-upload>
              </div>
              <div class="upload-tip">
                <i class="iconfont icon-xinxi-quan"></i>
                <div class="tip-text">
                  <p>{{getLangLabel('DATA-COMMON-0029')}}</p>
                  <!-- <p>2、移动端不上传时默认按PC端脱敏样例展示</p> -->
                </div>
              </div>
            </div>
            <el-dialog :title="getLangLabel('DATA-COMMON-0030')" v-model="dialogVisible">
              <img w-full :src="dialogImageUrl" alt="" style="width: 100%;height: 400px;object-fit: contain;" />
            </el-dialog>
          </el-form-item>
        </el-tab-pane>
      </el-tabs>
      <el-form-item :label="getLangLabel('DATA-COMMON-0031')" prop="needApply">
        <el-tooltip class="box-item" effect="dark" :content="getLangLabel('DATA-COMMON-0032')" placement="top">
          <i class="iconfont icon-xinxi-quan mar10"></i>
        </el-tooltip>
        <el-radio-group v-model="formData.needApply">
          <el-radio value="0">{{getLangLabel('DATA-COMMON-0033')}}</el-radio>
          <el-radio value="1">{{getLangLabel('DATA-MARKET-0009')}}</el-radio>
        </el-radio-group>
      </el-form-item>
      <div style="display: flex;">
        <el-form-item :label="`${getLangLabel('DATA-WGY-WORKBENCH-018')}`" prop="indexOwnerName" required>
          <el-autocomplete
            v-model="formData.indexOwnerName"
            :fetch-suggestions="searchOwner"
            :trigger-on-focus="false"
            value-key="nickName"
            clearable
            style="width: 570px"
            :placeholder="getLangLabel('DATA-COMMON-0034')"
            @select="handleOwnerSelect"
            @blur="indexOwnerBlur"
          />
        </el-form-item>
        <!--        <el-form-item label="天讯号" prop="indexOwnerTx" class="half-width">
          <el-input v-model="formData.indexOwnerTx"  maxlength="50" show-word-limit clearable style="width: 570px" />
        </el-form-item>-->
      </div>
      <div style="display: flex;">
        <el-form-item :label="getLangLabel('DATA-COMMON-0035')" prop="indexButler">
          <el-autocomplete
            v-model="formData.indexButlerName"
            :fetch-suggestions="searchOwner"
            :trigger-on-focus="false"
            value-key="nickName"
            clearable
            style="width: 570px"
            :placeholder="getLangLabel('DATA-COMMON-0034')"
            @select="handleButlerSelect"
            @blur="indexButlerBlur"
          />
        </el-form-item>
        <!--        <el-form-item label="天讯号" prop="indexButlerTx" class="half-width">
          <el-input v-model="formData.indexButlerTx"  maxlength="50" show-word-limit clearable style="width: 570px" />
        </el-form-item>-->
      </div>
      <el-form-item :label="getLangLabel('RP0001-150')" prop="marketShow">
        <el-radio-group v-model="formData.marketShow">
          <el-radio label="0">{{getLangLabel('RP0001-152')}}</el-radio>
          <el-radio label="1">{{getLangLabel('RP0001-153')}}</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item
        :label="labelList[0]?.name"
        prop="busiLabelIds"
        :rules="[{required: true, message: labelList[0]?.name+getLangLabel('DATA-COMMON-0036'), trigger: 'blur'}]"
      >
        <el-tree-select
          ref="busiRef"
          v-model="formData.busiLabelIds"
          :data="treeBusiData"
          :props="{ value: 'id', label: 'name', children: 'children' }"
          node-key="id"
          :placeholder="getLangLabel('DATA-MARKET-0002')"
          :teleported="false"
          clearable
          filterable
          multiple
          :multiple-limit="5"
          check-strictly
          :max-collapse-tags="5"
          collapse-tags
          collapse-tags-tooltip
          popper-class="tree-popper"
          @change="handleSelectBusi"
          style="width: 528px;margin-right: 10px;"
        ></el-tree-select>
        <span>({{ formData.busiLabelIds.length }}/5)</span>
      </el-form-item>
      <el-form-item :label="getLangLabel('DATA-COMMON-0037')" prop="secretLevel">
        <el-select v-model="formData.secretLevel" :placeholder="getLangLabel('DATA-MARKET-0002')" clearable style="width: 570px">
          <el-option v-for="item in secretList" :key="item.dictValue" :label="item.dictLabel" :value="item.dictValue" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item :label="getLangLabel('DATA-WGY-WORKBENCH-073')">
        <el-input v-model.trim="formData.roleModuleCode" maxlength="150" show-word-limit clearable style="width: 570px"
          :placeholder="getLangLabel('WB-INDEX-0084')" />
      </el-form-item> -->

      <el-form-item :label="getLangLabel('WB-INDEX-0072')">
        <div class="related-reports">
          <el-tag
            v-if="reportTags?.length>0"
            v-for="tag in reportTags"
            :key="tag"
            closable
            :disable-transitions="false"
            @close="reportTagsClose(tag)"
          >
            {{ tag.serviceTitle }}
          </el-tag>
          <el-button class="add-relatedReports" type="primary" @click="relatedReports">{{getLangLabel('DATA-WGY-WORKBENCH-012')}}</el-button>
        </div>
      </el-form-item>
      <el-form-item :label="getLangLabel('WB-INDEX-0073')">
        <div class="related-reports">
          <el-tag v-for="tag in cardIndexTags" :key="tag" closable :disable-transitions="false" @close="cardIndexTagsClose(tag)">
            {{ tag.indexName }}
          </el-tag>
          <el-button class="add-relatedReports" type="primary" @click="relatedCardIndex">{{getLangLabel('DATA-WGY-WORKBENCH-012')}}</el-button>
        </div>
      </el-form-item>
      <el-form-item :label="getLangLabel('DATA-APP-010')">
        <div class="related-reports">
          <el-tag v-for="tag in indexTags" :key="tag" closable :disable-transitions="false" @close="indexTagsClose(tag)">
            {{ tag.indName }}
          </el-tag>
          <el-button class="add-relatedReports" type="primary" @click="relatedIndex">{{getLangLabel('DATA-WGY-WORKBENCH-012')}}</el-button>
        </div>
      </el-form-item>
      <el-form-item :label="getLangLabel('DATA-MARKET-0083')">
        <div class="related-reports">
          <el-tag v-for="tag in filterTags" :key="tag" closable :disable-transitions="false" @close="filterTagsClose(tag)">
            {{ tag.dimName }}
          </el-tag>
          <el-button class="add-relatedReports" type="primary" @click="relatedFilter">{{getLangLabel('DATA-WGY-WORKBENCH-012')}}</el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="close">{{getLangLabel('RP0001-36')}}</el-button>
        <el-button @click="saveBasic" type="primary" v-loading.fullscreen.lock="loading">{{getLangLabel('RP0001-92')}}</el-button>
        <el-button
          type="primary"
          @click="confirmListing"
          v-loading.fullscreen.lock="loading"
          v-if="formData.indexConfigType==='1'"
          >{{ getLangLabel('DATA-COMMON-0094') }}</el-button
        >
      </div>
    </template>
  </el-dialog>
  <el-dialog v-model="showUrlDialog" width="60%" :title="getLangLabel('DATA-COMMON-0038')" @close="closeUrlDialog">
    <div class="query-origin">
      {{getLangLabel('MC0001-7')}}：
      <el-input
        v-model="queryOriginParams.originName"
        :placeholder="getLangLabel('MS0001-5')"
        @blur="fetchAddressList"
        @keyup.enter="fetchAddressList"
        clearable
      />
      <el-button
        type="primary"
        style="margin-left:10px;"
        @click="handUpdateData"
        v-if="updateBtnVisible"
        >{{getLangLabel('DATA-COMMON-0039')}}</el-button
      >
    </div>
    <el-table
      ref="queryOrigin"
      v-loading="tableLoading"
      :data="addressUrlList"
      tooltip-effect="dark myTooltips"
      :tooltip-options="{ popperClass: 'column-tips' }"
      :height="440"
    >
      <el-table-column :label="getLangLabel('MS0001-18')" width="60" type="index"></el-table-column>
      <el-table-column :label="getLangLabel('MC0001-7')" prop="originId" min-width="60" />
      <el-table-column :label="getLangLabel('DATA-COMMON-0040')" prop="originUrl" min-width="50" />
      <el-table-column :label="getLangLabel('MC0001-11')" width="120">
        <template #default="scope">
          <el-button type="text" @click="selectAddress(scope.row,urlType)">{{getLangLabel('DATA-COMMON-0021')}}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-if="queryOriginTotal > 0"
      v-model:total="queryOriginTotal"
      v-model:page="queryOriginParams.pageNum"
      v-model:limit="queryOriginParams.pageSize"
      @pagination="fetchAddressList"
    />
  </el-dialog>
  <el-dialog
    :title="getLangLabel('DATA-COMMON-0016')"
    class="publish-dialog"
    v-model="chooseLangDisable"
    @close="langModalCancel"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="560px"
  >
    <el-radio-group v-model="formData.langType">
      <el-radio v-for="item in formData.indexLangList" :value="item.langType">{{item.langText}}</el-radio>
    </el-radio-group>
    <p style="color: #ff3300">{{tipErrorMessage}}</p>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="langModalCancel">{{getLangLabel('RP0001-36')}}</el-button>
        <el-button type="primary" @click="langConfirm">{{getLangLabel('RP0001-92')}}</el-button>
      </div>
    </template>
  </el-dialog>

  <el-dialog
    :title="getLangLabel('RP0001-33')"
    class="publish-dialog"
    v-model="cancleLangVisible"
    @close="closeCancleLang"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="460px"
  >
    <div>{{getLangLabel('DATA-COMMON-0041')}}{{currentLangItem.langText}}{{getLangLabel('DATA-COMMON-0042')}}？</div>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="cancleDelLang">{{getLangLabel('RP0001-36')}}</el-button>
        <el-button type="primary" @click="confirmCancleLang">{{getLangLabel('RP0001-92')}}</el-button>
      </div>
    </template>
  </el-dialog>
  <el-dialog
    :title="getLangLabel('WB-INDEX-0072')"
    :footer="null"
    v-model="chooseReportVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="1200px"
    :append-to-body="true"
  >
    <!-- <Modal v-model:visible="chooseReportVisible" title="关联报表" :footer="null" centered :width="1200" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false"> -->
    <onlineReport
      @chooseReport="(item)=>chooseReportItem(item)"
      :ids="formData.reportTags?.map((el:any)=>{ return el.serviceId})"
      pageType="indexConfig"
    />
    <!-- </Modal> -->
  </el-dialog>
  <el-dialog
    :title="getLangLabel('WB-INDEX-0073')"
    :footer="null"
    v-model="chooseIndexVisible"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    width="1205px"
    :append-to-body="true"
  >
    <!-- <Modal v-model:visible="chooseIndexVisible" title="关联指标卡" :footer="null" centered :width="1205" :bodyStyle="{'overflow-y':'auto'}" destroyOnClose :maskClosable="false"> -->
    <dataIndex @chooseCard="(item)=>chooseCardItem(item)" :ids="formData.cardIndexTags?.map((el:any)=>{ return el.indexId})" pageType="indexConfig" />
    <!-- </Modal> -->
  </el-dialog>
  <el-drawer
    v-model="chooseIndexListVisible"
    :title="getLangLabel('DATA-WGY-WORKBENCH-013')"
    direction="rtl"
    :width="460"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    :append-to-body="true"
  >
    <!-- <Modal v-model:visible="chooseIndexListVisible" title="选择指标" :footer="null" centered :width="460" :bodyStyle="{'overflow-y':'auto'}" wrapClassName="right-modal" destroyOnClose :maskClosable="false"> -->
    <data-index-list
      @chooseCard="(item:any)=>chooseCardItem(item)"
      pageType="indexConfig"
      @closeIndex="closeIndexModal"
      @choosedIndexList="choosedIndexList"
      :indexTags="indexTags"
      :layoutBaseInfo="formData"
    />
    <!-- </Modal> -->
  </el-drawer>
  <el-drawer
    v-model="chooseFilterListVisible"
    :title="getLangLabel('DATA-MARKET-0083')"
    direction="rtl"
    :width="460"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    destroy-on-close
    :append-to-body="true"
  >
  <div class="filter-content">
    <el-checkbox-group v-model="chooseFilterList" class="checkbox-vertical">
      <el-checkbox v-for="item in filterList" :key="item.dimCode" :label="item.dimName" :value="item">
        {{ item.dimCode }} ({{ item.dimName }})
      </el-checkbox>
    </el-checkbox-group>
    <div class="bom-btn">
      <el-button plain @click="chooseFilterListVisible=false">取消</el-button>     <!-- 取消选择 -->
      <el-button type="primary" @click="choosedFilterList">确定</el-button> <!-- 确认选择 -->
    </div>
  </div>
  </el-drawer>
</template>
<script lang="ts" setup>
import {
  getListUser,
  getIndexDetailLang,
  getIndexRootCategory,
  saveIndexBasicInfoLang,
  onlineOrOffIndexLang
} from '@/api/dataIndex/index';
import {getDictList, getDimList, queryServiceOrigin, updateData, uploadFile, queryUpdAdsDimBaseInfo} from "@/api/marketManage/marketManage";
import { getIndexTree, getIndexTreeLang } from '@/api/classes/index';
import {ComponentInternalInstance, ref} from "vue";
import router from '@/router';
import {ElForm, ElMessage} from 'element-plus';
import type { UploadFile, UploadFiles } from 'element-plus';
import onlineReport from '@/components/dataReport/chooseReportModal/onlineReport.vue'
import dataIndex from '@/components/dataIndex/chooseIndexModal/dataIndex.vue'
import dataIndexList from '@/components/dataIndex/chooseIndexListModal/dataIndexList.vue'
import Tinymce from '../../../components/Tinymce/index.vue';
import indexCardSettingStore from "@/store/modules/indexCardSetting";
import useLanguage from "@/configs/language";
const { getLangLabel } = useLanguage();
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
const store = indexCardSettingStore();
import _, { get } from "lodash";
import {getAllListOverallLanguageLang} from "@/api/login";
import { LocationQueryValue } from 'vue-router';
import { Footer } from 'ant-design-vue/lib/layout/layout';

const props = defineProps({
  layoutBaseInfo: {
    type: Object,
    default: () => {
    },
  },
  indexId: {
    type: String,
    default: ''
  }
})
const lang = localStorage.getItem('userLang')||'zh-cn';
const emits = defineEmits(['saved','getAllLang'])
const route = useRoute();
const addFormRef = ref(ElForm);
const BIList = ref<any>([]);
const loading = ref(false);
const visible = ref(false);
const showUrlDialog = ref(false);
const updateBtnVisible = ref(false);
const queryOriginParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
  originName: '',
});

const tipErrorMessage=ref('');
const cancleLangVisible=ref(false)
const currentLangItem=ref({});
const serviceDimsList = ref<any>([]); // any - 服务维度列表

//关联报表标签
const reportTags = computed(() => {
  return formData.value.reportTags;
})
//关联指标卡标签
const cardIndexTags = computed(() => {
  return formData.value.cardIndexTags;
})
//关联指标标签
const indexTags = computed(() => {
  return formData.value.indexTags;
})

const chooseReportVisible=ref(false);
const chooseIndexVisible=ref(false);
const chooseIndexListVisible=ref(false);
const chooseFilterListVisible=ref(false);
const filterList = ref<any>([]);
const chooseFilterList = ref<any>([]);

const filterTags = computed(() => {
  return formData.value.filterTags;
})

const initDimList = async () => {
  const res = await getDimList();
  console.log(res, 'getDimListres');
  if (res.code == 200) serviceDimsList.value = res.data;
};

//删除关联的报表
const reportTagsClose = (tag:any) => {
  formData.value.reportTags.splice(formData.value.reportTags.indexOf(tag), 1)
}
//删除关联的指标卡
const cardIndexTagsClose = (tag:any) => {
  formData.value.cardIndexTags.splice(formData.value.cardIndexTags.indexOf(tag), 1)
  //store.delCardIndexTags(tag)
}
//删除关联的指标
const indexTagsClose = (tag:any) => {
  formData.value.indexTags.splice(formData.value.indexTags.indexOf(tag), 1)
}
//添加关联报告
const relatedReports=()=>{
  chooseReportVisible.value=true;
}
//添加关联指标卡
const relatedCardIndex=()=>{
  chooseIndexVisible.value=true;
}
//添加指标
const relatedIndex=()=>{
  chooseIndexListVisible.value=true;
}
const querFilterList =()=>{
  queryUpdAdsDimBaseInfo().then((res: any) => {
    if(res.code == 200) {
      filterList.value = res.data;
      console.log(filterList.value, 'filterList.value');
      
    }
  })
}
//添加关联筛选
const relatedFilter=()=>{
  chooseFilterList.value=formData.value.filterTags;
  chooseFilterListVisible.value=true;
}
//确认选择筛选
const choosedFilterList=()=>{
  formData.value.filterTags=chooseFilterList.value;
  console.log(formData.value.filterTags, 'formData.value.filterTags');
  chooseFilterListVisible.value=false;
}
//删除关联筛选
const filterTagsClose = (tag:any) => {
  formData.value.filterTags.splice(formData.value.filterTags.indexOf(tag), 1)
}
// 卡入报表组件
const chooseReportItem=(reportInfo:any)=>{
  formData.value.reportTags?.push({'serviceId':reportInfo.serviceId,'serviceTitle':reportInfo.serviceTitle})
}
//插入指标卡
const chooseCardItem=(cardInfo:any)=>{
  formData.value.cardIndexTags?.push({'indexId':cardInfo.id,'indexName':cardInfo.indexName})
}
const choosedIndexList=(list:any[])=>{
  formData.value.indexTags=list;
}
//关闭关联指标弹窗
const closeIndexModal=(flag:boolean)=>{
  chooseIndexListVisible.value=flag;
}
const closeCancleLang=()=>{
  cancleLangVisible.value=false;
}
const confirmCancleLang=()=>{
  const {key,langText}=currentLangItem.value;
  const defaultLangList=langList.value.filter((item: { langTitle: string; }) => item.langTitle == langCheckList.value[0]);
  formData.value.defaultLangType=defaultLangList[0].langType;
  formData.value.indexLangList.splice(key,1);
  closeCancleLang()
}

const confirmListing = async() => {
  await proxy?.$modal.confirm(`上架后，将在数据市场展示并支持订阅，确定上架该指标卡？`);
  confirmSaveBasic('1');
}

const cancleDelLang=()=>{
  const {langText}=currentLangItem.value;
  langCheckList.value.push(langText);
      langList.value = [];
      langCheckList.value.forEach(item => {
        let obj = allLangList.value.find((el:any) => el.langTitle == item);
        langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
      })
  closeCancleLang()
}


const chooseLangDisable = ref(false);
const editLangVal = ref('');
const indexLangList = ref<any>([]);

const addressUrlList = ref<any>([]);
const queryOriginTotal = ref(0);
const labelList = ref<any>([]);
const formData = ref<any>({
  indexName: "",
  indexDesc: "",
  indexConfigType: "1",
  pcFormUrl: '',
  pcFormTitle: '',
  pcFormOriginId: '',
  appFormUrl: '',
  appFormTitle: '',
  appFormOriginId: '',
  indexOwner: "",
  indexOwnerDeptId: "",
  indexOwnerTx: "",
  indexButler: "",
  indexButlerTx: "",
  indexButlerName: "",
  busiLabelIds: [],
  busiLabel: "",
  busiLabelName: "",
  busiLabelIds1: [],
  busiLabel1: "",
  busiLabelName1: "",
  busiLabelIds2: [],
  busiLabel2: "",
  busiLabelName2: "",
  needApply: "",
  indexPcImg: "",
  indexAppImg: "",
  defaultLangType:'',
  indexLangList:[],
  reportTags:[],
  cardIndexTags:[],
  indexTags:[],
  filterTags:[],
  refForm: "",
  refCard: "",
  refIndicator: "",
  refFilter: "",
  sourceType: '0',
  width: 4,
  height: 4,
  roleModuleCode:'',
  dimCodeList:[]
});
let rawFormData: any = null;
const formRules = {
  indexName: [{ required: true, message: getLangLabel('DATA-COMMON-0043'), trigger: 'blur' }],
  pcFormUrl: [{ required: true, message: getLangLabel('DATA-COMMON-0044'), trigger: 'blur' }],
  // appFormUrl: [{ required: false, message: '请选择手机端地址', trigger: 'blur' }],
  //indexDesc: [{ required: true, message: '指标卡介绍' }],
  indexOwnerName: [{ required: true, message: getLangLabel('DATA-COMMON-0045') }],
  //indexOwnerTx: [{ required: true, message: '请输入owner天讯号' }],
  needApply: [{ required: true, message: getLangLabel('DATA-COMMON-0046') }],
  marketShow: [{ required: true, message: getLangLabel('DATA-COMMON-0047') }],
  // secretLevel: [{ required: true, message: '请选择密级' }],
  indexInterval:[{required: true, message: getLangLabel('DATA-WGY-WORKBENCH-080')}],
  indexSource:[{required: true, message: getLangLabel('DATA-WGY-WORKBENCH-079')}]
};
const fileListPc = ref<any>([])
const fileListApp = ref<any>([])
const dialogImageUrl = ref('')
const hideUploadBtnPc = ref(false)
const hideUploadBtnApp = ref(false)
const dialogVisible = ref(false)
const treeBusiData = ref<any>([]);
const treeBusiData1 = ref<any>([]);
const treeBusiData2 = ref<any>([]);
const TinymceRef1 = ref();
const TinymceRef2 = ref();
const secretList = ref<any>([]);
//语言列表
const allLangList=ref<any>([]);
const langList=ref<any>([]);
const langVal=ref('');
const langCheckList=ref([lang === 'zh-cn'?'中文': 'Chinese']);
const urlType=ref('')
const chooseIndex=ref();
const tableLoading = ref(false);
const handUpdateData = async () => {
  //await proxy?.$modal.confirm(`${getLangLabel('DATA-COMMON-0089')}`);
  ElMessageBox.confirm(
    `${getLangLabel('DATA-COMMON-0089')}`,
    getLangLabel("RP0001-131"),
    {
      confirmButtonText: getLangLabel("RP0001-92"), // 修改确定按钮的文字
      cancelButtonText:getLangLabel("RP0001-36"), // 修改取消按钮的文字
      closeOnClickModal: false,
    }
  )
    .then(async () => {
      tableLoading.value = true;
      await updateData({type: formData.value.sourceType}).then(() => {
        tableLoading.value = false;
        proxy?.$modal?.msgSuccess(getLangLabel('DATA-COMMON-0049'));
        fetchAddressList();
      })
        .catch((error) => {
          tableLoading.value = false;
          console.error('update error:', error);
        });
    })
    .catch(() => {
      // catch error
    })



};
let currentChoose = '';
const chooseSourchType=(val:string)=>{
    formData.value.indexLangList.forEach((item:any,k:number)=>{
      item.pcFormUrl='';
      item.pcFormOriginId='';
      item.pcFormParam = '';
      item.appFormParam='';
      item.appFormUrl='';
      item.appFormOriginId='';

    })
}
const choosePcFormUrl = (currentItem:any,key:number) => {
  currentChoose = 'pcFormTitle';
  openUrlDialog(currentChoose,key);
  chooseIndex.value=key;
  updateBtnVisible.value = true;
  //openUrlDialog();
}
const chooseAppFormUrl = (currentItem:any,key:number) => {
  currentChoose = 'appFormUrl';
  openUrlDialog(currentChoose,key);
  chooseIndex.value=key;
  updateBtnVisible.value = true;
  //openUrlDialog();
}
const closeUrlDialog=()=>{
  queryOriginParams.value.originName='';
  showUrlDialog.value = false
}
const fetchAddressList = async (item?:any,key?:number) => {
  try {
    tableLoading.value = true
    let params = {
      ...queryOriginParams.value,
      type: formData.value.sourceType
    };
    const res = await queryServiceOrigin(params)
    console.log('获取到的pc地址和信息---',res,'item---',item)
    addressUrlList.value = res.rows
    queryOriginTotal.value = res.total;
  } finally {
    tableLoading.value = false
  }
}
const inputRef = ref(null);
const clearFormUrl = (key, currentChoose= 'pcFormTitle') => {
    if (currentChoose == 'pcFormTitle') {
    formData.value.indexLangList[key].pcFormUrl = '';
  } else if (currentChoose == 'appFormUrl') {
    formData.value.indexLangList[key].appFormUrl = '';
  }
}
const selectAddress = (reportInfo:any,type:string) => {

  if (currentChoose == 'pcFormTitle') {
    formData.value.indexLangList[chooseIndex.value].pcFormUrl = reportInfo.originUrl;
    // formData.value.indexLangList[chooseIndex.value].pcFormParam = formData.value.sourceType == 1? '?': '&';
    formData.value.indexLangList[chooseIndex.value].pcFormTitle = reportInfo.originName;
    formData.value.indexLangList[chooseIndex.value].pcFormOriginId = reportInfo.originId;
  } else if (currentChoose == 'appFormUrl') {
    formData.value.indexLangList[chooseIndex.value].appFormUrl = reportInfo.originUrl;
    // formData.value.indexLangList[chooseIndex.value].appFormParam = formData.value.sourceType == 1? '?': '&';
    formData.value.indexLangList[chooseIndex.value].appFormTitle = reportInfo.originName;
    formData.value.indexLangList[chooseIndex.value].appFormOriginId = reportInfo.originId;
  }
  showUrlDialog.value = false;

}
const openUrlDialog= (item?:any,key?:number) => {
  queryOriginParams.value.pageNum=1;
  fetchAddressList(item,key);
  showUrlDialog.value = true;
}
const searchOwner = async(queryString: string, cb: (args: []) => void) => {
  if (queryString) {
    getListUser({ name: queryString }).then((res: any) => {
			console.log("从后台查询数据", res);
			if (res && res.code === 200 && res.data) {
				const results = queryString
					? res.data.filter((tmp: any) => {
							return tmp.nickName.toLowerCase().indexOf(queryString.toLowerCase()) != -1;
					  })
					: res.data;
				cb(results);
			}
		});
  }
}

const handleOwnerSelect = (item: any) => {
  console.log("用户选择的：", item);
  formData.value.indexOwner = item.userId;
  formData.value.indexOwnerDeptId = item.deptId;
  formData.value.nickName = item.nickName;
}
const handleButlerSelect = (item: any) => {
  console.log("用户选择的：", item);
  formData.value.indexButler = item.userId;
  formData.value.chargeName = item.nickName;
}
const indexOwnerBlur = () => {
  formData.value.indexOwnerName = formData.value.nickName;
}
const indexButlerBlur = () => {
  formData.value.indexButlerName = formData.value.chargeName;
}
const initTreeBusiData = async () => {
  //const res = await getIndexTree({parentId:0});
  const res = await getIndexTreeLang({parentId:0});
  console.log(res, 'res');
  if (res.code == 200){
    let newData = JSON.parse(JSON.stringify(res.data));
    newData.forEach(item => {
      item.disabled = true
    })
    treeBusiData.value = newData;
  }
};
const initTreeBusiData1 = async () => {
  const res = await getIndexTree({parentId:1});
  console.log(res, 'res');
  if (res.code == 200){
    let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    treeBusiData1.value = newData;
  }
};
const initTreeBusiData2 = async () => {
  const res = await getIndexTree({parentId:2});
  console.log(res, 'res');
  if (res.code == 200){
    let newData = JSON.parse(JSON.stringify(res.data))[0].children;
    treeBusiData2.value = newData;
  }
};
const handleSelectBusi = () => {
  if(formData.value.busiLabelIds.length > 5) {
    proxy?.$modal.msgError('最多选择5个标签！');
    formData.value.busiLabelIds = formData.value.busiLabelIds.slice(0,5);
  }
}
const imgPcHandleChange = (file: any, fileList: any,item:any) => {
  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info(getLangLabel('DATA-COMMON-0050'));
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info(getLangLabel('DATA-COMMON-0051'))
    fileList.pop();
    return false
  }

  item.fileListPc = [...fileList];
  let form = new FormData();
  form.append('file', file.raw);
  //上传图片
  uploadFile(form).then(res => {
    console.log(res, 'res');
    if (res.code == 200) {
      item.indexPcImg = res.data.fileUrl;
      item.indexPcSmallImg = res.data.smallFileUrl
      proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0089'));
    }
  })
  item.hideUploadBtnPc =item.fileListPc.length>0;
}

const handleRemovePc = (file: any, fileList: any,item:any) => {
  item.fileListPc = [...fileList];
  item.indexPcImg = '';
  item.hideUploadBtnPc = fileList.length >= 1;
}

const handleRemoveApp = (file: any, fileList: any,item:any) => {
  item.fileListApp = [...fileList];
  console.log('...fileList---',fileList,item)
  item.indexAppImg = '';
  item.hideUploadBtnApp = fileList.length >= 1;

}

const imgAppHandleChange = (file: any, fileList: any,item:any) => {

  console.log('当前选择内容的item---',item)

  if (!/\.(jpg|JPG|png|PNG|JPEG|jpeg)$/.test(file.name)) {
    ElMessage.info(getLangLabel('DATA-COMMON-0050'));
    fileList.pop();
    return false
  } else if (file.size / 1024 / 1024 > 2) {
    ElMessage.info(getLangLabel('DATA-COMMON-0051'))
    fileList.pop();
    return false
  }
  item.fileListApp=[...fileList]
  //fileListApp.value = [...fileList]
  let form = new FormData();
  form.append('file', file.raw);
  //上传图片
  uploadFile(form).then(res => {
    console.log(res, 'res');
    if (res.code == 200) {
      item.indexAppImg = res.data.fileUrl;
      proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-0089'));
    }
  })
  item.hideUploadBtnApp = item.fileListApp.length>0;
}
const handlePictureCardPreview = (file: UploadFile) => {
  dialogImageUrl.value = file.url || ''
  dialogVisible.value = true
}

const getIndexConfigDetail = async(id: number) => {
  const {langConfigId,langType}=route.query;
  let res = await getIndexDetailLang({langConfigId,langType});
  if(res && res.code === 200 && res.data) {
    formData.value = res.data;

    formData.value.busiLabelIds = res.data.busiLabelIds ? res.data.busiLabelIds.split(','):[];
    fileListApp.value.length = 0;
    fileListPc.value.length = 0;
    console.log('获取指标卡详情---',res.data)
    res.data.indexAppImg && fileListApp.value.push({
      url: res.data.indexAppImg,
    });
    res.data.indexPcImg && fileListPc.value.push({
      url: res.data.indexPcImg,
    });
    hideUploadBtnApp.value = fileListApp.value.length >= 1;
    hideUploadBtnPc.value = fileListPc.value.length >= 1;
    formData.value.indexDesc = res.data.indexDesc;
    nextTick(() => {
      if(TinymceRef1.value) {
        TinymceRef1.value.handleSetContent(res.data.indexDesc);
      }
      if(TinymceRef2.value) {
        TinymceRef2.value.handleSetContent(res.data.indexDesc);
      }
    });
  }
}
const close = () => {
  fileListApp.value = [];
  fileListPc.value = [];
  //TinymceRef.value.handleSetContent('');


  if(formData.value.indexConfigType === '1') {
   router.push({ path: '/marketManage/index/indexOnlineManage', query: { name: 'index' } });
  }
  else{

    if(!!!formData.value.langConfigId){
      router.push({ path: '/marketManage/index/indexOnlineManage', query: { name: 'index' } });
    }
    else{
      visible.value = false;
    }
  }
};
const cancvsLangText=ref('');
const show = async (_formData: any) => {
  console.log(_formData, 'sss---formData--1111',route,_formData);

  rawFormData = _.cloneDeep(_formData);
  if (_formData) {
    if(route.params.type==='add'){
      getDetailList(_formData.langConfigId)
    }
    formData.value = _formData;
    formData.value.busiLabelIds = _formData.busiLabelIds ? _formData.busiLabelIds.split(','):[];
    formData.value.busiLabelIds1 = _formData.busiLabelIds1 ? _formData.busiLabelIds1.split(','):[];
    formData.value.busiLabelIds2 = _formData.busiLabelIds2 ? _formData.busiLabelIds2.split(','):[];
    formData.value.reportTags = _formData.refServiceList ? _formData.refServiceList.map((item:any) => {return {'serviceId':item.id,'serviceTitle':item.title}}):[];
    formData.value.cardIndexTags = _formData.refCardList ? _formData.refCardList.map((item:any) => {return {'indexId':item.id,'indexName':item.indexName}}):[];
    formData.value.indexTags = _formData.refIndicatorList ? _formData.refIndicatorList:[];
    formData.value.filterTags = _formData.refFilter ? filterList.value.filter((item:any) => _formData.refFilter.includes(item.dimCode)):[];
    formData.value.sourceType = _formData.sourceType || '0';
    if(formData.value.indexLangList?.length>0){
      let langCheckArray=[] as any;
      formData.value.indexLangList.forEach((item:any,key:number)=>{
        item.fileListPc= item.indexPcImg ? [{url:item.indexPcImg}] : [];
        item.fileListApp= item.indexAppImg ? [{url:item.indexAppImg}] : [];
        item.hideUploadBtnPc=!!item.indexPcImg;
        item.hideUploadBtnApp=!!item.indexAppImg;
        langCheckArray.push(item.langText);
        if(item.indexSize) {
          item.width = item.indexSize.split('*')[0]
          item.height = item.indexSize.split('*')[1]
        }
      })

      nextTick(()=>{
        langCheckList.value=langCheckArray;
        langVal.value=langCheckList.value[0];
        langList.value = [];
        langCheckList.value.forEach(item => {
          let obj = allLangList.value.find((el:any) => el.langTitle == item);
          langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
        })

        if(route.params.type==='add'){
          if(!!formData.value.langConfigId){
            cancvsLangText.value=(langList.value.filter((item: { langType: any; })=>item.langType===formData.value.langType))[0].langTitle;
          }
        }
        else{
          cancvsLangText.value=(langList.value.filter((item: { langType: LocationQueryValue | LocationQueryValue[]; })=>item.langType===route.query.langType))[0].langTitle;
        }
      })
    }

  }
  visible.value = true;
};
//关闭选择语言
const langModalCancel=()=>{
  chooseLangDisable.value=false;
  tipErrorMessage.value=''
}

watch(visible, (newVal) => {
  if (newVal) {
    nextTick(() => {
      if(TinymceRef1.value) {
        formData.value.indexDesc && TinymceRef1.value?.handleSetContent(formData.value.indexDesc);
      }
      if(TinymceRef2.value) {
        formData.value.indexDesc && TinymceRef2.value?.handleSetContent(formData.value.indexDesc);
      }
    });
  }
})

const treeFindPath = (tree: any, func: (arg0: any) => any, key= "", path:any):any => {
  if (!tree) return []
  for (let data of tree) {
    key=== "" ? path.push(data) : path.push(data[key]);
    if (func(data)) return path
    if (data.children && data.children.length) {
      let findChildren:any = treeFindPath(data.children, func, key, path)
      if (findChildren.length) return findChildren
    }
    path.pop()
  }
  return []
}

//确定封面是否上传
const isUpLoadImg=(list:any)=>{
  let flag=false;
  list.indexLangList.forEach((item:any)=>{
    console.log('!item.indexPcImg--',!item.indexPcImg)
    if(!item.indexPcImg){
      flag=true
    }
  })
  return flag
}

const formDataConfim=async (status?:any)=>{
  const {langConfigId,langType}=route.query;
  loading.value = true;
  let busi_nodes0 = formData.value.busiLabelIds;
  let busiList0:any = [];
  let busiIdList0:any = [];
  busi_nodes0 && busi_nodes0.forEach((item:any) => {
    let idPath = treeFindPath(treeBusiData.value, data => data.id === item, "id",['0']);
    let labelPath = treeFindPath(treeBusiData.value, data => data.id === item, "name",['业务域']);
    busiIdList0.push(idPath?.toString()?.replace(/,/g,'/'));
    busiList0.push(labelPath?.toString()?.replace(/,/g,'/'));
  })
  formData.value.busiLabel = busiIdList0?.toString();
  formData.value.busiLabelName = busiList0?.toString();
  let busi_nodes1 = formData.value.busiLabelIds1;
  let busiList1:any = [];
  let busiIdList1:any = [];
  busi_nodes1 && busi_nodes1.forEach((item:any) => {
    let idPath = treeFindPath(treeBusiData1.value, data => data.id === item, "id",['1']);
    let labelPath = treeFindPath(treeBusiData1.value, data => data.id === item, "name",['业务域']);
    busiIdList1.push(idPath?.toString()?.replace(/,/g,'/'));
    busiList1.push(labelPath?.toString()?.replace(/,/g,'/'));
  })
  formData.value.busiLabel1 = busiIdList1?.toString();
  formData.value.busiLabelName1 = busiList1?.toString();
  let busi_nodes2 = formData.value.busiLabelIds2;
  let busiList2:any = [];
  let busiIdList2:any = [];
  busi_nodes2 && busi_nodes2.forEach((item:any) => {
    let idPath = treeFindPath(treeBusiData2.value, data => data.id === item, "id",['2']);
    let labelPath = treeFindPath(treeBusiData2.value, data => data.id === item, "name",['业务域']);
    busiIdList2.push(idPath?.toString()?.replace(/,/g,'/'));
    busiList2.push(labelPath?.toString()?.replace(/,/g,'/'));
  })
  formData.value.busiLabel2 = busiIdList2?.toString();
  formData.value.busiLabelName2 = busiList2?.toString();
  formData.value.langConfigId=langConfigId;
  formData.value.editLangType=formData.value.defaultLangType;
  formData.value.refForm = formData.value.reportTags.map((item:any)=>item.serviceId).join(',');
  formData.value.refCard = formData.value.cardIndexTags.map((item:any)=>item.indexId).join(',');
  formData.value.refIndicator = formData.value.indexTags.map((item:any)=>item.indNo).join(',');
  formData.value.refFilter = formData.value.filterTags.map((item:any)=>item.dimCode).join(',');
  formData.value.indexSize = formData.value.width + '*' + formData.value.height
  if(route.params.type==='add'){
    formData.value.editLangType=formData.value.langType;
    formData.value.langConfigId=!!rawFormData?rawFormData.langConfigId:"";
  } else {
    if(rawFormData.indexConfigType==='1'){
      formData.value.editLangType=formData.value.langType;
    }
    else{
      formData.value.editLangType=langType;
    }
  }
  formData.value.indexLangList = formData.value.indexLangList.map(item => ({...item, indexSize: item.width ? item.width + '*' + item.height: ''}))
  await saveIndexBasicInfoLang(formData.value).then(async res => {
    if (res.code == 200) {
      proxy?.$modal.msgSuccess(getLangLabel('WB-INDEX-RP-0043'));
      loading.value = false;
      console.log('保存有返回来id吗---',res.data)
      formData.value.id = res.data.id;
      formData.value.langConfigId=res.data.langConfigId;

      console.log('保存的formData.value---',formData.value)

      store.setIndexId(res.data.id);
      store.setIndexName(formData.value.indexName);

      //close();
      fileListApp.value = [];
      fileListPc.value = [];
      visible.value = false;
      rawFormData = formData.value;
      emits('saved', {...formData.value, busiLabelIds: formData.value.busiLabelIds.join(','), busiLabelIds1: formData.value.busiLabelIds1.join(','), busiLabelIds2: formData.value.busiLabelIds2.join(',')});
      console.log('rawFormData---',rawFormData)
      if (status && rawFormData.indexConfigType === '1') {
        let params = {
          id: formData.value.id,
          opType: '0',
          langConfigId: formData.value.langConfigId
        };
        const res_on = await onlineOrOffIndexLang(params);
        if (res_on.code == 200) {
          proxy?.$modal.msgSuccess('上架成功');
          visible.value = false;
        }
      }
    }
  }).finally(() => {
    loading.value = false;
  });
}

const confirmSaveBasic=(status?:any)=>{

  addFormRef.value.validate(async (valid: boolean,validList:any) => {


    if(!valid){
      proxy?.$modal.msgError(getLangLabel('DATA-COMMON-0088'));
      return;
    }
    if(isUpLoadImg(formData.value)){
      proxy?.$modal.msgError(getLangLabel('DATA-COMMON-0052'));
      return;
    }
    console.log('valid---',valid,'validList---',validList)

    if (valid) {

      if(route.params.type==='add'){

        if(langCheckList.value.length===1){
          formData.value.langType=formData.value.defaultLangType;
          formDataConfim(status);
        }
        if(langCheckList.value.length===2){
          if(formData.value.indexConfigType==='1'){
            formDataConfim(status);
            if(!status) {
              router.go(-1);
            }
          }
          else{
            console.log('formData.langType---',formData.value.langType)
            if(!!formData.value.langConfigId){
              formDataConfim(status);
            }
            else{
              openChooseLang(formData.value.langConfigId);
            }
          }
        }
      }
      else{
        formDataConfim(status);
      }
    }
  });
}

const saveBasic = () => {
  console.log('保存的formData.value---',formData.value,'route.query---',route.query,route.params.type);
  // if(langCheckList.value.length==0) {
  //   proxy?.$modal.msgError(getLangLabel('DATA-COMMON-0054'));
  //   return;
  // }
  confirmSaveBasic('')
}

const initLabelList = async () => {
  const res = await getIndexRootCategory({});
  if (res.code == 200) {
    labelList.value = res.data;
  }
};
const initBIList = async () => {
  const dict_type = 'developBI';
  const res = await getDictList({ dictType: dict_type });
  if (res.code == 200)
    for(let item of res.rows){
      item.dictLabel = parseStr(item.dictLabel)
    }
    BIList.value = res.rows;
};
const parseStr =  (str:string) => { try { return JSON.parse(str)[lang] } catch { return str } };
const initMijiList = async () => {
  const dict_type = 'secret_level';
  const res = await getDictList({ dictType: dict_type });
  //console.log(res, 'res');
  if (res.code == 200) {
    secretList.value = res.rows.map((item:any) => {
      if(item.dictLabel.startsWith('{')) {
        let labelObj = JSON.parse(item.dictLabel);
        let label = labelObj[lang];
        item.dictLabel = label;
      }
      return item;
    });
  }
};

//获取所有语言
const getAllLanges=async()=>{
  const res = await getAllListOverallLanguageLang();
  if(res.code==200){
    allLangList.value=res.data;
    emits('getAllLang',{allData:allLangList.value,type:formData.value.indexConfigType});
  }
}

const chooseLangVal= (val:any,title:string,j:number)=>{

  if(route.query.id){

    if(formData.value.indexLangList.length>0){
      formData.value.indexLangList.forEach((item:any,key:number)=>{
        if(!val){
          console.log('val---',val)
          if(item.langText===title) {
            cancleLangVisible.value = true;
            currentLangItem.value={key:key,langText:item.langText,langType:item.langType}
            // 有取消选中的项，弹出确认框
            //   ElMessageBox.confirm(`确定要删除${title}配置项内容吗？`, '提示', {
            //     confirmButtonText: '确定',
            //     cancelButtonText: '取消',
            //     type: 'warning'
            //   }).then(() => {
            //     // 用户点击确定，更新临时值
            //     formData.value.indexLangList.splice(key,1);
            //     console.log('确定进来的内容--',item.langText,langCheckList.value)
                //formData.value.defaultLangType = formData.value.indexLangList[formData.value.indexLangList.length-1].langType;
            //   }).catch(() => {
            //     // 用户点击取消，恢复之前的选中状态
            //     langCheckList.value.push(item.langText);
            //     console.log('取消进来的内容--',item.langText,langCheckList.value)
            //     langList.value = [];
            //     langCheckList.value.forEach(item => {
            //       let obj = allLangList.value.find((el:any) => el.langTitle == item);
            //       langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
            //     })
            //   })
            // }
          }

        }
        else{
          const defaultLangList=langList.value.filter((item: { langTitle: string; }) => item.langTitle == langCheckList.value[key]);
          formData.value.defaultLangType=defaultLangList[0].langType;
          edidFormData(title)
        }
      })
    }
    else{
      console.log('进到这个里面了吧',title,val)
      const defaultLangList=langList.value.filter((item: { langTitle: string; }) => item.langTitle == title);
      if(val){
        formData.value.defaultLangType=defaultLangList[0].langType;
        edidFormData(title)
      }
      else{
        //console.log('换了吗')
      }

    }
    //addFromData(newVal)
    return
  }
  else{
    if(val){
      addFromData(langCheckList.value)
    }
    else{
      formData.value.indexLangList.forEach((item:any,key:number)=>{
        if(item.langText===title){
          formData.value.indexLangList.splice(key,1);
        }
      })
    }
  }

}
//打开语言选择弹窗
const openChooseLang=(langConFig:any)=>{
  chooseLangDisable.value=true;
  formData.value.langType= formData.value.indexLangList[0].langType;
  tipErrorMessage.value='';
}

const langConfirm=()=>{

  console.log('确定保存的内容--',formData.value)
  if(!!formData.value.langType){
    formDataConfim();
    chooseLangDisable.value = false;
  }
  else{
    tipErrorMessage.value= getLangLabel('DATA-COMMON-0055');
  }


}


//添加语言内容
const addFromData=async (newVal:any)=>{
  //formData.value.indexLangList=[];
  formData.value.indexLangList.forEach((item:any,key:any)=>{
    if(!newVal.includes(item.langText)) {
      formData.value.indexLangList.slice(key,1);
    }
  });
  newVal.forEach((item:any,k:number)=>{
    //添加的from内容 根据选中语言选择
    const fromDefaultData= {
      indexName: "",
      indexDesc: "",
      pcFormUrl:"",
      pcFormTitle:"",
      appFormUrl:"",
      appFormTitle:"",
      fileListPc:[],
      fileListApp:[],
      langText:item,
      langType:langList.value.length > 0 ? langList.value.filter((lang:any) => lang.langTitle === item)[0]?.langType : '0',
      hideUploadBtnPc:false,
      hideUploadBtnApp:false,
      indexInterval:'',//指标卡区间
      indexDim:'',//指标卡维度
      indexSource:'',//指标卡数据来源
      width: 4,
      height: 4
    }

    if(formData.value.indexLangList.findIndex((el:any)=>el.langText==item)==-1) {
      formData.value.indexLangList.push(fromDefaultData);
    }
  })
}

//编辑的语言内容
const edidFormData=async (val:string)=>{
  console.log('编辑添加的val和k====',val)

  const fromDefaultData= {
    indexName: "",
    indexDesc: "",
    pcFormUrl:"",
    pcFormTitle:"",
    appFormUrl:"",
    appFormTitle:"",
    fileListPc:[],
    fileListApp:[],
    langText:"",
    langType:'',
    hideUploadBtnPc:false,
    hideUploadBtnApp:false,
    indexInterval:'',//指标卡区间
    indexDim:'',//指标卡维度
    indexSource:'',//指标卡数据来源
    width: 4,
    height: 4
  }
  fromDefaultData.langText = val;
  fromDefaultData.langType = allLangList.value.find((el:any)=>el.langTitle==val)?.langType;
  formData.value.indexLangList.push(fromDefaultData);
}

//监听选择几种语言
watch(()=>langCheckList.value,(newVal,oldVal)=>{
  langList.value = [];
  console.log('改变了吗--',newVal)
  langCheckList.value=newVal;
  langVal.value=newVal[0];
  langCheckList.value.forEach(item => {
    let obj = allLangList.value.find((el:any) => el.langTitle == item);
    langList.value.push({langType: obj?.langType, langTitle: obj?.langTitle});
  })
  if(langList.value.length == 0){
    formData.value.defaultLangType = '';
  }
  if(!!route.query.id){
    langVal.value = langCheckList.value[0];
  } else {
    formData.value.defaultLangType = allLangList.value.find((el:any) => el.langTitle == langVal.value)?.langType;
  }

}, { immediate: true, deep: true })


//新增保存之后再打开基本信息页面获取详情内容
const getDetailList=async (langConfigId:any)=>{
  const res=await getIndexDetailLang({langConfigId:langConfigId});

  if(res.code==200){
    formData.value.indexLangList = res.data.indexLangList;
    formData.value.sourceType = res.data.sourceType || '0';

    if(formData.value.indexLangList.length>0){
      formData.value.indexLangList.forEach((item:any,key:number)=>{
        item.fileListPc = item.indexPcImg ? [{url:item.indexPcImg}]:[];
        item.fileListApp = item.indexAppImg ? [{url:item.indexAppImg}]:[];
        item.hideUploadBtnPc = !!item.indexPcImg;
        item.hideUploadBtnApp = !!item.indexAppImg;
      })

    }
  }
}

onMounted(async() => {
  initMijiList();
  initLabelList();
  initBIList();
  querFilterList()
  //初始化业务标签
  initTreeBusiData();
  initTreeBusiData1();
  initTreeBusiData2();

  //初始化授权维度
  initDimList();


  //获取所有语言
  await getAllLanges();

  if(!route.query.id){
    formData.value.defaultLangType = '0';
    langCheckList.value = [lang === 'zh-cn'?'中文': 'Chinese'];
    langVal.value=langCheckList.value[0];
    langList.value = [];
    langCheckList.value.forEach(item => {
      let obj = allLangList.value.find((el:any) => el.langTitle == item);
      langList.value.push({langType: obj.langType, langTitle: obj.langTitle});
    })
    addFromData(langCheckList.value)
  }
});


defineExpose({
  show
});
</script>
<style lang="scss">
.ant-modal-mask {
  z-index: 2998;
}
.ant-modal-wrap {
  z-index: 2999;
}
.column-tips {
  max-width: 400px;
}
.el-dialog{
  &.publish-dialog{
    border-width: 2px;
    box-shadow: none;
    background: linear-gradient(#e8ded4 0%, #e6e6e6 20%, #fff 100%);
    .el-dialog__body{
      padding: 0px 0px 20px 35px!important;
      font-size: 14px;
      color: rgba(23, 26, 29, 0.8);
    }
    .el-dialog__footer{
      border-top: 1px solid #dde5ed;
    }
    .el-dialog__header{
      display: flex;
      align-items: center;
      &:before{
        line-height: 44px;
        padding: 10px 5px 0 0;
        content: url(@/assets/icons/svg/warning.svg)
      }
    }
  }
}
.tinymce-con{
  .tox-tinymce{
    height: 200px!important;
  }
  .el-form-item__content{
    div:nth-child(1){
      width:100%;
    }
  }
  .tox-editor-header{
    display: none;
  }
  .tox-edit-area{
    height: 100%;
  }
}
</style>
<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';
.append-button{
  position: relative;
  .clear-btn{
    position: absolute;
    left: 68px;
    top: 2px;
    border-radius: 4px !important;
    border: var(--el-color-danger) !important;
    background-color: var(--el-color-danger) !important;
  }
}
.add-index-dialog {
  position: relative;

  .el-form {
    width: 100%;
    margin-top: 20px;
    background-color: #fff;
    border-radius: 4px;
  }

  .upload-tip-text {
    font-family: 'PingFangSC-Regular', 'PingFang SC';
    font-weight: 400;
    font-size: 12px;
    color: rgba(23, 26, 29, 0.8);
  }

  .upload {
    width: 600px;
    padding: 0 20px 8px;
    border: none;
    border-radius: 5px;
    background-color: #f8f8fa;

    &-box {
      display: flex;
      align-items: flex-start;
      gap: 10px;

      :deep(.el-upload--picture-card) {
        display: block;
        width: 200px;
        height: 112px;
        padding-top: 26px;
        text-align: center;
        background-color: #fff;

        >p {
          margin: 0;
          line-height: 24px;

          .el-icon {
            font-size: 24px;
            color: var(--el-color-primary);
          }
        }
      }

      .hide {
        :deep(.el-upload-list--picture-card .el-upload--picture-card) {
          display: none !important;
        }

        :deep(.el-upload-list__item) {
          transition: none !important
        }
      }

      :deep(.el-upload-list--picture-card .el-upload-list__item) {
        width: 200px;
        height: 112px;
      }
    }

    &-tip {
      display: inline-flex;
      align-items: flex-start;
      margin-top: 10px;

      >.iconfont {
        margin-right: 6px;
        margin-top: -4px;
        font-size: 16px;
        color: var(--el-color-primary);
      }

      .tip-text {
        font-family: 'PingFangSC-Regular', 'PingFang SC';
        font-weight: 400;
        font-size: 12px;
        color: rgba(23, 26, 29, 0.8);

        >p {
          margin: 0;
          line-height: 25px;
        }
      }
    }
  }

  .el-form {
    :deep(.el-form-item__label) {
      font-size: 14px;
    }

    .form-body {
      width: 100%;
      padding: 12px;
      margin-top: 16px;
      border: none;
      border-radius: 4px;
      background-color: #f8f8fa;

      :deep(.el-descriptions__body) {
        background-color: transparent;
      }

      :deep(.el-descriptions__cell) {
        display: inline-flex;
        padding-bottom: 5px;
      }

      :deep(.el-descriptions__label) {
        display: inline-block;
        width: 110px;
        margin-right: 10px;
        text-align: right;
        color: #171A1D;
      }

      :deep(.el-descriptions__content) {
        display: inline-block;
        width: calc(100% - 120px);
        word-break: break-word;
        color: rgba(23, 26, 29, 0.8);
      }
    }
  }

  .oper-footer {
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 60px;
    line-height: 60px;
    box-shadow: 0px -4px 10px rgba(0, 0, 0, 0.07);
    background-color: #fff;
    text-align: center;
    z-index: 100001;

    .el-button {
      width: 76px;
    }

    .el-button+.el-button {
      margin-left: 16px;
    }
  }
}
.related-reports{
  display: flex;
  flex-wrap: wrap;
  :deep(.el-tag){
    margin: 0 10px 10px 0;
    font-size: 13px;
    color: #333;
    height: 32px;
    line-height: 32px;
    background: #fff;
    border-color: #d9d9d9;
    &:hover{
      border-color:var(--el-color-primary);
      cursor: pointer;
    }
    .el-tag__close{
      color: #fff;
      background:#6D767E;
      &:hover{
        background: #848c93;
      }
      svg{
        transform: scale(0.7,0.7);
      }

    }
  }
}

.query-origin {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  .el-input {
    width: 160px;
  }
}
.defalut-lang_set{
  display: flex;
  .iconfont{
    color: var(--el-color-primary);
    margin: 0 5px 0 -5px;
  }
}
.half-width {
  width: 35%;
  margin-right: -12px;
}
.mar10{
  margin-right: 10px;
}
.icon-xinxi-quan{
  font-size: 14px;
  color: var(--el-color-primary);
}
.index-langList{
  :deep(.el-tabs__nav){width: 120px;}
  :deep(.el-tabs__item){width: 50%;padding:0}
  :deep(.el-tabs__content){
      background: #fdfdfd;
      padding-top: 20px;
      border-bottom: 1px solid #f4f4f4;
  }
  :deep(.el-tabs__header){
    margin: 0;
  }
}
:deep(.el-form-item){
  &.have-url{
    .el-input__wrapper{
      box-shadow: none;
      border:1px solid #dcdfe6;
      height: 30px;
    }
    .el-form-item__error{
      display: none;
    }

  }
}
:deep(.el-tabs__item) {
  padding: 0 20px !important;
  &.is-active {
    background: rgba(255, 255, 255, 0) !important;
    border-radius: 0;
    border-bottom: 2px solid var(--el-color-primary) !important;
  }
}
.app-height {
  margin-left: 80px;
  .el-input-number {
    margin: 0 10px;
  }
}
.filter-content{
  height: calc(100% - 85px);
  overflow: auto;
  margin-right:-12px;
  padding-right: 12px;
  .checkbox-vertical{
    display: flex;
    flex-direction: column;
  }
  .bom-btn {
  position: absolute;
  bottom: 0;
  left:0;
  width: 100%;
  text-align: right;
  border-top:1px solid #ddd;
  padding: 16px;
  
  .el-button{
    width: 76px;
  }
  
  .el-primary{
    background: var(--el-color-primary);
    border-color: var(--el-color-primary);
  }
}
}

</style>
