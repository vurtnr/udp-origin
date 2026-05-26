<template>
  <div class="index-page-data">
    <!-- 页面头部区域 -->
    <div class="top">
      <h1>工作台配置</h1>
    </div>
    
    <!-- 主内容区域：用户表格 -->
    <div class="user-table merge-panel">
      <el-card shadow="never" class="system-home-manage">
        <!-- 表格头部工具栏 -->
        <template #header>
          <el-row :gutter="10">
            <el-col :span="1.5">
              <el-button type="primary" @click="handleAdd()">
                <svg-icon icon-class="add-fill" style="font-size: 16px;margin-right: 4px;" />新建
              </el-button>
            </el-col>
          </el-row>
        </template>
        
        <!-- 工作台配置表格 -->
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
          
          <!-- 首页名称列（支持点击跳转） -->
          <el-table-column label="首页名称" prop="homeName" min-width="220" show-overflow-tooltip >
            <template #default="scope">
              <el-button link type="primary" @click="toDetail(scope.row)">{{ scope.row.homeName }}</el-button>
            </template>
          </el-table-column>
          
          <!-- 类型列 -->
          <el-table-column label="类型" prop="homeName" min-width="220" show-overflow-tooltip >
            <template #default="scope">
              {{ scope.row.homeType == '1' ? '自定义' : '系统预置'}}
            </template>
          </el-table-column>
          
          <!-- 是否默认列（支持开关切换） -->
          <el-table-column label="是否默认" prop="isDefault" width="160">
            <template #default="scope">
              <span style="padding-right:4px">{{ scope.row.isDefault =='0'?'否':'是' }}</span>
              <el-switch
                v-model="scope.row.isDefault"
                size="small"
                active-value="1"
                inactive-value="0"
                @change="handleIsDefaultChange(scope.row)"
                v-if="scope.row.isDefault === '0'"
              />
              <el-switch v-model="scope.row.isDefault" size="small" active-value="1" inactive-value="0" disabled v-else />
            </template>
          </el-table-column>

          <!-- 操作列（编辑、删除按钮） -->
          <el-table-column fixed="right" label="操作" width="220">
            <template #default="scope">
              <el-button link type="primary" @click="handleAdd(scope.row)" :disabled="scope.row.homeType == '0'">编辑</el-button>
              <el-button
                link
                type="danger"
                :disabled="scope.row.homeType ==0"
                @click="handleDelete(scope.row)"
              >删除</el-button>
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
    
    <!-- 发布对话框（立即发布或定时发布） -->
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
        <p><span style="color:red;font-size:12px;font-weight:bold">*</span>确定后，系统将对当前配置信息进行保存后再发布，是否确定执行?</p>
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

// API接口导入
import {
  changeIsDefault,
  delHomePage,
  onlineOrOffHomePage,
  getInitOnLine,
  getPersonHomePageList,
  saveDefaultHomePage
} from "@/api/system/home/index";

// 类型定义
import {RoleVO} from "@/api/system/role/types";

// ============ 路由和实例定义 ============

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

/** 表格默认排序配置 */
const defaultSort = ref<any>({ prop: 'onShelfTime', order: null });

/** 表格表单组件实例引用 */
const contentFormRef = ref(ElForm);

/** 查询参数对象 */
const queryParams = ref<any>({
  pageNum: 1,
  pageSize: 10,
  homeType: '1'
});

/** 状态选项数据 */
const active_status = ref([
  {
    value: '00',
    label: '未上架'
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
  },
]);

// ============ 时间处理相关方法 ============

/**
 * 限制可选日期（不能选择今天之前的日期）
 * @param time 时间对象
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
 * @param val 选择的日期值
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
 * 默认首页切换事件处理
 * @param row 当前操作的数据行
 */
const handleIsDefaultChange = async (row: RoleVO) => {
  if(!row.isDefault) return;
  let targetStatus = row.isDefault === "0" ? "1" : "0";
  try {
    await proxy?.$modal.confirm('是否确认设置' + row.homeName + '为默认首页?');
    await saveDefaultHomePage({id:row.id});
    proxy?.$modal.msgSuccess("操作成功");
    getList();
  } catch {
    row.isDefault = row.isDefault === "0" ? "1" : "0";
  }
}

/**
 * 切换发布方式
 * @param val 发布的操作值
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
 * 查询工作台配置列表
 * 获取用户的工作台配置信息
 */
const getList = async () => {
  loading.value = true;
  const res = await getPersonHomePageList(queryParams.value);
  contentList.value = res.rows;
  total.value = res.total;
  loading.value = false;
};

/**
 * 删除按钮操作
 * @param row 要删除的行数据
 */
const handleDelete = async (row?: any) => {
  await proxy?.$modal.confirm('删除后无法恢复，是否确定删除？');
  await delHomePage({id: row.id,homeType:'1'});
  getList();
  proxy?.$modal.msgSuccess('删除成功');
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
 * @param row 当前操作的数据行
 */
const handleAdd = (row?: any) => {
  if (row) {
    // 编辑模式：跳转到编辑页面
    router.push({ path: `/system/index/edit/1/${row.id}` });
  } else {
    // 新建模式：跳转到新建页面
    router.push({ path: '/system/index/add/1' });
  }
};

// ============ 上架下架操作 ============

/**
 * 处理上架/下架操作
 * @param flag 操作标识（'12'表示上架，'22'表示下架）
 * @param row 要操作的行数据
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
    await proxy?.$modal.confirm(`确认下架"${row.homeName}"首页？`);
    const res =  await onlineOrOffHomePage({
      id: row.id,
      homeStatus: flag
    });

    if (res.code==200) {
      getList();
      proxy?.$modal.msgSuccess('下架成功');
    }
  }
};

// ============ 其他辅助方法 ============

/**
 * 查看详情
 * 在新窗口打开首页详情页面
 * @param row 当前行数据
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
// 发布对话框样式调整
:deep(.publish-dialog) {
  .el-dialog__body {
    min-height: 200px;
  }
}

// 工作台管理样式
.system-home-manage{
  margin-top: 20px;
}
</style>