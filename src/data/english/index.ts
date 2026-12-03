/**
 * 内置英语内容的统一入口。
 * 元数据（registry）随首页加载；词条内容按内容包动态 import，避免首屏加载全部数据。
 */
export {
  EN_PACKS,
  PACK_BY_ID,
  PACK_GROUPS,
  packLabel,
} from './registry'
export type { EnPack, PackModule } from './registry'
export {
  loadPack,
  loadPacks,
  loadAllPacks,
  searchBuiltin,
} from './store'
export type { SearchHit } from './store'
export { PACK_ISSUES, getLoadedPack } from './packCore'
