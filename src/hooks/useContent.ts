/* 生成详情url */
export function useGenerateDetailUrl(type: number, id: string | number, from: string | number) {
  let url = '';
  switch (type) {
    case 1: //运营类
      url = `/content-center/details/frominfo-data/${id}/${from}`;
      break;
    default: //资讯类
      url = `/content-center/details/frominfo/${id}/${from}`;
      break;
  }
  return url;
}
