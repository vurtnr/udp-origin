/**
 * 角色权限管理Hook
 * @description 统一管理角色权限数据的获取、筛选、排序、分页和保存等操作
 * 提供完整的角色权限配置解决方案，支持多种权限类型的统一管理
 *
 * 功能特性：
 * - 支持多类型权限管理（service、report、index、mea）
 * - 前后端混合分页处理机制
 * - 高级查询和过滤功能
 * - 实时数据同步和状态管理
 * - 灵活的排序和标签筛选
 * - 临时数据操作和状态维护
 *
 * @param {string} _type 权限类型，支持以下类型：
 *   - service: 服务权限
 *   - report: 报表权限
 *   - index: 指标权限
 *   - mea: 测量权限
 *
 * @returns {Object} 权限管理Hook对象，包含所有权限操作方法
 */

import {
  ref,
  onMounted,
  getCurrentInstance
} from 'vue';
import {
  getRoleAuthList,
  getRoleCombAuthList,
  initCombAuthByRoleId
} from '@/api/system/role/index';
import {
  getHomePageInfo,
  listHomePageComRefServiceApi
} from "@/api/system/home";
export function useRoleAuth(_type, emits) {
  // 获取当前组件实例和代理对象
  const {
    proxy
  } = getCurrentInstance();

  // ========== 组件引用 ==========
  // 对话框选择器引用
  const dialogSelectorRef = ref(null);

  // ========== 权限保存数据 ==========
  // 保存的权限模型数据
  const saveModel = ref([]);

  // ========== 排序配置 ==========
  // 默认排序配置
  const defaultSort = ref({
    prop: '',
    order: ''
  });

  // ========== 查询参数 ==========
  // 查询参数对象
  const queryParams = ref({
    roleId: proxy.$route.params.id || -1, // 角色ID
    type: _type, // 权限类型
    pageNum: 1, // 页码
    pageSize: 20, // 每页条数
    keywords: '', // 搜索关键词
    createTimeRange: [], // 创建时间范围
    orderBy: '', // 排序字段
    orderType: '', // 排序类型
    orgLabels: [], // 组织标签
    busiLabels: [] // 业务标签
  });

  // ========== 表格数据存储 ==========
  const allTableData = ref([]); // 全量数据
  let searchTableData = []; // 查询结果数据（前端过滤后的数据）
  const curPageData = ref([]); // 当前页数据（分页后的数据）
  const totalRows = ref(0); // 总数据条数

  // ========== 权限状态管理 ==========
  // 市场展示为true的列表
  const marketShowTrueList = ref([]);
  // 可用权限为true的列表
  const availableTrueList = ref([]);
  // 上架时间范围
  const dateRangeOnShelf = ref(['', '']);
  // 临时移除的ID数组（记录前台临时删除的后台表里已保存的记录的id）
  let tempRemoveIds = [];

  // ========== 日期限制函数 ==========
  /**
   * 禁用日期函数，限制只能选择今天及之前的日期
   * @param {Date} time 当前时间
   * @returns {boolean} 是否禁用该日期
   */
  const disableDateFn = (time) => {
    return time.getTime() > new Date().getTime();
  };

  // ========== 排序处理 ==========
  /**
   * 排序变化处理
   * @param {Object} column 排序列配置
   */
  const handleSortChange = (column) => {
    queryParams.value.orderBy = column.prop;
    queryParams.value.orderType = column.order === 'ascending' ? 'asc' : 'desc';
    queryDataHandler(); // 重新查询数据
  };

  // ========== 对话框操作 ==========
  /**
   * 显示选择对话框
   */
  const showSelectDialog = () => {
    // 过滤出前端添加的数据（尚未保存到后台的数据，id为-1）
    let excludeIds = allTableData.value.filter((row) => row.id == -1).map((item) => item.busiId);
    dialogSelectorRef.value.show(excludeIds, tempRemoveIds);
  };

  // ========== 标签变化处理 ==========
  /**
   * 标签选择变化处理
   * @param {Array} checkedKeys 选中的标签键数组
   * @param {string} tagType 标签类型
   */
  const labelChangeHandler = (checkedKeys, tagType) => {
    queryParams.value[tagType] = checkedKeys;
    queryDataHandler(); // 重新查询数据
  };

  // ========== 数据查询处理 ==========
  /**
   * 前端数据查询处理（过滤和排序）
   */
  const queryDataHandler = () => {
    let allData = JSON.parse(JSON.stringify(allTableData.value));

    // ---------- 前端过滤 ----------
    searchTableData = allData.filter((row) => {
      // 关键词过滤
      if (!!queryParams.value.keywords && row.name.toLowerCase().indexOf(queryParams.value.keywords.toLowerCase()) == -1) {
        return false;
      }

      // 创建时间范围过滤
      const createTime = !!row.createTime ? row.createTime.split(' ')[0] : '';
      if (
        queryParams.value.createTimeRange?.length > 0 &&
        !(queryParams.value.createTimeRange[0] <= createTime && queryParams.value.createTimeRange[1] >= createTime)
      ) {
        return false;
      }

      // 组织标签过滤
      if (queryParams.value.orgLabels.length > 0 && !row.orgLabels?.split(',').some((labelName) => queryParams.value.orgLabels.includes(labelName))) {
        return false;
      }

      // 业务标签过滤
      if (
        queryParams.value.busiLabels.length > 0 &&
        !row.busiLabels?.split(',').some((labelName) => queryParams.value.busiLabels.includes(labelName))
      ) {
        return false;
      }

      return true; // 通过所有过滤条件
    });

    // ---------- 前端排序 ----------
    const {
      orderBy,
      orderType
    } = queryParams.value;
    if (!!orderBy) {
      searchTableData.sort((a, b) => {
        if (orderType == 'asc') {
          return a[orderBy].localeCompare(b[orderBy]);
        } else {
          return b[orderBy].localeCompare(a[orderBy]);
        }
      });
    }

    // 更新总条数和执行分页
    totalRows.value = searchTableData.length;
    doPagination(); // 前端分页
  };

  // ========== 数据获取 ==========
  /**
   * 获取所有表格数据
   */
  const getAllTableData = async () => {
    // 服务类型需要处理上架时间范围
    if (queryParams.value.type == 'service') {
      queryParams.value.onlineStartTime = dateRangeOnShelf.value?.[0] || '';
      queryParams.value.onlineEndTime = dateRangeOnShelf.value?.[1] || '';
    }
// console.log( queryParams.value.type,' queryParams.value.type');

    // 根据类型获取不同的数据
    const res = queryParams.value.type == 'service' ? await getRoleCombAuthList(queryParams.value) : await getRoleAuthList(queryParams.value);

    if (res.code == 200) {
      // 服务类型数据格式与其他类型不同
      allTableData.value = queryParams.value.type == 'service' ? res.rows : res.data;
      totalRows.value = queryParams.value.type == 'service' ? res.total : res.data.length;

      // 非服务类型需要前端过滤
      if (queryParams.value.type !== 'service') {
        queryDataHandler();
      }
    }
  };

  // ========== 选择提交处理 ==========
  /**
   * 选择提交处理
   * @param {Array} selectedRows 选中的行数据
   */
  const selectSubmitHandler = (selectedRows) => {
    // 过滤掉已在表格中的数据
    selectedRows = selectedRows.filter((item) => allTableData.value.findIndex((row) => row.busiId == item.busiId) == -1);
    console.log(selectedRows);

    // 指标卡类型需要设置默认权限
    if (queryParams.value.type == 'index') {
      selectedRows.forEach((item) => {
        item.available = '1';
        item.visible = '1';
      });
    }

    // 添加选中的数据到表格顶部
    allTableData.value.unshift(...selectedRows);

    // 从临时移除数组中删除重新添加的数据
    tempRemoveIds = tempRemoveIds.filter((item) => selectedRows.findIndex((row) => row.busiId == item) == -1);

    // 重新查询数据
    queryDataHandler();
  };

  // ========== 分页处理 ==========
  /**
   * 执行分页操作
   */
  const doPagination = () => {
    curPageData.value = searchTableData.slice(
      (queryParams.value.pageNum - 1) * queryParams.value.pageSize,
      queryParams.value.pageNum * queryParams.value.pageSize
    );
  };

  // ========== 删除操作 ==========
  /**
   * 删除行数据
   * @param {Object} row 要删除的行数据
   */
  const deleteRow = (row) => {
    allTableData.value = allTableData.value.filter((item) => item.busiId !== row.busiId);
    tempRemoveIds.push(row.busiId); // 添加到临时移除数组
    queryDataHandler(); // 重新查询数据
  };

  // ========== 权限变化处理 ==========
  /**
   * 权限变化处理（基础权限）
   * @param {Object} _row 行数据
   * @param {any} val 新值
   * @param {string|number} busiId 业务ID
   * @param {string} type 权限类型
   */
  const authChangeHandler = (_row, val, busiId, type) => {
    if (type == 'available' && val == '1') {
      // 联动勾选可见性：可用性设为true时，可见性也设为true
      _row.visible = '1';
    }
    if (type == 'visible' && val == '0') {
      // 联动勾选可见性：可见性设为false时，可用性也设为false
      _row.available = '0';
    }

    // 更新所有表格数据中对应行的权限
    allTableData.value.map((row) => {
      if (row.busiId == busiId) {
        row[type] = val;
        if (type == 'available' && val == '1') {
          row.visible = '1';
        }
      }
    });
  };

  // ========== 组合权限变化处理 ==========
  /**
   * 组合权限变化处理（服务类型权限）
   * @param {Object} _row 行数据
   * @param {any} val 新值
   * @param {string|number} busiId 业务ID
   * @param {string} type 权限类型
   */
  const authCombChangeHandler = async (_row, val, busiId, type) => {
    console.log(_row, val, busiId, type, 'authCombChangeHandler======');

    // 可用权限变化处理
    if (type == 'available') {
      if (val == '1' && _row.children && _row.children.length > 0) {
        // 启用组合权限及其所有子项
        if (availableTrueList.value.findIndex((el) => el.busiId == _row.busiId) == -1) {
          availableTrueList.value.push({
            busiId: _row.busiId,
            busiType: 'combination'
          });
          //过滤不是工作台类型的报表走原来的逻辑
          _row.children.filter(v => v.serviceType != '3').map((child) => {
            if (availableTrueList.value.findIndex((item) => item.busiId == child.busiId) == -1) {
              availableTrueList.value.push({
                busiId: child.busiId,
                busiType: child.busiType
              });
            }
          });
          //工作台的话   查询工作台里的报表
          let isWorkList = _row.children.filter(v => v.serviceType == '3');
          // 先把工作台子项自身添加到 availableTrueList
          isWorkList.forEach(child => {
            if (availableTrueList.value.findIndex((item) => item.busiId == child.busiId) == -1) {
              availableTrueList.value.push({
                busiId: child.busiId,
                busiType: child.busiType
              });
            }
          });
          /*
          let reportlistTotal = [];
          let indexListTotal = [];
          (async function loop(i) {
            let child = isWorkList[i]
            if (i < isWorkList.length) {
              let res = await getHomePageInfo({
                id: child.homepageId
              })
              console.log(res, 'e');
              let indexList = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "指标卡") : [];
              let reportlist = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "报表") : []
              reportlist.forEach(v => v.homepageId = child.homepageId)
              reportlistTotal = reportlistTotal.concat(reportlist)
              indexListTotal = indexListTotal.concat(indexList)
              loop(++i)
            } else {
              console.log(reportlistTotal, 'reportlistTotal');
              let reportObjList = reportlistTotal.map(v => {
                return listHomePageComRefServiceApi({
                  componentId: v.id
                })
              })
              console.log(indexListTotal,'indexListTotal');

              //吧工作台中的指标卡送出去
              // emits('pushIndexList', JSON.stringify(indexListTotal))
              Promise.all(reportObjList).then(res => {
                console.log(res,'res');
                if (res.length) {
                  res.forEach(v=>{
                v.data.forEach(o=>{
                   if (o.busiType == '1' && o.serviceType != '3') {
                    availableTrueList.value.push({
                      busiId: o.langConfigId,
                      busiType: 'service'
                    });
                  }
                })
              })
                }
              })
            }
          }(0))
          */

        }
      }
      if (val == '1' && !_row.children) {
        // 启用单项权限
        if (_row.serviceType != '3') { //普通报表走原来的逻辑
          if (availableTrueList.value.findIndex((el) => el.busiId == _row.busiId) == -1) {
            availableTrueList.value.push({
              busiId: _row.busiId,
              busiType: _row.busiType
            });
          }
        } else { //工作台的话
          // 先把工作台自身添加到 availableTrueList
          if (availableTrueList.value.findIndex((el) => el.busiId == _row.busiId) == -1) {
            availableTrueList.value.push({
              busiId: _row.busiId,
              busiType: _row.busiType
            });
          }
          /*
          let res = await getHomePageInfo({
            id: _row.homepageId
          })
          console.log(res, 'e');
          let indexList = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "指标卡") : [];
          let reportlist = res.data.content ? JSON.parse(res.data.content)?.layout.filter(v => v.title == "报表") : [];
          let reportObjList2 = reportlist.map(v => {
            return listHomePageComRefServiceApi({
              componentId: v.id
            })
          })
          //吧工作台中的指标卡送出去
          // emits('pushIndexList', JSON.stringify(indexList))
          Promise.all(reportObjList2).then(res => {
            console.log(res, 'res');
            if (res.length) {
              res.forEach(v=>{
                v.data.forEach(o=>{
                   if (o.busiType == '1' && o.serviceType != '3') {
                    availableTrueList.value.push({
                      busiId: o.langConfigId,
                      busiType: 'service'
                    });
                  }
                })
              })
            }
          })
          */
        }

      }
      if (val == '0' && _row.children && _row.children.length > 0) {
        // 禁用组合权限及其所有子项
        let index = availableTrueList.value.findIndex((item) => item.busiId == _row.busiId);
        availableTrueList.value.splice(index, 1);
        _row.children.map((child) => {
          if (availableTrueList.value.findIndex((item) => item.busiId == child.busiId) !== -1) {
            let index1 = availableTrueList.value.findIndex((item) => item.busiId == child.busiId);
            availableTrueList.value.splice(index1, 1);
          }
        });
      }
      if (val == '0' && !_row.children) {
        // 禁用单项权限
        let index = availableTrueList.value.findIndex((item) => item.busiId == _row.busiId);
        availableTrueList.value.splice(index, 1);
      }
    }

    // 市场展示权限变化处理
    if (type == 'isMarketShow') {
      if (val == '1') {
          // 启用市场展示
          if (marketShowTrueList.value.findIndex((el) => el == _row.busiId) == -1) {
            marketShowTrueList.value.push(_row.busiId);
          }

      }
      if (val == '0') {
        // 禁用市场展示
        let index = marketShowTrueList.value.findIndex((el) => el == _row.busiId);
        marketShowTrueList.value.splice(index, 1);
      }
    }

    // 更新当前行数据
    _row[type] = val;

    // 如果是可用权限变化，且有子项，则递归更新子项
    if (_row.children && _row.children.length > 0 && type == 'available') {
      _row.children.map((child) => {
        child[type] = val;
      });
    }

    // 市场展示设为false时的联动处理
    if (type == 'isMarketShow' && val == '0') {
      _row.available = '0';
      _row.children &&
        _row.children.map((child) => {
          child.available = '0';
        });

      // 从可用权限列表中移除
      if (_row.children && _row.children.length > 0) {
        let index = availableTrueList.value.findIndex((item) => item.busiId == _row.busiId);
        availableTrueList.value.splice(index, 1);
        _row.children.map((child) => {
          if (availableTrueList.value.findIndex((item) => item.busiId == child.busiId) !== -1) {
            let index1 = availableTrueList.value.findIndex((item) => item.busiId == child.busiId);
            availableTrueList.value.splice(index1, 1);
          }
        });
      }
      if (!_row.children) {
        let index = availableTrueList.value.findIndex((item) => item.busiId == _row.busiId);
        availableTrueList.value.splice(index, 1);
      }
    }

    // 可用权限设为true时的联动处理
    if (type == 'available' && val == '1') {
      allTableData.value.map((item) => {
        if (item.busiId == _row.parentId || item.busiId == _row.busiId) {
          item.isMarketShow = '1';
          item.available = '1';
          if (marketShowTrueList.value.findIndex((el) => el == item.busiId) == -1) {
            marketShowTrueList.value.push(item.busiId);
          }
        }
      });
    }
  };

  // ========== 获取保存模型 ==========
  /**
   * 获取保存模型数据
   * @returns {Array} 保存的权限模型数组
   */
  const getSaveModel = () => {
    saveModel.value = allTableData.value.map((item) => {
      return {
        id: item.id,
        roleId: '',
        busiId: item.busiId,
        busiType: item.busiType,
        visible: item.visible,
        available: item.available
      };
    });
    return saveModel.value;
  };

  // ========== 生命周期 ==========
  /**
   * 组件挂载时执行
   */
  onMounted(async () => {
    getAllTableData(); // 获取所有表格数据

    // 服务类型角色需要初始化组合权限
    if (queryParams.value.type == 'service' && proxy.$route.params.id) {
      let res = await initCombAuthByRoleId({
        roleId: proxy.$route.params.id
      });

      // 初始化可用权限列表
      res.data.available &&
        res.data.available.map((el) => {
          availableTrueList.value.push({
            busiId: el.busiId,
            busiType: el.busiType
          });
        });

      // 初始化市场展示权限列表
      res.data.isMarketShow &&
        res.data.isMarketShow.map((el) => {
          marketShowTrueList.value.push(el);
        });
    }
  });

  // ========== 返回值 ==========
  return {
    // 组件引用
    dialogSelectorRef,

    // 配置数据
    defaultSort,
    queryParams,

    // 表格数据
    curPageData,
    totalRows,
    allTableData,

    // 权限状态
    marketShowTrueList,
    availableTrueList,
    dateRangeOnShelf,
    allTableData,
    disableDateFn,
    handleSortChange,
    showSelectDialog,
    labelChangeHandler,
    queryDataHandler,
    selectSubmitHandler,
    doPagination,
    deleteRow,
    getSaveModel,
    authChangeHandler,
    authCombChangeHandler,
    getAllTableData
  };
}
