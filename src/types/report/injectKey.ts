import { InjectionKey, Ref } from 'vue';

export type SlideScale = Ref<any>;
export type SlideId = Ref<string>;

export const injectKeySlideScale: InjectionKey<SlideScale> = Symbol();
export const injectKeySlideId: InjectionKey<SlideId> = Symbol();
