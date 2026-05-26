<template>
  <!-- LaTeX公式编辑器组件 -->
  <div class="latex-editor">
    <div class="container">
      <!-- 左侧输入和预览区域 -->
      <div class="left">
        <!-- LaTeX公式输入区域 -->
        <div class="input-area">
          <TextArea v-model:value="latex" placeholder="输入 LaTeX 公式" ref="textAreaRef" />
        </div>
        <!-- 公式预览区域 -->
        <div class="preview">
          <div class="placeholder" v-if="!latex">公式预览</div>
          <div class="preview-content" v-else>
            <FormulaContent
              :width="518"
              :height="138"
              :latex="latex"
            />
          </div>
        </div>
      </div>
      <!-- 右侧工具栏区域 -->
      <div class="right">
        <!-- 工具栏标签页 -->
        <div class="tabs">
          <div 
            class="tab" 
            :class="{ 'active': tab.value === toolbarState }"
            v-for="tab in tabs" 
            :key="tab.value"
            @click="toolbarState = tab.value"
          >{{tab.label}}</div>
        </div>
        <!-- 工具栏内容区域 -->
        <div class="content">
          <!-- 符号选择面板 -->
          <div class="symbol" v-if="toolbarState === 'symbol'">
            <!-- 符号分类标签 -->
            <div class="symbol-tabs">
              <div 
                class="symbol-tab" 
                :class="{ 'active': selectedSymbolKey === group.type }" 
                v-for="group in symbolList" 
                :key="group.type"
                @click="selectedSymbolKey = group.type"
              >{{group.label}}</div>
            </div>
            <!-- 符号池 -->
            <div class="symbol-pool">
              <div class="symbol-item" v-for="item in symbolPool" :key="item.latex" @click="insertSymbol(item.latex)">
                <SymbolContent :latex="item.latex" />
              </div>
            </div>
          </div>
          <!-- 预置公式面板 -->
          <div class="formula" v-else>
            <div class="formula-item" v-for="item in formulaList" :key="item.label">
              <div class="formula-title">{{item.label}}</div>
              <div class="formula-item-content" @click="latex =item.latex">
                <FormulaContent
                  :width="236"
                  :height="60"
                  :latex="item.latex"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 底部按钮区域 -->
    <div class="footer">
      <Button class="btn" @click="close()">取消</Button>
      <Button class="btn" type="primary" @click="update()">确定</Button>
    </div>
  </div>
</template>

<script lang="ts">
// 导入Vue相关函数
import { computed, defineComponent, onMounted, ref } from 'vue'
// 导入LaTeX渲染工具
import { hfmath } from './hfmath'
// 导入公式和符号配置
import { FORMULA_LIST, SYMBOL_LIST } from '@/configs/latex'

// 导入子组件
import FormulaContent from './FormulaContent.vue'
import SymbolContent from './SymbolContent.vue'

// 工具栏标签配置
const tabs = [
  { label: '常用符号', value: 'symbol' },
  { label: '预置公式', value: 'formula' },
]

// 定义组件
export default defineComponent({
  name: 'latex-editor',
  // 定义事件
  emits: ['update', 'close'],
  // 注册组件
  components: {
    FormulaContent,
    SymbolContent,
  },
  // 组件属性
  props: {
    value: {
      type: String,
      default: '',
    },
  },
  // 组件设置
  setup(props, { emit }) {
    // LaTeX公式内容
    const latex = ref('')
    // 工具栏当前状态
    const toolbarState = ref('symbol')
    // 文本输入框引用
    const textAreaRef = ref<HTMLTextAreaElement>()

    // 当前选中的符号分类
    const selectedSymbolKey = ref(SYMBOL_LIST[0].type)
    // 当前符号池（根据选中的分类动态计算）
    const symbolPool = computed(() => {
      const selectedSymbol = SYMBOL_LIST.find(item => item.type === selectedSymbolKey.value)
      return selectedSymbol?.children || []
    })

    // 组件挂载后初始化
    onMounted(() => {
      if (props.value) latex.value = props.value
    })

    // 更新公式
    const update = () => {
      if (!latex.value) return

      // 创建hfmath实例
      const eq = new hfmath(latex.value)
      // 获取路径数据
      const pathd = eq.pathd({})
      // 获取包围盒
      const box = eq.box({})
      
      // 触发更新事件
      emit('update', {
        latex: latex.value,
        path: pathd,
        w: box.w + 32,
        h: box.h + 32,
      })
    }

    // 关闭编辑器
    const close = () => emit('close')

    // 插入符号到输入框
    const insertSymbol = (latex: string) => {
      if (!textAreaRef.value) return
      // 聚焦输入框
      textAreaRef.value.focus()
      // 插入符号
      document.execCommand('insertText', false, latex)
    }

    return {
      tabs,
      latex,
      toolbarState,
      selectedSymbolKey,
      formulaList: FORMULA_LIST,
      symbolList: SYMBOL_LIST,
      symbolPool,
      textAreaRef,
      update,
      close,
      insertSymbol,
    }
  },
})
</script>

<style lang="scss" scoped>
// 编辑器容器样式
.latex-editor {
  height: 560px;
}

// 主容器样式
.container {
  height: calc(100% - 50px);
  display: flex;
  padding-top: 25px;
}

// 左侧区域样式
.left {
  width: 540px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

// 输入区域样式
.input-area {
  flex: 1;

  textarea {
    height: 100% !important;
    border-color: $borderColor !important;
    padding: 10px !important;

    &:focus {
      box-shadow: none !important;
    }
  }
}

// 预览区域样式
.preview {
  height: 160px;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  margin-top: 20px;
  border: 1px solid $borderColor;
  user-select: none;
}

// 预览占位符样式
.placeholder {
  color: #888;
}

// 预览内容样式
.preview-content {
  width: 100%;
  height: 100%;
  padding: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

// 右侧工具栏样式
.right {
  height: 100%;
  margin-left: 20px;
  flex: 1;
  border: solid 1px $borderColor;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  user-select: none;
}

// 工具栏标签样式
.tabs {
  height: 40px;
  font-size: 12px;
  flex-shrink: 0;
  display: flex;
  user-select: none;
}

// 标签项样式
.tab {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: $lightGray;
  border-bottom: 1px solid $borderColor;
  cursor: pointer;

  &.active {
    background-color: #fff;
    border-bottom-color: #fff;
  }

  & + .tab {
    border-left: 1px solid $borderColor;
  }
}

// 内容区域样式
.content {
  height: calc(100% - 40px);
  font-size: 13px;
}

// 公式列表样式
.formula {
  height: 100%;
  padding: 12px;

  @include overflow-overlay();
}

// 公式项样式
.formula-item {
  & + .formula-item {
    margin-top: 10px;
  }

  .formula-title {
    margin-bottom: 5px;
  }
  .formula-item-content {
    width: 246px;
    height: 60px;
    padding: 5px;
    display: flex;
    align-items: center;
    background-color: $lightGray;
    cursor: pointer;
  }
}

// 符号分类标签样式
.symbol-tabs {
  display: flex;
  justify-content: space-around;
  align-items: center;
  border-bottom: 1px solid $borderColor;
  margin: 12px 12px 5px;
}

// 符号分类标签项样式
.symbol-tab {
  padding: 6px 10px;
  border-bottom: 2px solid transparent;
  cursor: pointer;

  &.active {
    border-bottom: 2px solid $themeColor;
  }
}

// 符号面板样式
.symbol {
  height: 100%;
  display: flex;
  flex-direction: column;
}

// 符号池样式
.symbol-pool {
  display: flex;
  flex-wrap: wrap;
  flex: 1;
  padding: 12px;

  @include overflow-overlay();
}

// 符号项样式
.symbol-item {
  display: flex;
  justify-content: center;
  align-items: center;

  &:hover {
    background-color: $lightGray;
    cursor: pointer;
  }
}

// 底部按钮区域样式
.footer {
  height: 50px;
  display: flex;
  justify-content: flex-end;
  align-items: flex-end;

  .btn {
    margin-left: 10px;
  }
}
</style>