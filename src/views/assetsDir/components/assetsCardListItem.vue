<template>
  <!-- 数据资产卡片列表项组件 -->
  <div class="panel-highlight assets-card-list-item">
    <!-- 数据调试输出（已注释） -->
    <!-- {{dataSource}} -->
    
    <!-- 卡片标题区域 -->
    <h4>
      <span class="link" @click="goToDetail(dataSource.id, dataSource.groupId)">
        <!-- 术语 -->
        <strong v-if="dataSource.groupId === GroupIdEnums.BUSINESS_TERMS" v-html="replaceTermImgSrc(dataSource.title)" />
        <!-- 其他 -->
        <strong v-else v-html="dataSource.title" />
        <!-- 数据标准 -->
        <strong v-if="dataSource.code && dataSource.groupId === GroupIdEnums.DATA_STANDARD">【<span v-html="dataSource.textAttr7" />】</strong>
        <strong v-if="dataSource.code && dataSource.groupId !== GroupIdEnums.DATA_STANDARD">【<span v-html="dataSource.code" />】</strong>
      </span>
      <!-- 已发布 -->
      <span v-if="dataSource.groupId === GroupIdEnums.LOGICAL_ENTITY && dataSource.dimAttrText6 === '是'" class="is-published" />
      <!-- 主数据 -->
      <span v-if="dataSource.groupId === GroupIdEnums.LOGICAL_ENTITY && dataSource.dimAttrText5 === '是'" class="is-master-data" />
      <!-- 标签 -->
      <span v-if="dataSource.groupId === GroupIdEnums.BUSINESS_METRICS && dataSource.dimAttrText5 === '是'" class="is-tag">标签</span>
      <!-- 术语 -->
      <template v-if="dataSource.groupId === GroupIdEnums.BUSINESS_TERMS">
        <span v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_14" class="term-bank is-external" />
        <span v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_15" class="term-bank is-bloc" />
        <span v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_16" class="term-bank is-national-standard" />
        <span v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_17" class="term-bank is-bloc-lang" />
        <!-- 集团认证 -->
        <!-- <span v-if="dataSource.dimAttr3 == 1" class="is-group-certification" /> -->
      </template>
      <!--<span class="is-api">API</span> -->
    </h4>
    <span
      :class="['assets-classes-tag', useGenerateTagProps(dataSource.groupId).className]"
      >{{ useGenerateTagProps(dataSource.groupId).label }}</span
    >

    <!-- 逻辑实体详情信息（3列布局） -->
    <template v-if="dataSource.groupId === GroupIdEnums.LOGICAL_ENTITY">
      <ul class="column-3">
        <li><strong>所属主题域：</strong><span v-html="dataSource.subjectDomainText" /></li>
        <li><strong>所属业务对象：</strong><span v-html="dataSource.dimAttrText3" /></li>
        <li>
          <strong>数据Owner：</strong>
          <el-tooltip v-if="dataSource.dataOwnerText?.length > 15">
            <template #content>
              <span class="high-text" style="max-width:200px" v-html="dataSource.dataOwnerText" />
            </template>
            <span class="long-text" v-html="dataSource.dataOwnerText" />
          </el-tooltip>
          <span v-else class="long-text" v-html="dataSource.dataOwnerText" />
        </li>
        <li><strong>数据分级：</strong><span v-html="dataSource.dimAttrText1" /></li>
        <li><strong>所属业务系统：</strong><span v-html="dataSource.businessSystemText" /></li>
        <li>
          <strong>关联物理表：</strong>
          <el-tooltip v-if="dataSource.textAttr1?.length > 15">
            <template #content>
              <span class="high-text" style="max-width:200px" v-html="dataSource.textAttr1" />
            </template>
            <span class="long-text" v-html="dataSource.textAttr1" />
          </el-tooltip>
          <span v-else class="long-text" v-html="dataSource.textAttr1" />
        </li>
      </ul>
    </template>
    <!-- 业务对象详情信息（4列布局） -->
    <template v-if="dataSource.groupId === GroupIdEnums.BUSINESS_OBJECT">
      <ul class="column-4">
        <li><strong>所属主题域：</strong><span v-html="dataSource.subjectDomainText" /></li>
        <li><strong>权威数据源：</strong><span v-html="dataSource.businessSystemText" /></li>
        <li><strong>数据分类：</strong><span v-html="dataSource.dimAttrText1" /></li>
        <!-- <li><strong>数据Owner：</strong><span v-html="dataSource.dataOwnerText" /></li> -->
        <li>
          <strong>数据Owner：</strong>
          <el-tooltip v-if="dataSource.dataOwnerText?.length > 15">
            <template #content>
              <span class="high-text" style="max-width:200px" v-html="dataSource.dataOwnerText" />
            </template>
            <span class="long-text" v-html="dataSource.dataOwnerText" />
          </el-tooltip>
          <span v-else class="long-text" v-html="dataSource.dataOwnerText" />
        </li>
        <li class="w-100"><strong>含义：</strong><span v-html="dataSource.textAttr1" /></li>
      </ul>
    </template>
    <!-- 数据标准详情信息（3列布局） -->
    <template v-if="dataSource.groupId === GroupIdEnums.DATA_STANDARD">
      <ul class="column-3">
        <li><strong>标准类别：</strong><span v-html="dataSource.dimAttrText1" /></li>
        <li><strong>所属主题域：</strong><span v-html="dataSource.subjectDomainText" /></li>
        <li><strong>所属业务对象：</strong><span v-html="dataSource.dimAttrText3" /></li>
        <li><strong>适用组织范围：</strong><span v-html="dataSource.dimAttrText5" /></li>
        <li><strong>标准级别：</strong><span v-html="dataSource.dimAttrText4" /></li>
        <li><strong>业务定义部门：</strong><span v-html="dataSource.dimAttrText2" /></li>
        <!-- <li class="w-100"><strong>业务含义：</strong><span v-html="dataSource.textAttr1" /></li> -->
      </ul>
    </template>
    <!-- 业务指标详情信息（3列布局） -->
    <template v-if="dataSource.groupId === GroupIdEnums.BUSINESS_METRICS">
      <ul class="column-3">
        <li><strong>指标类型：</strong><span v-html="dataSource.dimAttrText1" /></li>
        <li><strong>所属主题域：</strong><span v-html="dataSource.subjectDomainText" /></li>
        <li><strong>适用组织范围：</strong><span v-html="dataSource.dimAttrText3" /></li>
        <li><strong>标准级别：</strong><span v-html="dataSource.dimAttrText2" /></li>
        <li style="width:66.6666%"><strong>业务定义部门：</strong><span v-html="dataSource.dimAttrText4" /></li>
        <li class="w-100"><strong>指标含义：</strong><span v-html="dataSource.textAttr1" /></li>
      </ul>
    </template>
    <!-- 业务术语详情信息 -->
    <template v-if="dataSource.groupId === GroupIdEnums.BUSINESS_TERMS">
      <!-- 集团术语 -->
      <template v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_15">
        <ul class="column-2">
          <li><strong>英文缩写：</strong><span v-html="dataSource.textAttr2" /></li>
          <li><strong>权威定义部门：</strong><span v-html="dataSource.textAttr4" /></li>
          <li class="w-100">
            <strong>业务定义：</strong><span v-if="dataSource.textAttr3" class="long-text-img" v-html="replaceTermImgSrc(dataSource.textAttr3)" />
          </li>
          <li class="w-100"><strong>制定依据：</strong><span v-html="dataSource.textAttr5" /></li>
        </ul>
      </template>
      <!-- 中英文术语 -->
      <template v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_17">
        <ul class="column-2">
          <li><strong>分类：</strong><span v-html="dataSource.subjectDomainText" /></li>
          <li><strong>词性：</strong><span v-html="dataSource.textAttr4" /></li>
          <li><strong>中文缩略语：</strong><span v-html="dataSource.textAttr5" /></li>
          <li><strong>英文缩略语：</strong><span v-html="dataSource.textAttr2" /></li>
        </ul>
      </template>
      <!-- 外部术语 -->
      <template v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_14">
        <ul class="column-2">
          <li><strong>来源：</strong><span v-html="dataSource.textAttr4" /></li>
          <li><strong>分类：</strong><span v-html="dataSource.subjectDomainText" /></li>
          <li><strong>版本：</strong><span v-html="dataSource.textAttr5" /></li>
          <li><strong>公布年度：</strong><span v-html="dataSource.textAttr6" /></li>
          <li class="w-100">
            <strong>定义：</strong><span v-if="dataSource.textAttr7" class="long-text-img" v-html="replaceTermImgSrc(dataSource.textAttr7)" />
          </li>
        </ul>
      </template>
      <!-- 国标术语 -->
      <template v-if="dataSource.classesId === ClassesIdEnums.BUSINESS_TERMS_16">
        <ul class="column-2">
          <li><strong>分类：</strong><span v-html="dataSource.subjectDomainText" /></li>
          <li><strong>公布年度：</strong><span v-html="dataSource.textAttr4" /></li>
          <li class="w-100">
            <strong>定义：</strong><span v-if="dataSource.textAttr3" class="long-text-img" v-html="replaceTermImgSrc(dataSource.textAttr3)" />
          </li>
        </ul>
      </template>
    </template>
    <!-- 数据服务详情（占位符） -->
    <template v-if="dataSource.groupId === GroupIdEnums.DATA_SERVICE"></template>

    <!-- 卡片底部信息栏 -->
    <ol>
      <li><svg-icon icon-class="release-date" /><strong>发布时间</strong>{{ dataSource.publishTime || '--' }}</li>
      <!-- <li><svg-icon icon-class="eye-line" /><strong>浏览</strong>{{ dataSource.viewNum }}</li>
      <li><svg-icon icon-class="collect" /><strong>收藏</strong>{{ dataSource.collectNum }}</li> -->
      <li class="tools" v-if="dataSource.ifCollect === '0'" @click.stop="updateFavorites(dataSource.id, dataSource.ifCollect)">
        <svg-icon icon-class="add-favorites" />添加收藏
      </li>
      <li v-else-if="dataSource.ifCollect === '1'" class="is-collect tools" @click.stop="updateFavorites(dataSource.id, dataSource.ifCollect)">
        <svg-icon icon-class="cancel-favorites" />已收藏
      </li>
    </ol>
  </div>
</template>
<script setup>
// 导入事件总线
import bus from "@/utils/eventBus"
// 导入工具函数：在浏览器中打开窗口和替换术语图片路径
import { openWindowInBrowser, replaceTermImgSrc } from '@/utils'
// 导入资产分类枚举：组ID和类别ID
import { GroupIdEnums, ClassesIdEnums } from '@/enums/AssetsClassesEnum'
// 导入资产分类相关的自定义钩子
import { useGenerateTagProps, useGenerateDetailUrl } from '@/hooks/useAssetsClasses'
// 数据资产列表项组件定义
// 组件属性
const props = defineProps({
  /** 资产数据源 */
  dataSource: {
    default: ()=> {},
  },
})
// 组件事件
const emit = defineEmits(['goToDetail'])

// 收藏/取消收藏功能
const updateFavorites = (id, status) => {
  // 通过事件总线触发收藏更新事件
  bus.emit('monitorUpdateFavorites', {id, status})
}

// 跳转到详情页
const goToDetail = (id, groupId) => {
  // 通过事件总线触发详情页访问事件
  bus.emit('monitorGoToDetail')
  // 生成详情页URL
  const url = useGenerateDetailUrl(id, groupId)
  // 在浏览器中打开详情页
  openWindowInBrowser(url)
}
</script>

<style lang="scss">
// 高亮面板样式
.panel-highlight {
  padding:14px;
  margin-bottom: 16px;
}

// 长文本带图片样式
.long-text-img {
  display: flex !important;
  align-items:start;
  flex-wrap: wrap;
  flex-flow:row wrap;
}

// 长文本省略样式
.long-text {
  display: inline-block !important;
  width: 10rem;
  overflow : hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 资产卡片列表项容器样式
.assets-card-list-item {
  position: relative;
  em {
    display: inline-flex;
    align-items: center;
    font-style: normal;
    color: #1e62ff;
    img {
      transform: translateY(-3px);
    }
  }
  h4 {
    margin:0;
    display: flex;
    align-items: center;
    strong {
      font-weight: 500;
      padding-right: 10px;
    }
    .link {
      cursor: pointer;
    }
  }
  ul,ol {
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
  }
  li {
    list-style: none;
  }
  ul > li {
    margin-top: 20px;
    font-size: 14px;
    strong {
      font-weight: normal;
      color: #333;
      clear: left;
      float: left;
    }
    span {
      padding-right: 4px;
      display: table;
      color: #666;
      img {
        display: table-cell;
        vertical-align: middle;
      }
    }
    &.w-50 {
      width: 50% !important;
    }
    &.w-100 {
      width: 100% !important;
    }
  }
  ul.column-2 > li {
    width: 50%;
  }
  ul.column-4 > li {
    width: 25%;
  }
  ul.column-3 > li {
    width: 33.3333%;
  }
  ol > li {
    margin-top: 42px;
    margin-right: 28px;
    font-size: 12px;
    color: #333;
    display: inline-flex;
    align-items: center;
    strong {
      margin-right: 10px;
      font-weight: normal;
      color: #999;
    }
    .svg-icon {
      font-size: 16px;
      color: #999;
      margin-right: 2px;
    }
    &.tools {
      margin-left: auto;
      margin-right: 0;
      cursor: pointer;
      .svg-icon {
        font-size: 20px;
        margin-right: 4px;
        color: #1e62ff;
      }
      &.is-collect {
        color: #adadad;
        .svg-icon {
          color: #adadad;
        }
      }
    }
  }
}
</style>
