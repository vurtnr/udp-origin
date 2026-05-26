// 热门资产列表接口
export const GetAssetsHotList = () => {
  return new Promise((resolve) => {
    const result = [
      {
        dataTitle: '电池片切片信息',
        dataSource: '数据管理部',
        dataType: 'T001',
        lookNumber: '1,800',
        dataId: '1'
      },
      {
        dataTitle: '氢能设备产销查询',
        dataSource: '数据管理部',
        dataType: 'T002',
        lookNumber: '256',
        dataId: '2'
      },
      {
        dataTitle: '氢能设备产销查询',
        dataSource: '数据管理部',
        dataType: 'T003',
        lookNumber: '166',
        dataId: '3'
      },
      {
        dataTitle: '氢能设备产销查询',
        dataSource: '数据管理部',
        dataType: 'T004',
        lookNumber: '108',
        dataId: '4'
      },
      {
        dataTitle: '电池片产量',
        dataSource: '数据管理部',
        dataType: 'T005',
        lookNumber: '88',
        dataId: '5'
      }
    ];
    setTimeout(resolve(result), 1000);
  });
};

// 最近浏览表接口
export const GetAssetsReviewList = () => {
  return new Promise((resolve) => {
    const result = [
      {
        dataTitle: '电池片切片信息',
        dataType: 'T001',
        dataId: '1'
      },
      {
        dataTitle: '氢能设备产销查询',
        dataType: 'T002',
        dataId: '2'
      },
      {
        dataTitle: '电池片产量',
        dataType: 'T003',
        dataId: '3'
      },
      {
        dataTitle: '氢能设备产销查询',
        dataType: 'T004',
        dataId: '4'
      },
      {
        dataTitle: '电池片产量',
        dataType: 'T005',
        dataId: '5'
      }
    ];
    setTimeout(resolve(result), 1000);
  });
};

// 过滤树接口
export const QueryFilterTree = () => {
  return new Promise((resolve) => {
    const result = [
      {
        id: 1,
        label: '业务视角',
        children: [
          {
            id: 4,
            pid: 1,
            label: 'DSTE',
            type: '市场到回款',
            desc: '1涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。',
            children: [
              {
                id: 12,
                pid: 4,
                type: '市场到回款',
                label: '战略规划',
                desc: '2涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
              },
              {
                id: 10,
                pid: 4,
                label: '年度经营计划与预算',
                type: '市场到回款',
                desc: '3涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
              },
              {
                id: 11,
                pid: 4,
                label: '管理执行与监控',
                type: '市场到回款',
                desc: '4涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
              }
            ]
          }
        ]
      },
      {
        id: 2,
        label: '业务系统',
        type: '市场到回款',
        desc: '5涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。',
        children: [
          {
            id: 5,
            pid: 2,
            label: '采购管理系统',
            type: '市场到回款',
            desc: '6涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
          },
          {
            id: 6,
            pid: 2,
            label: '客户管理系统',
            type: '市场到回款',
            desc: '7涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
          }
        ]
      },
      {
        id: 3,
        label: '业务定义部门',
        type: '市场到回款',
        desc: '8涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。',
        children: [
          {
            id: 7,
            pid: 3,
            label: '人力资源管理',
            type: '市场到回款',
            desc: '9涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
          },
          {
            id: 8,
            pid: 3,
            label: '技术设备部',
            type: '市场到回款',
            desc: '10涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
          },
          {
            id: 9,
            pid: 3,
            label: '**氢能',
            type: '市场到回款',
            desc: '11涵盖从产品-市场-销售-售后的全流程管控,以客户为中心进行价值创造业务流程过程中产生的数据。'
          }
        ]
      }
    ];
    setTimeout(resolve(result), 1000);
  });
};

// 分页列表接口
export const QueryAssetsCardList = () => {
  return new Promise((resolve) => {
    const result = {
      total: 1888,
      pageSize: 1,
      pageNumber: 20,
      list: [
        {
          dataId: '1001',
          dataTitle: '氢能客户【10095】',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T001', // 主数据，已发布服务，集团认证（若不是集团认证的业务术语，则没有该图标），
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '维护**氢能客户信息，包括客户的名称，客户合同等基本信息'
          },
          status: '0',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        },
        {
          dataId: '1002',
          dataTitle: '合同信息2',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T002', // 主数据，已发布服务，集团认证，
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '客户关系管理系统',
            f: '大数据管理部',
            g: '常驻工作地异常信息视图'
          },
          status: '1',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        },
        {
          dataId: '1003',
          dataTitle: '合同信息2',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T003', // 主数据，已发布服务，集团认证，
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '客户关系管理系统',
            f: '大数据管理部',
            g: '常驻工作地异常信息视图'
          },
          status: '1',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        },
        {
          dataId: '1004',
          dataTitle: '合同信息2',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T004', // 主数据，已发布服务，集团认证，
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '客户关系管理系统',
            f: '大数据管理部',
            g: '常驻工作地异常信息视图'
          },
          status: '1',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        },
        {
          dataId: '1005',
          dataTitle: '合同信息2',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T005', // 主数据，已发布服务，集团认证，
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '客户关系管理系统',
            f: '大数据管理部',
            g: '常驻工作地异常信息视图'
          },
          status: '1',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        },
        {
          dataId: '1006',
          dataTitle: '合同信息2',
          dataDesc: 'lgi_dam_cont_vw',
          assetsTypeId: 'T006', // 主数据，已发布服务，集团认证，
          dataInfo: {
            a: 'MHR/管理客户关系',
            b: '客户管理系统',
            c: '一级',
            d: '营销管理部',
            e: '客户关系管理系统',
            f: '大数据管理部',
            g: '常驻工作地异常信息视图'
          },
          status: '1',
          pvNumber: '526',
          collectNumber: '108',
          publishTime: '2021-11-12 16:20:12'
        }
      ]
    };
    setTimeout(resolve(result), 1000);
  });
};
