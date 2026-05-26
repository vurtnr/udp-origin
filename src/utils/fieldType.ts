export const isNumType=(fieldType: string)=>{
    let numType = ["decimal","float","int","tinyint","double","bigint","numeric","timestamptz"];
    return numType.filter(item=>fieldType.startsWith(item)).length>0
  }

  export const isDateType=(fieldType: string)=>{
    let dateType = ["date","datetime","timestamp","timestamptz"];
    return dateType.filter(item=>fieldType.startsWith(item)).length>0
  }

  export const isStringType=(fieldType: string)=>{
    let stringType =  ["varchar","char","text","json","string","map","array","bpchar","_text","binary"];
    return stringType.filter(item=>fieldType.startsWith(item)).length>0
  }