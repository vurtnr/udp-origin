//国际化语言赋值
export const setLangLabel=(id:any,langCon:any,cacheLangCon:any,langItem:any)=>{
  langCon.value=JSON.parse(cacheLangCon.value);
  if(langCon.value.length>0){
    langItem.value= langCon.value.filter((item:any) => item.resourceId === id)
  }
  return langItem.value[0].langValue
}
