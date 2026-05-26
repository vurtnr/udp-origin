const scrollData = {
  timer: null,
  scrollTop: 0,
  stopScroll: 0,
  offsetTopArr: [], // 所有锚点元素的offsetTop
  curAnchorIndex: 0 // 当前数据的锚点索引
};

export const activedAnchorIndex = ref(0);

/* 锚点跳转 */
export const useGoAnchor = (index, eleRefs) => {
  activedAnchorIndex.value = index;
  eleRefs.value[index].scrollIntoView({ behavior: 'smooth' });
};

/* 监听滚动 */
export const useHandleScroll = (anchorRef) => {
  clearTimeout(scrollData.timer); //清除定時器
  scrollData.timer = setTimeout(handleScrollEnd, 200);
  // 获取所有锚点元素
  const navContents = document.querySelectorAll('.anchor-item');
  navContents.forEach((item) => {
    scrollData.offsetTopArr.push(item.offsetTop);
  });

  const scrollTop = anchorRef.value.scrollTop;
  scrollData.scrollTop = anchorRef.value.scrollTop;
  scrollData.stopScroll = anchorRef.value.scrollTop;
  //console.log(scrollData.offsetTopArr, getClosestNumber(scrollData.offsetTopArr, scrollTop), 'iiiii');
  scrollData.curAnchorIndex = scrollData.offsetTopArr.findIndex((top) => top === getClosestNumber(scrollData.offsetTopArr, scrollTop));
};

/* 监听滚动结束 */
const handleScrollEnd = () => {
  if (scrollData.stopScroll == scrollData.scrollTop) {
    activedAnchorIndex.value = scrollData.curAnchorIndex;
  }
};

/* 获取最接近参考值的索引 */
const getClosestNumber = (array, target) => {
  return array.reduce((pre, cur) => (Math.abs(pre - target) < Math.abs(cur - target) ? pre : cur));
};

export const resetConfig = () => {
  scrollData.timer = null;
  scrollData.scrollTop = 0;
  scrollData.stopScroll = 0;
  scrollData.offsetTopArr = [];
  scrollData.curAnchorIndex = 0;
};
