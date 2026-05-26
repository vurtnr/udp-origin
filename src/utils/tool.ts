import { isHttp } from '@/utils/validate'
export const getSignAndIdx = (str: string) => {
    const regex = /^(.*?)@(.*)$/;
    const match = str.match(regex)
    if (match) {
        return {
            sign: match[1] || "",
            idx: match[2] || ""
        };
    } else {
        return { sign: "", idx: "" }
    }
}


