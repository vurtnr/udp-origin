// useStorage.ts
import { ref } from "vue";
import mediator from "./mediator";
const createMediator = () => mediator.install({});
export const useStorage = (key: string) => {
  const string = ref(null);
  const sub = createMediator();
  if(!!sub.subscribe){
    sub.subscribe(key, (value:any) => string.value = value);
  }

  return string;
};
