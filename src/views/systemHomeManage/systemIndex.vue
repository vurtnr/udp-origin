<template>
  <div class="index-page-data">
    <!-- 页面头部区域 -->
    <div class="top">
      <h1>预置工作台管理</h1>
    </div>
    
    <!-- 主内容区域：工作台表格 -->
    <div class="user-table merge-panel">
      <!-- 功能说明区域 -->
      <div class="sub-title-sty">
        <i class="iconfont icon-xinxi-quan"></i>
        <span>支持对系统预置工作台进行统一管理，支持预置工作台内容的编排，及设置可见范围，可见范围选择了某用户，用户登录后按预置内容加载工作台</span>
      </div>
      
      <el-card shadow="never" class="system-home-manage">
        <!-- 表格头部工具栏 -->
        <template #header>
          <el-row :gutter="10">
            
            <el-col :span="1.5">
              <el-input
        v-model="homeName"
        style="width: 600px"
        size="large"
        :placeholder="getLangLabel('DATA-MARKET-0081')"
        class="station-search-input"
        maxlength="200"
        clearable
        @keydown.enter="handleQuery"
      >
        <template #append>
          <el-button type="primary" size="large" @click="handleQuery" >{{getLangLabel('DATA-HOMEPAGE-0003')}}</el-button>
        </template>
      </el-input>
            </el-col>
            <el-col :span="1.5">
              <el-button type="primary" @click="handleAdd()">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新建
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 预置工作台管理表格 -->
        <el-table
          ref="contentFormRef"
          v-loading="loading"
          :data="contentList"
          :default-sort="defaultSort"
          @sort-change="handleSortChange"
          :height="440"
        >
          <!-- 序号列 -->
          <el-table-column label="序号" width="60" type="index"></el-table-column>
          
          <!-- 首页名称列 -->
          <el-table-column label="首页名称" prop="homeName" min-width="220" show-overflow-tooltip >
          </el-table-column>
          
          <!-- 状态列（使用字典标签显示） -->
          <el-table-column label="状态" prop="homeStatus" width="160">
            <template #default="scope">
              <dict-tag :options="active_status" :value="scope.row.homeStatus" />
            </template>
          </el-table-column>
          
          <!-- 定时上架时间列 -->
          <el-table-column label="定时上架时间" prop="onlineTime"></el-table-column>
          
          <!-- 操作列（编辑、设置可见范围、上架、下架、删除按钮） -->
          <el-table-column fixed="right" label="操作" width="320">
            <template #default="scope">
              <el-button link type="primary" @click="handleAdd(scope.row)">编辑</el-button>
              <el-button link type="primary" @click="handleAuthUser(scope.row)">设置可见范围</el-button>
              <el-button
                link
                type="primary"
                :disabled=" scope.row.onlineBtn == '0' || scope.row.homeStatus == '11' || scope.row.homeStatus == '21' || scope.row.homeStatus == '31'"
                @click="handleOnOffShelf('12',scope.row)"
              >上架</el-button>

              <el-button
                link
                type="primary"
                @click="handleOnOffShelf('22',scope.row)"
                :disabled="scope.row.homeStatus != '12'"
              >下架</el-button
              >
              <el-button
                link
                type="danger"
                :disabled="scope.row.homeStatus == '12' || scope.row.id == 1"
                @click="handleDelete(scope.row)"
              >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页组件 -->
        <pagination
          v-if="total > 0"
          v-model:total="total"
          v-model:page="queryParams.pageNum"
          v-model:limit="queryParams.pageSize"
          @pagination="getList"
        />
      </el-card>
    </div>
    <!--发布（立即 定时）-->
    <el-dialog title="发布" v-model="publishType.visible" width="500px" class="publish-dialog" append-to-body @close="publishCloseCallBack">
      <div class="publish-box">
        <!-- 发布方式选择 -->
        <el-radio-group v-model="publishType.optType" @change="changePublishOpr">
          <el-radio label="1" key="1">立即发布</el-radio>
          <el-radio label="2" key="2">定时发布</el-radio>
        </el-radio-group>
        
        <!-- 定时发布选项 -->
        <p v-if="publishType.optType == '2'">
          <el-date-picker
            v-model="publishType.date"
            type="date"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            :editable="false"
            placeholder="请选择日期"
            :disabled-date="disableDate"
            style="width: 160px;"
            @change="changeDate"
          ></el-date-picker>
          <el-select v-model="publishType.time" placeholder="请选择时间" style="width: 140px;margin-left: 10px;" :disabled="!publishType.date">
            <el-option v-for="item in timeOptions" :key="item.value" :label="item.label" :value="item.value" :disabled="item.disabled" />
          </el-select>
        </p>
        
        <!-- 发布确认提示 -->
        <p><span style="margin: 0 6px 0 4px;color:red;font-size:12px;font-weight:bold;">*</span>确定后，系统将对当前配置信息进行保存后再发布，是否确定执行?</p>
      </div>
      
      <!-- 对话框底部按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="publishType.visible = false">取消</el-button>
          <el-button @click="submitPublish" type="primary">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
// ============ 组件导入 ============

// Vue核心和组件
import { ComponentInternalInstance } from 'vue';
import { ElForm } from 'element-plus';
import { useRouter } from 'vue-router';
import useLanguage from "@/configs/language";
// API接口导入
import { getSysHomePageList, delHomePage, onlineOrOffHomePage, getInitOnLine } from "@/api/system/home/index";

// ============ 路由和实例定义 ============
const { getLangLabel } = useLanguage();
// Vue路由对象
const router = useRouter();

// 获取Vue实例代理对象
const { proxy } = getCurrentInstance() as ComponentInternalInstance;

// ============ 响应式数据定义 ============

/** 表格内容列表数据 */
const contentList = ref([]);

/** 表格加载状态 */
const loading = ref(true);

/** 总记录数 */
const total = ref(0);

/** 表格默认排序对象 */
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null });

/** 表格表单组件实例引用 */
const contentFormRef = ref(ElForm);

/** 查询参数对象 */
const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
});

/** 状态选项数据（用于字典标签显示） */
const active_status = ref([
  {
    value: '00',
    label: '未上架'
  },
  {
    value: '11',
    label: '待上架'
  },
  {
    value: '12',
    label: '上架'
  },
  {
    value: '22',
    label: '下架'
  }
]);

/** 发布类型配置对象 */
const publishType = ref<any>({
  visible: false,
  optType: '1', // 立即发布
  date: '',
  time: '',
  id: ''
});

/** 时间选项数组（24小时制） */
const timeOptions = ref<any>([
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
  }
]);
const homeName = ref('');
const handleQuery = () => {
  getList()
}

// ============ 时间处理相关方法 ============

/**
 * 限制可选日期（不能选择今天之前的日期）
 * @param time 日期时间对象
 * @returns 是否禁用该日期
 */
const disableDate = (time:any) => {
  return time.getTime() < Date.now() - 8.64e7;
}

/**
 * 获取当前小时数
 * @returns 当前小时数
 */
const currentHour = (() => {
  return new Date().getHours();
});

/**
 * 获取当前日期字符串
 * @returns 格式化后的当前日期（YYYY-MM-DD）
 */
const currentDate = (() => {
  const now = new Date();
  const year = now.getFullYear();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
})

/**
 * 日期选择变更处理
 * @param val 日期值
 */
const changeDate = (val:any) => {
  console.log(val,'val=====')
  if(val == currentDate()) {
    // 如果选择今天，禁用当前小时之前的时间选项
    timeOptions.value.forEach((item:any) => {
      if(item.value < currentHour() + 1) {
        item.disabled = true;
      } else {
        item.disabled = false;
      }
    })
  } else {
    // 选择其他日期，启用所有时间选项
    timeOptions.value.forEach((item:any) => {
      item.disabled = false;
    })
  }
}

// ============ 可见范围设置相关方法 ============

/**
 * 设置可见范围
 * 跳转到用户授权页面
 * @param row 表格行数据对象
 */
const handleAuthUser = (row: any) => {
  router.push("/system/range-auth/" + row.id);
}

// ============ 发布操作相关方法 ============

/**
 * 关闭发布弹窗
 * 重置发布类型配置状态
 */
const publishCloseCallBack = () => {
  publishType.value.visible = false;
  publishType.value = {
    visible: false,
    optType: '1', // 立即发布
    date: '',
    time: '',
    id: ''
  };
};

/**
 * 切换发布方式
 * @param val 发布操作类型值
 */
const changePublishOpr = (val:any) => {
  publishType.value.optType = val;
  if (publishType.value.optType == '1') {
    publishType.value.date = '';
    publishType.value.time = '';
  }
};

/**
 * 发布提交
 * 根据发布方式（立即或定时）执行相应的上架操作
 */
const submitPublish = async() => {
  if(publishType.value.optType == '2' && (!publishType.value.date || !publishType.value.time)) {
    proxy?.$modal.msgError('请选择定时上架时间！');
    return;
  }
  
  // 构建完整的发布时间
  let time = timeOptions.value.find((el: any) => el.value == publishType.value.time)?.label || '';
  let onlineTime = publishType.value.date.concat(' ' + time);
  if(publishType.value.optType == '1'){
    onlineTime = ''
  }
  
  // 调用上架接口
  await onlineOrOffHomePage({
    id: publishType.value.id,
    homeStatus: '12',
    onlineTime: onlineTime
  });
  
  proxy?.$modal.msgSuccess('上架成功');
  getList();
  publishCloseCallBack();
};

// ============ 表格数据相关方法 ============

/**
 * 查询预置工作台列表
 * 获取系统预置工作台配置信息
 */
const getList = async () => {
  loading.value = true;
  const res = await getSysHomePageList({...queryParams.value,homeName:homeName.value});
  contentList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/**
 * 删除按钮操作
 * @param row 表格行数据对象
 */
const handleDelete = async (row?: any) => {
  try {
    await proxy?.$modal.confirm('删除后无法恢复，是否确定删除？');
    loading.value = true;
    await delHomePage({id: row.id});
    getList();
    proxy?.$modal.msgSuccess('删除成功');
    loading.value = false;
  } catch (error) {
    loading.value = false;
    return;
  }
};

/**
 * 排序触发事件
 * @param column 排序列对象
 */
const handleSortChange = (column: any) => {
  queryParams.value.orderByColumn = column.prop;
  queryParams.value.isAsc = column.order === 'ascending' ? 'asc' : 'desc';
  getList();
};

/**
 * 添加/编辑操作
 * @param row 表格行数据对象
 */
const handleAdd = (row?: any) => {
  if (row) {
    router.push({ path: `/workbenches/edit/0/${row.id}`,query:{status:row.homeStatus} });
  } else {
    // 新建模式：跳转到新建页面
    router.push({ path: '/workbenches/add/0' });
  }
};

// ============ 上架下架操作 ============

/**
 * 处理上架/下架操作
 * @param flag 操作标识（'12'表示上架，'22'表示下架）
 * @param row 表格行数据对象
 */
const handleOnOffShelf = async (flag: '12' | '22', row?: any) => {
  if (flag === '12') {
    // 上架操作：显示发布对话框
    publishType.value.id = row.id;
    await getInitOnLine(row.id).then((res: any)=>{
      if (res.code === 200) {
        if(res.data.onlineTime) {
          // 定时发布模式
          publishType.value.optType = '2';
          publishType.value.date = res.data.onlineTime?.split(' ')[0];
          publishType.value.time = timeOptions.value.find((el: any) => el.label == res.data.onlineTime?.split(' ')[1]) || '';
        }else {
          // 立即发布模式
          publishType.value.optType = '1';
          publishType.value.date = '';
          publishType.value.time = '';
        }
      }
    })
    publishType.value.visible = true;
  } else {
    // 下架操作：直接执行下架
    try {
      await proxy?.$modal.confirm(`确认下架"${row.homeName}"首页？`);
      loading.value = true;
      const res =  await onlineOrOffHomePage({
        id: row.id,
        homeStatus: flag
      });
      getList();
      proxy?.$modal.msgSuccess('下架成功');
      loading.value = false;
    } catch (error) {
      loading.value = false;
      return;
    }
  }
};

// ============ 其他辅助方法 ============

/**
 * 查看详情
 * 在新窗口打开首页详情页面
 * @param row 表格行数据对象
 */
const toDetail = (row: any) => {
  const href = router.resolve({
    path: '/index',
    query: { id: row.id},
  }).href;
  // 打开新的页面
  window.open(href, "_blank");
};

// ============ 生命周期 ============

/** 组件挂载后执行 */
onMounted(() => {
  getList(); // 获取内容列表
});
</script>

<style lang="scss" scoped>
@import '@/assets/styles/variables.module.scss';

// 发布对话框样式调整
:deep(.publish-dialog) {
  .el-dialog__body {
    min-height: 200px;
  }
}
.el-button{
  height: 100%;
}
// 工作台管理样式
.system-home-manage{
  margin-top: 20px;
}

// 信息图标样式
.iconfont.icon-xinxi-quan {
  margin: 0 5px;
  font-size: 14px;
  color: var(--el-color-primary);
}
</style>