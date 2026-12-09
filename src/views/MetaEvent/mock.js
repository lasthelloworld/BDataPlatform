/* 元事件管理 — mock 数据
 *
 * 核心模型（无「事件标准版本 / 契约版本」概念）：
 *   产品组 → 产品品类
 *     ├── 品类点位库（字典层，纯目录）
 *     │     只维护「品类下有哪些点位、它们的定义是什么」，不记录任何产品版本区间。
 *     │     品类点位库永远是最全的一份结构：事件标准要新增点位，必须先在品类点位库中登记。
 *     ├── 产品事件标准（契约层，场景级，身份稳定、无版本号）
 *     │     ├── 场景名称 + 适用范围（产品清单）
 *     │     └── 引用清单 refs：每条引用 = { 点位标识, ranges: [{ productId, from, to }] }
 *     │           生效区间只打在「标准对该点位的引用」上——
 *     │           「哪个产品的哪个版本用到它」属于契约事实，字典层只有定义、不存在版本差异。
 *     └── 变更追溯统一用「产品版本 + 变更内容」表述（产品版本 + 引用 ranges）。
 */

import { reactive } from 'vue'

/* ====== 事件组织结构树（产品组→品类→主题域） ====== */
export const orgTreeData = reactive([
  {
    key: 'group_hope',
    title: '产品二组',
    type: 'group',
    businessType: 'IAA',
    children: [
      {
        key: 'cat_tool',
        title: '工具品类',
        type: 'category',
        children: [
          { key: 'domain_dau', title: '用户活跃', type: 'domain' },
          { key: 'domain_ad', title: '广告变现', type: 'domain' },
          { key: 'domain_retention', title: '留存分析', type: 'domain' }
        ]
      },
      {
        key: 'cat_drama',
        title: '短剧品类',
        type: 'category',
        children: [
          { key: 'domain_play', title: '播放互动', type: 'domain' },
          { key: 'domain_pay', title: '付费转化', type: 'domain' }
        ]
      }
    ]
  },
  {
    key: 'group_star',
    title: 'IAP-重庆',
    type: 'group',
    businessType: 'IAP',
    children: [
      {
        key: 'cat_game',
        title: '游戏品类',
        type: 'category',
        children: [
          { key: 'domain_game_dau', title: '用户活跃', type: 'domain' },
          { key: 'domain_game_iap', title: '内购分析', type: 'domain' }
        ]
      }
    ]
  }
])

/* ====== 产品列表（挂载于品类下） ====== */
export const products = [
  { id: 'prod_recover', name: 'Photo Recover', groupId: 'group_hope', categoryId: 'cat_tool', versions: ['v1.0.0', 'v1.1.0', 'v2.0.0'] },
  { id: 'prod_clean', name: 'Phone Clean', groupId: 'group_hope', categoryId: 'cat_tool', versions: ['v1.2.0', 'v1.3.0'] },
  { id: 'prod_onedrama', name: 'OneDrama', groupId: 'group_hope', categoryId: 'cat_drama', versions: ['v3.0.0', 'v3.1.0'] },
  { id: 'prod_puzzle', name: 'Puzzle Master', groupId: 'group_star', categoryId: 'cat_game', versions: ['v2.0.0'] }
]

/* ====== 产品版本
 *   系统里只有「产品 - 产品版本」两级，不存在额外的「变更点」概念，
 *   因此引用区间直接用产品版本号书写（见各事件标准的 ranges）。
 *   区间已带 productId，同名版本号（不同产品下的 v1.0.0）不会产生歧义。
 *   【注意】这是「产品版本」维度，不存在任何「事件标准版本 / 契约版本」。 ====== */

/* 产品 key → 名称 */
export const productNameMap = products.reduce((m, p) => { m[p.id] = p.name; return m }, {})

/* 取某产品的产品版本列表（数组顺序即版本先后） */
export const getProductVersions = (productId) => (products.find(p => p.id === productId) || {}).versions || []

/* 单个生效区间 → 展示文本（起点版本含、终点版本不含），带产品名以消除同名版本号歧义 */
export const formatRange = (r) => {
  if (!r || !r.from) return '—'
  const prefix = productNameMap[r.productId] ? `${productNameMap[r.productId]} ` : ''
  return r.to ? `${prefix}${r.from} ~ ${r.to} 前` : `${prefix}${r.from} ~ 至今`
}

/* 多段生效区间 → 展示文本 */
export const formatRanges = (ranges) => {
  if (!ranges || !ranges.length) return '—'
  return ranges.map(formatRange).join('；')
}

/* 引用区间 → 按产品的版本摘要：[{ product, text }]，按版本先后排序 */
export const refVersionTags = (ranges) => (ranges || [])
  .filter(r => r && r.from)
  .slice()
  .sort((a, b) => {
    const va = getProductVersions(a.productId)
    const vb = getProductVersions(b.productId)
    return va.indexOf(a.from) - vb.indexOf(b.from)
  })
  .map(r => ({
    product: productNameMap[r.productId] || r.productId,
    text: r.to ? `${r.from} ~ ${r.to} 前` : `${r.from} ~ 至今`
  }))

/* 引用区间的书写糖：productId 明确归属产品，消除同名版本号歧义。
 * 每个 segment 自带 op/remark/opAt，形成拉链表：closed segment（to!=null）为不可变历史，active segment（to===null）为当前生效。 */
const r = (productId, from, to = null, meta = { op: '引用', remark: '首次引用', opAt: '2026-10-01 09:00' }) => ({ productId, from, to, ...meta })
/* 常用「全量」区间片段：该标准覆盖的每个产品各取自身起点 ~ 至今 */
const rangeToolFull = () => [r('prod_recover', 'v1.0.0'), r('prod_clean', 'v1.2.0')]
const rangeDramaFull = () => [r('prod_onedrama', 'v3.0.0')]
const rangeGameFull = () => [r('prod_puzzle', 'v2.0.0')]
const rangeRecoverFull = () => [r('prod_recover', 'v1.0.0')]

/* ====== 产品事件标准（契约层：场景级交付契约，身份稳定、无版本号）
 *   refs 只写「引用哪些点位 + 该点位在产品版本上的生效区间」，
 *   点位自身的定义（名称/属性绑定/描述）全部来自品类点位库，本层不重复维护。
 *   若某标准确需定制点位定义，应先在品类点位库登记，再在本标准引用上叠加定制（快照）。 ====== */
export const eventStandards = [
  {
    id: 'std_tool_full',
    code: 'STD-TOOL-REC_CLEAN',
    name: 'STD-工具品类-清理恢复类产品',
    remark: 'Photo Recover + Phone Clean 共用的完整事件上报模板；各点位的版本差异由引用区间表达（v1.1.0 增 revenue/placement 并订正 type→param1、utm_channel→channel、COUNTRY_TOOL→COUNTRY_TOOL_V2；v2.0.0 订正 sid→session_id）',
    group: 'group_hope',
    category: 'cat_tool',
    products: ['prod_recover', 'prod_clean'],
    eventRefs: [
      { eventId: 'app_open', ranges: rangeToolFull() },
      { eventId: 'ad_impression', ranges: rangeToolFull() },
      { eventId: 'ad_click', ranges: [
        r('prod_recover', 'v1.0.0', 'v2.0.0', { op: '停用', remark: 'v2.0.0 起清理版不再上报点击事件', opAt: '2026-08-01 10:00' }),
        r('prod_clean', 'v1.2.0')
      ] },
      { eventId: 'page_view', ranges: [
        r('prod_recover', 'v1.0.0', 'v2.0.0', { op: '停用', remark: 'v2.0.0 起清理版不再上报页面浏览', opAt: '2026-08-01 10:00' }),
        r('prod_clean', 'v1.2.0')
      ] },
      { eventId: 'ad_revenue', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { eventId: 'ad_reward', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { eventId: 'ad_close', ranges: [r('prod_clean', 'v1.3.0')] },
      { eventId: '100681', ranges: rangeToolFull() }
    ],
    propRefs: [
      { propId: 'ep_ad_platform', ranges: rangeToolFull() },
      { propId: 'ep_country_code', ranges: rangeToolFull() },
      { propId: 'ep_channel', ranges: [
        r('prod_recover', 'v1.0.0', 'v1.1.0', { op: '停用', remark: 'v1.1.0 起改用 ep_channel_v2', opAt: '2026-06-01 09:00' }),
        r('prod_clean', 'v1.2.0')
      ] },
      { propId: 'ep_channel_v2', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { propId: 'ep_revenue', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { propId: 'ep_click_count', ranges: rangeToolFull() },
      { propId: 'ep_placement', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { propId: 'ep_session_id', ranges: [
        r('prod_recover', 'v1.0.0', 'v2.0.0', { op: '停用', remark: 'v2.0.0 起改用 ep_session_id_v2（sid 改名）', opAt: '2026-08-01 10:00' }),
        r('prod_clean', 'v1.2.0')
      ] },
      { propId: 'ep_session_id_v2', ranges: [r('prod_recover', 'v2.0.0'), r('prod_clean', 'v1.3.0')] },
      { propId: 'ep_type_100681', ranges: [
        r('prod_recover', 'v1.0.0', 'v1.1.0', { op: '停用', remark: 'v1.1.0 起改用 ep_param1_100681（type→param1）', opAt: '2026-06-01 09:00' })
      ] },
      { propId: 'ep_param1_100681', ranges: [r('prod_recover', 'v1.1.0')] }
    ],
    codeSetRefs: [
      { codeSetId: 'cs_1', ranges: rangeToolFull() },
      { codeSetId: 'cs_2', ranges: rangeToolFull() },
      { codeSetId: 'cs_3', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { codeSetId: 'cs_9', ranges: [
        r('prod_recover', 'v1.0.0', 'v1.1.0', { op: '停用', remark: 'v1.1.0 起改用 cs_11（COUNTRY_TOOL→COUNTRY_TOOL_V2）', opAt: '2026-06-01 09:00' })
      ] },
      { codeSetId: 'cs_11', ranges: [r('prod_recover', 'v1.1.0'), r('prod_clean', 'v1.2.0')] },
      { codeSetId: 'cs_10', ranges: rangeToolFull() },
      { codeSetId: 'cs_8', ranges: rangeToolFull() }
    ],
    creator: '张三',
    createdAt: '2026-03-01 09:00'
  },
  {
    id: 'std_drama_full',
    code: 'STD-DRAMA-ONEDRAMA',
    name: 'STD-短剧品类-OneDrama',
    remark: 'OneDrama 短剧播放/分享/订阅付费完整事件模板；v3.1.0 增 stay_duration/progress 并弃用 sub_type_v2',
    group: 'group_hope',
    category: 'cat_drama',
    products: ['prod_onedrama'],
    eventRefs: [
      { eventId: 'install', ranges: rangeDramaFull() },
      { eventId: 'app_open', ranges: rangeDramaFull() },
      { eventId: 'episode_show', ranges: rangeDramaFull() },
      { eventId: 'episode_play', ranges: rangeDramaFull() },
      { eventId: 'episode_click_pay', ranges: rangeDramaFull() },
      { eventId: 'episode_share', ranges: [r('prod_onedrama', 'v3.1.0')] },
      { eventId: 'subscribe_success', ranges: [
        r('prod_onedrama', 'v3.0.0', 'v3.1.0', { op: '停用', remark: 'v3.1.0 起弃用订阅成功事件（商业模式调整）', opAt: '2026-09-01 11:00' })
      ] },
      { eventId: 'ad_impression', ranges: rangeDramaFull() }
    ],
    propRefs: [
      { propId: 'ep_country_drama', ranges: rangeDramaFull() },
      { propId: 'ep_session_drama', ranges: rangeDramaFull() },
      { propId: 'ep_pay_amount_drama', ranges: rangeDramaFull() },
      { propId: 'ep_event_status', ranges: rangeDramaFull() },
      { propId: 'ep_sub_type', ranges: [
        r('prod_onedrama', 'v3.0.0', 'v3.1.0', { op: '停用', remark: 'v3.1.0 起弃用 sub_type_v2 枚举值', opAt: '2026-09-01 11:00' })
      ] },
      { propId: 'ep_is_first', ranges: rangeDramaFull() },
      { propId: 'ep_content_id', ranges: rangeDramaFull() },
      { propId: 'ep_watch_progress', ranges: [r('prod_onedrama', 'v3.1.0')] },
      { propId: 'ep_duration', ranges: [r('prod_onedrama', 'v3.1.0')] }
    ],
    codeSetRefs: [
      { codeSetId: 'cs_4', ranges: rangeDramaFull() },
      { codeSetId: 'cs_5', ranges: rangeDramaFull() },
      { codeSetId: 'cs_12', ranges: rangeDramaFull() },
      { codeSetId: 'cs_13', ranges: [
        r('prod_onedrama', 'v3.0.0', 'v3.1.0', { op: '停用', remark: 'v3.1.0 起停用 sub_type_v2 编码集', opAt: '2026-09-01 11:00' })
      ] },
      { codeSetId: 'cs_15', ranges: rangeDramaFull() },
      { codeSetId: 'cs_8', ranges: rangeDramaFull() }
    ],
    creator: '王五',
    createdAt: '2026-05-08 11:20'
  },
  {
    id: 'std_game_full',
    code: 'STD-GAME-PUZZLE',
    name: 'STD-游戏品类-PuzzleMaster',
    remark: 'Puzzle Master 游戏内购与广告激励完整事件模板（v2.0.0 首次发布）',
    group: 'group_star',
    category: 'cat_game',
    products: ['prod_puzzle'],
    eventRefs: [
      { eventId: 'install', ranges: rangeGameFull() },
      { eventId: 'app_open', ranges: rangeGameFull() },
      { eventId: 'iap_purchase', ranges: rangeGameFull() },
      { eventId: 'iap_restore', ranges: rangeGameFull() },
      { eventId: 'ad_reward', ranges: rangeGameFull() }
    ],
    propRefs: [
      { propId: 'ep_session_id_game', ranges: rangeGameFull() },
      { propId: 'ep_ep_level', ranges: rangeGameFull() },
      { propId: 'ep_pay_amount', ranges: rangeGameFull() },
      { propId: 'ep_country_game', ranges: rangeGameFull() },
      { propId: 'ep_channel_game', ranges: rangeGameFull() },
      { propId: 'ep_is_first_game', ranges: rangeGameFull() }
    ],
    codeSetRefs: [
      { codeSetId: 'cs_6', ranges: rangeGameFull() },
      { codeSetId: 'cs_7', ranges: rangeGameFull() },
      { codeSetId: 'cs_14', ranges: rangeGameFull() },
      { codeSetId: 'cs_1', ranges: rangeGameFull() }
    ],
    creator: '张三',
    createdAt: '2026-09-10 16:00'
  },
  {
    id: 'std_recover_custom',
    code: 'STD-PROD_RECOVER-CUSTOM',
    name: 'STD-PhotoRecover-独立埋点模板（示例）',
    remark: 'Photo Recover 的独立事件模板示例——专有的恢复流程事件已在品类点位库登记后，由本标准单独引用；引用区间表达其自 v2.0.0 起生效',
    group: 'group_hope',
    category: 'cat_tool',
    products: ['prod_recover'],
    eventRefs: [
      { eventId: 'app_open', ranges: rangeRecoverFull() },
      { eventId: 'ad_impression', ranges: rangeRecoverFull() },
      { eventId: '100681', ranges: rangeRecoverFull() },
      { eventId: 'prd_flow_start', ranges: [r('prod_recover', 'v2.0.0')] },
      { eventId: 'prd_flow_complete', ranges: [r('prod_recover', 'v2.0.0')] }
    ],
    propRefs: [
      { propId: 'ep_ad_platform', ranges: rangeRecoverFull() },
      { propId: 'ep_country_code', ranges: rangeRecoverFull() },
      { propId: 'ep_channel_v2', ranges: [r('prod_recover', 'v1.1.0')] },
      { propId: 'ep_param1_100681', ranges: [r('prod_recover', 'v1.1.0')] },
      { propId: 'ep_session_id', ranges: [
        r('prod_recover', 'v1.0.0', 'v2.0.0', { op: '停用', remark: 'v2.0.0 起改用 ep_session_id_v2', opAt: '2026-08-01 10:00' })
      ] },
      { propId: 'ep_session_id_v2', ranges: [r('prod_recover', 'v2.0.0')] },
      { propId: 'ep_revenue', ranges: [r('prod_recover', 'v1.1.0')] }
    ],
    codeSetRefs: [
      { codeSetId: 'cs_1', ranges: rangeRecoverFull() },
      { codeSetId: 'cs_11', ranges: [r('prod_recover', 'v1.1.0')] },
      { codeSetId: 'cs_10', ranges: rangeRecoverFull() }
    ],
    creator: '李四',
    createdAt: '2026-10-15 14:30'
  }
]

/* ====== 编码集分类树（二级，仅作展示分组） ====== */
export const codeSetCategories = [
  {
    key: 'cat_iaa',
    title: 'IAA 广告变现',
    children: [
      { key: 'cat_ad_platform', title: '广告平台' },
      { key: 'cat_ad_format', title: '广告样式' },
      { key: 'cat_ad_placement', title: '广告位类型' }
    ]
  },
  { key: 'cat_iap', title: 'IAP 内购', children: [{ key: 'cat_iap_type', title: '内购类型' }, { key: 'cat_pay_method', title: '支付方式' }] },
  { key: 'cat_traffic', title: '投放获客', children: [{ key: 'cat_channel', title: '投放渠道' }, { key: 'cat_country', title: '国家地区' }] },
  { key: 'cat_common', title: '通用枚举' }
]

/* ====== 品类点位库 · 编码集（字典层，纯目录：无生效区间、无产品标记） ====== */
export const codeSets = [
  {
    id: 'cs_1', code: 'AD_PLATFORM', name: '广告平台枚举', categoryId: 'cat_ad_platform',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'int', type: 'common', creator: '管理员', createdAt: '2026-08-15 10:00:00',
    description: '常用广告 SDK 平台标识',
    values: [
      { id: 'cv_1', key: 'admob', value: '1', desc: 'Google AdMob' },
      { id: 'cv_2', key: 'meta', value: '2', desc: 'Meta Audience Network' },
      { id: 'cv_3', key: 'applovin', value: '3', desc: 'AppLovin MAX' },
      { id: 'cv_4', key: 'unity', value: '4', desc: 'Unity Ads' },
      { id: 'cv_5', key: 'ironsource', value: '5', desc: 'ironSource' }
    ]
  },
  {
    id: 'cs_2', code: 'AD_FORMAT', name: '广告样式枚举', categoryId: 'cat_ad_format',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'int', type: 'common', creator: '管理员', createdAt: '2026-08-16 11:30:00',
    description: '广告展示样式类型',
    values: [
      { id: 'cv_6', key: 'interstitial', value: '1', desc: '插屏广告' },
      { id: 'cv_7', key: 'reward', value: '2', desc: '激励视频' },
      { id: 'cv_8', key: 'native', value: '3', desc: '原生广告' },
      { id: 'cv_9', key: 'banner', value: '4', desc: '横幅广告' },
      { id: 'cv_10', key: 'appopen', value: '5', desc: '开屏广告' }
    ]
  },
  {
    id: 'cs_3', code: 'AD_PLACEMENT', name: '广告位类型', categoryId: 'cat_ad_placement',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'string', type: 'common', creator: '张三', createdAt: '2026-08-20 14:00:00',
    description: '广告位位置标识',
    values: [
      { id: 'cv_11', key: 'home_banner', value: '101', desc: '首页底部横幅' },
      { id: 'cv_12', key: 'interstitial_level', value: '102', desc: '关卡结束插屏' },
      { id: 'cv_13', key: 'reward_double', value: '103', desc: '翻倍激励' },
      { id: 'cv_14', key: 'native_feed', value: '104', desc: '信息流原生' }
    ]
  },
  {
    id: 'cs_4', code: 'IAP_TYPE', name: '内购类型枚举', categoryId: 'cat_iap_type',
    group: 'group_hope', category: 'cat_drama',
    dataType: 'int', type: 'common', creator: '管理员', createdAt: '2026-08-22 09:00:00',
    description: 'IAP 商品类型',
    values: [
      { id: 'cv_15', key: 'consumable', value: '1', desc: '消耗型（金币/钻石）' },
      { id: 'cv_16', key: 'non_consumable', value: '2', desc: '非消耗型（去广告）' },
      { id: 'cv_17', key: 'subscription', value: '3', desc: '订阅型（VIP）' }
    ]
  },
  {
    id: 'cs_5', code: 'PAY_METHOD', name: '支付方式枚举', categoryId: 'cat_pay_method',
    group: 'group_hope', category: 'cat_drama',
    dataType: 'int', type: 'common', creator: '李四', createdAt: '2026-09-01 16:20:00',
    description: '用户支付渠道',
    values: [
      { id: 'cv_18', key: 'google_play', value: '1', desc: 'Google Play' },
      { id: 'cv_19', key: 'apple_iap', value: '2', desc: 'Apple IAP' },
      { id: 'cv_20', key: 'stripe', value: '3', desc: 'Stripe' },
      { id: 'cv_21', key: 'paypal', value: '4', desc: 'PayPal' }
    ]
  },
  {
    id: 'cs_6', code: 'TRAFFIC_CHANNEL', name: '投放渠道枚举', categoryId: 'cat_channel',
    group: 'group_star', category: 'cat_game',
    dataType: 'int', type: 'custom', creator: '张三', createdAt: '2026-09-05 10:00:00',
    description: '买量投放平台',
    values: [
      { id: 'cv_22', key: 'google_ads', value: '1', desc: 'Google Ads' },
      { id: 'cv_23', key: 'meta_ads', value: '2', desc: 'Meta Ads' },
      { id: 'cv_24', key: 'tiktok_ads', value: '3', desc: 'TikTok Ads' },
      { id: 'cv_25', key: 'applovin_ads', value: '4', desc: 'AppLovin' }
    ]
  },
  {
    id: 'cs_7', code: 'COUNTRY_CODE', name: '国家地区枚举', categoryId: 'cat_country',
    group: 'group_star', category: 'cat_game',
    dataType: 'string', type: 'custom', creator: '管理员', createdAt: '2026-09-10 14:30:00',
    description: '投放国家与地区',
    values: [
      { id: 'cv_26', key: 'US', value: '840', desc: '美国' },
      { id: 'cv_27', key: 'BR', value: '076', desc: '巴西' },
      { id: 'cv_28', key: 'IN', value: '356', desc: '印度' },
      { id: 'cv_29', key: 'ID', value: '360', desc: '印度尼西亚' },
      { id: 'cv_30', key: 'TH', value: '764', desc: '泰国' },
      { id: 'cv_31', key: 'VN', value: '704', desc: '越南' }
    ]
  },
  {
    id: 'cs_8', code: 'EVENT_STATUS', name: '事件状态码', categoryId: 'cat_common',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'int', type: 'common', creator: '管理员', createdAt: '2026-09-12 08:00:00',
    description: '通用事件触发结果',
    values: [
      { id: 'cv_32', key: 'success', value: '1', desc: '成功' },
      { id: 'cv_33', key: 'fail', value: '0', desc: '失败' },
      { id: 'cv_34', key: 'timeout', value: '-1', desc: '超时' }
    ]
  },
  {
    id: 'cs_9', code: 'COUNTRY_TOOL', name: '工具品类-国家枚举', formLabel: '基准形态', categoryId: 'cat_country',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'string', type: 'common', creator: '管理员', createdAt: '2026-06-10 10:00:00',
    description: 'COUNTRY_TOOL 的基准形态（含 JP）；v1.2.0 起由 V2 形态接替',
    values: [
      { id: 'cv_35', key: 'US', value: '840', desc: '美国' },
      { id: 'cv_36', key: 'JP', value: '392', desc: '日本' },
      { id: 'cv_37', key: 'KR', value: '410', desc: '韩国' },
      { id: 'cv_38', key: 'CN', value: '156', desc: '中国' },
      { id: 'cv_39', key: 'BR', value: '076', desc: '巴西' }
    ]
  },
  {
    id: 'cs_10', code: 'CHANNEL_TOOL', name: '工具品类-投放渠道枚举', categoryId: 'cat_channel',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'int', type: 'common', creator: '张三', createdAt: '2026-06-15 11:00:00',
    description: '工具类产品买量渠道',
    values: [
      { id: 'cv_40', key: 'google_uac', value: '1', desc: 'Google UAC' },
      { id: 'cv_41', key: 'meta_uac', value: '2', desc: 'Meta UAC' },
      { id: 'cv_42', key: 'tiktok', value: '3', desc: 'TikTok' }
    ]
  },
  {
    id: 'cs_11', code: 'COUNTRY_TOOL', name: '工具品类-国家枚举', formLabel: 'V2 形态', categoryId: 'cat_country',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'string', type: 'custom', creator: '李四', createdAt: '2026-07-01 10:00:00',
    description: 'COUNTRY_TOOL 的 V2 形态（多了 IN、少了 JP），v1.2.0 起接替基准形态：同一编码下的另一条形态记录',
    values: [
      { id: 'cv_43', key: 'US', value: '840', desc: '美国' },
      { id: 'cv_44', key: 'KR', value: '410', desc: '韩国' },
      { id: 'cv_45', key: 'CN', value: '156', desc: '中国' },
      { id: 'cv_46', key: 'BR', value: '076', desc: '巴西' },
      { id: 'cv_47', key: 'IN', value: '356', desc: '印度' }
    ]
  },
  {
    id: 'cs_12', code: 'DRAMA_STATUS', name: '剧集播放状态', categoryId: 'cat_common',
    group: 'group_hope', category: 'cat_drama',
    dataType: 'int', type: 'custom', creator: '王五', createdAt: '2026-04-10 10:00:00',
    description: '剧集播放事件的触发结果',
    values: [
      { id: 'cv_48', key: 'success', value: '1', desc: '成功播放' },
      { id: 'cv_49', key: 'fail', value: '0', desc: '播放失败' }
    ]
  },
  {
    id: 'cs_13', code: 'SUB_TYPE', name: '订阅档位', categoryId: 'cat_iap_type',
    group: 'group_hope', category: 'cat_drama',
    dataType: 'int', type: 'custom', creator: '王五', createdAt: '2026-04-12 10:00:00',
    description: 'VIP 订阅档位枚举（v3.1.0 起停用）',
    values: [
      { id: 'cv_50', key: 'monthly', value: '1', desc: '月卡' },
      { id: 'cv_51', key: 'yearly', value: '2', desc: '年卡' }
    ]
  },
  {
    id: 'cs_14', code: 'PAY_METHOD_GAME', name: '游戏品类-支付方式', categoryId: 'cat_pay_method',
    group: 'group_star', category: 'cat_game',
    dataType: 'int', type: 'custom', creator: '张三', createdAt: '2026-09-01 10:00:00',
    description: '游戏内购支付渠道',
    values: [
      { id: 'cv_52', key: 'google_play', value: '1', desc: 'Google Play' },
      { id: 'cv_53', key: 'apple_iap', value: '2', desc: 'Apple IAP' },
      { id: 'cv_54', key: 'stripe', value: '3', desc: 'Stripe' }
    ]
  },
  {
    id: 'cs_15', code: 'COUNTRY_DRAMA', name: '短剧品类-国家枚举', categoryId: 'cat_country',
    group: 'group_hope', category: 'cat_drama',
    dataType: 'string', type: 'custom', creator: '王五', createdAt: '2026-04-11 10:00:00',
    description: '短剧品类覆盖国家',
    values: [
      { id: 'cv_55', key: 'US', value: '840', desc: '美国' },
      { id: 'cv_56', key: 'BR', value: '076', desc: '巴西' },
      { id: 'cv_57', key: 'MX', value: '484', desc: '墨西哥' }
    ]
  },
  {
    id: 'cs_16', code: 'NETWORK_TYPE', name: '网络类型枚举', categoryId: 'cat_network',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'string', type: 'common', creator: '张三', createdAt: '2026-10-18 10:00:00',
    description: '上报设备当前网络环境，用于网络维度分析',
    values: [
      { id: 'cv_60', key: 'WIFI', value: 'wifi', desc: '无线局域网' },
      { id: 'cv_61', key: 'CELL_4G', value: '4g', desc: '4G 蜂窝网络' },
      { id: 'cv_62', key: 'CELL_5G', value: '5g', desc: '5G 蜂窝网络' },
      { id: 'cv_63', key: 'ETHERNET', value: 'ethernet', desc: '有线网络' }
    ]
  },
  {
    id: 'cs_17', code: 'DEVICE_LEVEL', name: '设备档位枚举', categoryId: 'cat_device_level',
    group: 'group_hope', category: 'cat_tool',
    dataType: 'string', type: 'custom', creator: '李四', createdAt: '2026-10-19 14:00:00',
    description: '按设备性能划分档位，用于性能分级策略配置',
    values: [
      { id: 'cv_64', key: 'HIGH', value: 'high', desc: '高端机' },
      { id: 'cv_65', key: 'MID', value: 'mid', desc: '中端机' },
      { id: 'cv_66', key: 'LOW', value: 'low', desc: '低端机' }
    ]
  }
]

/* ====== 品类点位库 · 事件属性（字典层，纯目录）
 *   logicalId  = 逻辑身份（跨产品版本语义唯一，如 P_TYPE_100681）
 *   physicalKey= 物理标识（实际上报字段名）
 *   同一逻辑身份可对应多条物理标识（如 type / param1），
 *   但「哪条物理标识在哪个产品版本上生效」由事件标准的引用区间表达，字典层不做版本标注。 ====== */
export const eventProperties = [
  /* —— 工具品类 —— */
  { id: 'ep_ad_platform', logicalId: 'P_AD_PLATFORM', physicalKey: 'ad_platform', group: 'group_hope', category: 'cat_tool', displayName: '广告平台', dataType: 'list', type: 'common', codeSetId: 'cs_1', valueRange: '', remark: '广告 SDK 平台标识' },
  { id: 'ep_country_code', logicalId: 'P_COUNTRY_CODE', physicalKey: 'country_code', group: 'group_hope', category: 'cat_tool', displayName: '国家代码', dataType: 'list', type: 'common', codeSetId: 'cs_9', valueRange: '', remark: 'ISO 国家代码' },
  { id: 'ep_channel', logicalId: 'P_CHANNEL', physicalKey: 'utm_channel', group: 'group_hope', category: 'cat_tool', displayName: '获客渠道', dataType: 'list', type: 'common', codeSetId: 'cs_10', valueRange: '', remark: 'v1.2.0 起物理标识由 utm_channel 改为 channel' },
  { id: 'ep_channel_v2', logicalId: 'P_CHANNEL', physicalKey: 'channel', group: 'group_hope', category: 'cat_tool', displayName: '获客渠道', dataType: 'list', type: 'common', codeSetId: 'cs_10', valueRange: '', remark: 'v1.2.0 起接替 utm_channel 的物理标识；历史数据仍按 utm_channel 查询' },
  { id: 'ep_revenue', logicalId: 'P_REVENUE', physicalKey: 'revenue', group: 'group_hope', category: 'cat_tool', displayName: '收入金额', dataType: 'float', type: 'custom', codeSetId: '', valueRange: '0~999999.99', remark: '单位美元；v1.1.0 引入' },
  { id: 'ep_click_count', logicalId: 'P_CLICK_COUNT', physicalKey: 'click_count', group: 'group_hope', category: 'cat_tool', displayName: '点击次数', dataType: 'int', type: 'custom', codeSetId: '', valueRange: '0~100', remark: '当日累计点击' },
  { id: 'ep_placement', logicalId: 'P_PLACEMENT', physicalKey: 'placement', group: 'group_hope', category: 'cat_tool', displayName: '广告位', dataType: 'string', type: 'custom', codeSetId: '', valueRange: '', remark: '广告位标识符；v1.1.0 引入' },
  { id: 'ep_session_id', logicalId: 'P_SESSION_ID', physicalKey: 'sid', group: 'group_hope', category: 'cat_tool', displayName: '会话ID', dataType: 'string', type: 'custom', codeSetId: '', valueRange: 'UUID', remark: 'v1.3.0 起物理标识由 sid 改为 session_id' },
  { id: 'ep_session_id_v2', logicalId: 'P_SESSION_ID', physicalKey: 'session_id', group: 'group_hope', category: 'cat_tool', displayName: '会话ID', dataType: 'string', type: 'custom', codeSetId: '', valueRange: 'UUID', remark: 'v1.3.0 起接替 sid 的物理标识，带会话来源标识' },
  /* —— 通知栏点位 100681 的自定义参数：同版本订正示例（type → param1） —— */
  { id: 'ep_type_100681', logicalId: 'P_TYPE_100681', physicalKey: 'type', group: 'group_hope', category: 'cat_tool', displayName: '通知栏自定义参数', dataType: 'string', type: 'custom', codeSetId: '', valueRange: '', remark: 'v1.0.0 首次发布时引入；因与系统保留字段命名冲突，在同版本 v1.0.0 内订正为 param1，历史数据仍需按 type 查询' },
  { id: 'ep_param1_100681', logicalId: 'P_TYPE_100681', physicalKey: 'param1', group: 'group_hope', category: 'cat_tool', displayName: '通知栏自定义参数', dataType: 'string', type: 'custom', codeSetId: '', valueRange: '', remark: '同版本 v1.0.0 内由 type 订正而来的物理标识' },

  /* —— 短剧品类 —— */
  { id: 'ep_event_status', logicalId: 'P_EVENT_STATUS', physicalKey: 'status', group: 'group_hope', category: 'cat_drama', displayName: '事件状态', dataType: 'list', type: 'common', codeSetId: 'cs_12', valueRange: '', remark: '触发结果' },
  { id: 'ep_sub_type', logicalId: 'P_SUB_TYPE', physicalKey: 'sub_type_v2', group: 'group_hope', category: 'cat_drama', displayName: '订阅类型', dataType: 'list', type: 'common', codeSetId: 'cs_13', valueRange: '', remark: 'VIP 档位；v3.1.0 起停用' },
  { id: 'ep_is_first', logicalId: 'P_IS_FIRST', physicalKey: 'first_flag', group: 'group_hope', category: 'cat_drama', displayName: '是否首次', dataType: 'bool', type: 'custom', codeSetId: '', valueRange: 'true/false', remark: '首次触发标记' },
  { id: 'ep_content_id', logicalId: 'P_CONTENT_ID', physicalKey: 'drama_id', group: 'group_hope', category: 'cat_drama', displayName: '内容ID', dataType: 'string', type: 'custom', codeSetId: '', valueRange: '', remark: '短剧/剧集 ID' },
  { id: 'ep_watch_progress', logicalId: 'P_WATCH_PROGRESS', physicalKey: 'progress', group: 'group_hope', category: 'cat_drama', displayName: '观看进度', dataType: 'float', type: 'custom', codeSetId: '', valueRange: '0~100', remark: '百分比；v3.1.0 引入' },
  { id: 'ep_duration', logicalId: 'P_DURATION', physicalKey: 'stay_duration', group: 'group_hope', category: 'cat_drama', displayName: '停留时长', dataType: 'int', type: 'custom', codeSetId: '', valueRange: '0~86400', remark: '单位秒；v3.1.0 引入' },
  { id: 'ep_country_drama', logicalId: 'P_COUNTRY_CODE', physicalKey: 'country_code', group: 'group_hope', category: 'cat_drama', displayName: '国家代码', dataType: 'list', type: 'custom', codeSetId: 'cs_15', valueRange: '', remark: 'ISO 国家代码' },
  { id: 'ep_session_drama', logicalId: 'P_SESSION_ID', physicalKey: 'sid', group: 'group_hope', category: 'cat_drama', displayName: '会话ID', dataType: 'string', type: 'custom', codeSetId: '', valueRange: 'UUID', remark: '设备会话标识' },
  { id: 'ep_pay_amount_drama', logicalId: 'P_PAY_AMOUNT', physicalKey: 'pay_amt', group: 'group_hope', category: 'cat_drama', displayName: '支付金额', dataType: 'float', type: 'custom', codeSetId: '', valueRange: '0.01~9999.99', remark: '单笔支付金额' },

  /* —— 游戏品类 —— */
  { id: 'ep_session_id_game', logicalId: 'P_SESSION_ID', physicalKey: 'sid', group: 'group_star', category: 'cat_game', displayName: '会话ID', dataType: 'string', type: 'custom', codeSetId: '', valueRange: 'UUID', remark: '设备会话标识' },
  { id: 'ep_ep_level', logicalId: 'P_EP_LEVEL', physicalKey: 'user_level', group: 'group_star', category: 'cat_game', displayName: '用户等级', dataType: 'int', type: 'custom', codeSetId: '', valueRange: '1~5', remark: '用户等级' },
  { id: 'ep_pay_amount', logicalId: 'P_PAY_AMOUNT', physicalKey: 'pay_amt', group: 'group_star', category: 'cat_game', displayName: '支付金额', dataType: 'float', type: 'custom', codeSetId: '', valueRange: '0.01~9999.99', remark: '单笔支付金额' },
  { id: 'ep_country_game', logicalId: 'P_COUNTRY_CODE', physicalKey: 'country_code', group: 'group_star', category: 'cat_game', displayName: '国家代码', dataType: 'list', type: 'custom', codeSetId: 'cs_7', valueRange: '', remark: 'ISO 国家代码' },
  { id: 'ep_channel_game', logicalId: 'P_CHANNEL', physicalKey: 'channel', group: 'group_star', category: 'cat_game', displayName: '获客渠道', dataType: 'list', type: 'custom', codeSetId: 'cs_6', valueRange: '', remark: '用户来源渠道' },
  { id: 'ep_is_first_game', logicalId: 'P_IS_FIRST', physicalKey: 'first_flag', group: 'group_star', category: 'cat_game', displayName: '是否首次', dataType: 'bool', type: 'custom', codeSetId: '', valueRange: 'true/false', remark: '首次触发标记' }
]

/* ====== 品类点位库 · 元事件（字典层，纯目录：无生效区间、无草稿/发布状态、无产品标记） ====== */
export const events = [
  /* —— 工具品类 —— */
  {
    id: 'ev_1', eventId: 'app_open', name: '应用启动', type: 'common', businessType: 'IAA',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_dau', isAppEvent: true,
    description: '用户打开 App 时触发，用于统计 DAU 和应用内激活。按 UV 统计，设备状态为前台活跃。',
    boundProps: ['ep_session_id', 'ep_channel', 'ep_country_code']
  },
  {
    id: 'ev_9', eventId: 'ad_impression', name: '广告展示', type: 'common', businessType: 'IAA',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '广告成功渲染到屏幕时触发。',
    boundProps: ['ep_ad_platform', 'ep_country_code', 'ep_channel', 'ep_placement']
  },
  {
    id: 'ev_nb_100681', eventId: '100681', name: '通知栏展示', type: 'custom', businessType: 'IAA',
    platforms: ['Android'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '通知栏广告位展示时触发。自定义参数（逻辑身份 P_TYPE_100681）的物理标识在 v1.0.0 内由 type 订正为 param1。',
    boundProps: ['ep_type_100681', 'ep_param1_100681', 'ep_country_code']
  },
  {
    id: 'ev_2', eventId: 'ad_click', name: '广告点击', type: 'common', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '用户点击广告时触发，记录广告平台、广告位、渠道。按 PV 统计。v2.0.0 重构后停止采集。',
    boundProps: ['ep_ad_platform', 'ep_placement', 'ep_channel', 'ep_click_count']
  },
  {
    id: 'ev_10', eventId: 'page_view', name: '页面浏览', type: 'common', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_dau', isAppEvent: true,
    description: '用户浏览某个功能页面时触发。v2.0.0 重构后停止采集。',
    boundProps: ['ep_ad_platform', 'ep_country_code']
  },
  {
    id: 'ev_3', eventId: 'ad_revenue', name: '广告收入', type: 'common', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '广告展示产生收入时触发，记录平台、金额、广告位。按 PV 统计。',
    boundProps: ['ep_ad_platform', 'ep_revenue', 'ep_placement']
  },
  {
    id: 'ev_11', eventId: 'ad_reward', name: '广告激励发放', type: 'custom', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '用户完成激励视频观看并获得奖励时触发。',
    boundProps: ['ep_ad_platform', 'ep_country_code', 'ep_revenue']
  },
  {
    id: 'ev_12', eventId: 'ad_close', name: '广告关闭', type: 'custom', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_ad', isAppEvent: true,
    description: '用户主动或被动关闭广告时触发，用于计算跳出率。',
    boundProps: ['ep_ad_platform', 'ep_country_code']
  },
  {
    id: 'ev_prd_flow_start', eventId: 'prd_flow_start', name: '恢复流程开始', type: 'custom', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_dau', isAppEvent: true,
    description: 'Photo Recover 专有的恢复流程事件，已在品类点位库登记，由独立埋点模板（STD）单独引用。',
    boundProps: ['ep_session_id_v2', 'ep_country_code']
  },
  {
    id: 'ev_prd_flow_complete', eventId: 'prd_flow_complete', name: '恢复流程完成', type: 'custom', businessType: 'IAA',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_tool',
    domain: 'domain_dau', isAppEvent: true,
    description: 'Photo Recover 专有的恢复流程完成事件，已在品类点位库登记，由独立埋点模板（STD）单独引用。',
    boundProps: ['ep_session_id_v2', 'ep_revenue']
  },
  /* —— 短剧品类 —— */
  {
    id: 'ev_5', eventId: 'install', name: '应用安装', type: 'common', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: false,
    description: 'OneDrama 首次安装时触发，用于计算新增与归因。按 UV 统计。',
    boundProps: ['ep_session_drama', 'ep_country_drama']
  },
  {
    id: 'ev_6', eventId: 'app_open', name: '应用启动', type: 'common', businessType: 'IAP',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: true,
    description: '用户打开 OneDrama 时触发，用于统计播放侧 DAU。按 UV 统计。',
    boundProps: ['ep_session_drama', 'ep_country_drama']
  },
  {
    id: 'ev_18', eventId: 'ad_impression', name: '广告展示', type: 'common', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: true,
    description: '短剧播放页广告成功展示时触发。',
    boundProps: ['ep_country_drama']
  },
  {
    id: 'ev_13', eventId: 'episode_show', name: '剧集曝光', type: 'common', businessType: 'IAP',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: true,
    description: '剧集卡片在推荐位曝光时触发。',
    boundProps: ['ep_content_id', 'ep_country_drama']
  },
  {
    id: 'ev_14', eventId: 'episode_play', name: '剧集播放', type: 'common', businessType: 'IAP',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: true,
    description: '剧集正式开始播放。',
    boundProps: ['ep_content_id', 'ep_watch_progress', 'ep_duration', 'ep_is_first']
  },
  {
    id: 'ev_15', eventId: 'episode_click_pay', name: '剧集点击付费', type: 'custom', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_pay', isAppEvent: true,
    description: '用户在剧集播放过程中点击付费解锁按钮。',
    boundProps: ['ep_content_id', 'ep_sub_type', 'ep_event_status']
  },
  {
    id: 'ev_16', eventId: 'episode_share', name: '剧集分享', type: 'custom', businessType: 'IAP',
    platforms: ['Android', 'iOS', 'Web'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_play', isAppEvent: true,
    description: '用户分享剧集给好友或社交平台。v3.1.0 新增。',
    boundProps: ['ep_content_id', 'ep_country_drama']
  },
  {
    id: 'ev_4', eventId: 'subscribe_success', name: '订阅成功', type: 'custom', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_hope', category: 'cat_drama',
    domain: 'domain_pay', isAppEvent: true,
    description: '用户完成 VIP 订阅支付时触发，记录订阅类型、金额、是否首次。按 UV 统计。',
    boundProps: ['ep_sub_type', 'ep_pay_amount_drama', 'ep_is_first', 'ep_country_drama', 'ep_session_drama']
  },
  /* —— 游戏品类 —— */
  {
    id: 'ev_19', eventId: 'app_open', name: '应用启动', type: 'common', businessType: '网赚',
    platforms: ['Android', 'iOS'], group: 'group_star', category: 'cat_game',
    domain: 'domain_game_dau', isAppEvent: true,
    description: '用户打开 Puzzle Master 时触发，用于统计游戏 DAU。按 UV 统计。',
    boundProps: ['ep_session_id_game', 'ep_country_game']
  },
  {
    id: 'ev_20', eventId: 'ad_reward', name: '广告激励发放', type: 'custom', businessType: '网赚',
    platforms: ['Android', 'iOS'], group: 'group_star', category: 'cat_game',
    domain: 'domain_game_iap', isAppEvent: true,
    description: '用户完成激励视频观看并获得游戏奖励时触发。',
    boundProps: ['ep_country_game', 'ep_session_id_game']
  },
  {
    id: 'ev_7', eventId: 'install', name: '应用安装', type: 'common', businessType: '网赚',
    platforms: ['Android', 'iOS'], group: 'group_star', category: 'cat_game',
    domain: 'domain_game_dau', isAppEvent: false,
    description: '用户首次安装 App 时触发，用于计算新增和归因。按 UV 统计。',
    boundProps: ['ep_channel_game', 'ep_country_game', 'ep_session_id_game']
  },
  {
    id: 'ev_8', eventId: 'iap_purchase', name: '内购完成', type: 'custom', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_star', category: 'cat_game',
    domain: 'domain_game_iap', isAppEvent: true,
    description: '用户完成游戏内购支付时触发，记录金额、是否首次。按 UV 统计。',
    boundProps: ['ep_pay_amount', 'ep_is_first_game', 'ep_country_game', 'ep_session_id_game']
  },
  {
    id: 'ev_17', eventId: 'iap_restore', name: '内购恢复', type: 'custom', businessType: 'IAP',
    platforms: ['Android', 'iOS'], group: 'group_star', category: 'cat_game',
    domain: 'domain_game_iap', isAppEvent: true,
    description: '用户换机后恢复原有内购内容。',
    boundProps: ['ep_pay_amount', 'ep_session_id_game']
  }
]

/* ====== 事件标准（契约层）引用相关的辅助方法 ====== */

/* 三类引用的字段名映射：refs 数组字段 / 引用对象里的「品类点位库记录 id」字段
 * 点位库记录 id 而非物理标识：同一属性编码 / 唯一编码下可存在多条形态记录，需精确引用到记录。 */
const REFS_FIELD = { event: 'eventRefs', prop: 'propRefs', codeSet: 'codeSetRefs' }
const REF_KEY = { event: 'eventId', prop: 'propId', codeSet: 'codeSetId' }

/* 某点位库条目被哪些事件标准引用、覆盖哪些产品——用于编辑时的「全局修改」影响面提示 */
export const getRefUsage = (kind, key, category) => {
  const field = REFS_FIELD[kind]
  const keyField = REF_KEY[kind]
  const standards = []
  const products = new Set()
  eventStandards.forEach((s) => {
    if (category && s.category !== category) return
    const hit = (s[field] || []).find(x => x[keyField] === key)
    if (!hit) return
    standards.push(s)
    ;(s.products || []).forEach(pid => products.add(pid))
  })
  return { standards, products: [...products] }
}

/* 引用是否已「停用」：所有生效区间都已收口终点（to 非空），表示该标准不再引用该点位 */
export const isRefStopped = (ranges) => !!(ranges && ranges.length) && ranges.every(r => !!r.to)

/* ====== 版本化结构解析（产品 + 产品版本） ======
 * 字典只保留「当前定义」，产品版本差异由引用区间 + 值域增删表达。
 * 所有版本比较一律走 versions.indexOf，避免 v1.10.0 与 v1.9.0 的字符串误判。 */

/* 主题域 key → 名称（一览表的「分类」列） */
export const domainNameMap = (() => {
  const map = {}
  orgTreeData.forEach((group) => {
    (group.children || []).forEach((category) => {
      (category.children || []).forEach((domain) => { map[domain.key] = domain.title })
    })
  })
  return map
})()

/* 某个区间是否覆盖目标产品版本 */
export const isVersionInRange = (range, productId, version) => {
  if (!range || range.productId !== productId) return false
  const versions = getProductVersions(productId)
  const versionIndex = versions.indexOf(version)
  const fromIndex = versions.indexOf(range.from)
  const toIndex = range.to ? versions.indexOf(range.to) : versions.length
  return versionIndex >= 0 && fromIndex >= 0 && versionIndex >= fromIndex &&
    (range.to ? toIndex > versionIndex : true)
}

/* 一组区间中是否存在覆盖目标产品版本的段 */
export const isRefActive = (ranges, productId, version) =>
  (ranges || []).some(range => isVersionInRange(range, productId, version))

/* 尚未被任何产品版本引用的点位 */
export const isRefEmpty = (ranges) => !ranges || !ranges.length

/* 编码集值域的版本增删：从 from 起 add，并移除 remove 中的值 id */
export const codeSetValueDeltas = [
  { codeSetId: 'cs_1', productId: 'prod_recover', from: 'v1.1.0', to: null, add: [{ id: 'cv_67', key: 'mintegral', value: '6', desc: 'Mintegral' }], remove: [] },
  { codeSetId: 'cs_1', productId: 'prod_recover', from: 'v2.0.0', to: null, add: [], remove: ['cv_5'] },
  { codeSetId: 'cs_2', productId: 'prod_clean', from: 'v1.3.0', to: null, add: [{ id: 'cv_68', key: 'splash', value: '6', desc: '开屏插播' }], remove: [] },
  { codeSetId: 'cs_10', productId: 'prod_clean', from: 'v1.3.0', to: null, add: [{ id: 'cv_69', key: 'applovin', value: '4', desc: 'AppLovin' }], remove: [] }
]

/* 解析某产品某版本下的编码集值域 */
export const resolveCodeSetValues = (codeSet, productId, version) => {
  if (!codeSet) return []
  let values = (codeSet.values || []).map(v => ({ ...v }))
  codeSetValueDeltas
    .filter(d => d.codeSetId === codeSet.id && d.productId === productId && isVersionInRange(d, productId, version))
    .forEach((delta) => {
      values = values.filter(v => !(delta.remove || []).includes(v.id))
      ;(delta.add || []).forEach((v) => {
        if (!values.some(x => x.id === v.id)) values.push({ ...v })
      })
    })
  return values
}

/* 某品类下的产品（品类即产品归属） */
export const getCategoryProducts = (categoryId) => products.filter(p => p.categoryId === categoryId)

/* 品类范围：把该品类下所有事件标准的点位合并成一份「品类全量点位」视图。
 * 未引用到任何产品的点位保留 ranges=[]，用于统一维护入口。
 * categoryIds 支持多品类（产品组级视图），此时 category 为 null、categories 为数组。 */
const buildScope = (groupId, categoryIds, scopeId, scopeName) => {
  const standards = eventStandards.filter(s => s.group === groupId && categoryIds.includes(s.category))
  const mergeRefs = (field, keyField, dictList) => {
    const map = new Map()
    standards.forEach((standard) => {
      (standard[field] || []).forEach((ref) => {
        if (!map.has(ref[keyField])) map.set(ref[keyField], { [keyField]: ref[keyField], ranges: [] })
        const target = map.get(ref[keyField])
        ;(ref.ranges || []).forEach((range) => {
          const duplicated = target.ranges.some(x =>
            x.productId === range.productId && x.from === range.from && x.to === range.to)
          if (!duplicated) target.ranges.push({ ...range })
        })
      })
    })
    dictList
      .filter(item => categoryIds.includes(item.category))
      .forEach((item) => {
        if (!map.has(item.eventId || item.id)) map.set(item.eventId || item.id, { [keyField]: item.eventId || item.id, ranges: [] })
      })
    return [...map.values()]
  }
  return {
    id: scopeId,
    code: `SCOPE-${scopeId}`,
    name: scopeName,
    group: groupId,
    category: categoryIds.length === 1 ? categoryIds[0] : null,
    categories: [...categoryIds],
    products: products.filter(p => categoryIds.includes(p.categoryId)).map(p => p.id),
    eventRefs: mergeRefs('eventRefs', 'eventId', events),
    propRefs: mergeRefs('propRefs', 'propId', eventProperties),
    codeSetRefs: mergeRefs('codeSetRefs', 'codeSetId', codeSets)
  }
}

export const getCategoryScope = (groupId, categoryId) =>
  buildScope(groupId, [categoryId], categoryId, '品类全量点位')

/* 产品组范围：合并该产品组下全部品类的点位，用于公共树选中「产品组」节点 */
export const getGroupScope = (groupId) => {
  const group = orgTreeData.find(g => g.key === groupId)
  const categoryIds = (group?.children || []).map(c => c.key)
  return buildScope(groupId, categoryIds, `group_${groupId}`, '产品组全量点位')
}

/* ====== 一览表（Excel 结构）行数据 ======
 * 返回 [{ category, eventId, eventName, eventRemark, change, props: [{...}] }]
 * change: '' | added | modified | removed */
export const buildStructureRows = (standard, productId, version) => {
  if (!standard || !productId || !version) return []
  const cats = standard.categories || (standard.category ? [standard.category] : [])
  const dictEvents = events.filter(e => cats.includes(e.category))
  const dictProps = eventProperties.filter(p => cats.includes(p.category))
  const dictCodeSets = codeSets.filter(c => cats.includes(c.category))

  const build = (pid, ver) => {
    const eventRefs = (standard.eventRefs || []).filter(ref => isRefActive(ref.ranges, pid, ver))
    return eventRefs.map((ref) => {
      const event = dictEvents.find(e => e.eventId === ref.eventId)
      if (!event) return null
      const eventDef = { ...event, ...(getDefVersion('event', event.id, pid, ver)?.payload || {}) }
      const props = (event.boundProps || [])
        .map((propId) => {
          const propRef = (standard.propRefs || []).find(x => x.propId === propId)
          if (!propRef || !isRefActive(propRef.ranges, pid, ver)) return null
          const prop = dictProps.find(p => p.id === propId)
          if (!prop) return null
          const propDef = { ...prop, ...(getDefVersion('prop', prop.id, pid, ver)?.payload || {}) }
          const codeSet = dictCodeSets.find(c => c.id === prop.codeSetId)
          const codeSetDef = codeSet
            ? { ...codeSet, ...(getDefVersion('codeSet', codeSet.id, pid, ver)?.payload || {}) }
            : null
          return {
            propId: prop.id,
            physicalKey: propDef.physicalKey,
            propName: propDef.displayName,
            dataType: propDef.dataType,
            codeSetId: codeSetDef ? codeSetDef.id : '',
            codeSetName: codeSetDef ? codeSetDef.name : '',
            values: codeSetDef ? resolveCodeSetValues(codeSetDef, pid, ver) : [],
            valueText: codeSetDef
              ? resolveCodeSetValues(codeSetDef, pid, ver).map(v => `${v.value} ${v.desc}`).join('；')
              : (propDef.valueRange || '—')
          }
        })
        .filter(Boolean)
      return {
        domain: eventDef.domain,
        domainName: domainNameMap[eventDef.domain] || eventDef.domain || '未分类',
        eventId: event.eventId,
        eventKey: event.id,
        eventName: eventDef.name,
        eventRemark: eventDef.description || '',
        props
      }
    }).filter(Boolean)
  }

  const versions = getProductVersions(productId)
  const current = build(productId, version)
  const versionIndex = versions.indexOf(version)
  const previous = versionIndex > 0 ? build(productId, versions[versionIndex - 1]) : null

  if (!previous) return current.map(item => ({ ...item, change: '' }))

  const sameValues = (a, b) => a.length === b.length &&
    a.every((x, i) => x.value === b[i].value && x.desc === b[i].desc)
  const sameProps = (a, b) => a.length === b.length && a.every((x, i) =>
    x.propId === b[i].propId && x.physicalKey === b[i].physicalKey && sameValues(x.values, b[i].values))

  const merged = current.map((item) => {
    const prevItem = previous.find(p => p.eventId === item.eventId)
    if (!prevItem) return { ...item, change: 'added', props: item.props.map(p => ({ ...p, change: 'added' })) }
    const propRows = item.props.map((prop) => {
      const prevProp = prevItem.props.find(p => p.propId === prop.propId)
      if (!prevProp) return { ...prop, change: 'added' }
      return { ...prop, change: sameValues(prop.values, prevProp.values) ? '' : 'modified' }
    })
    const removedProps = prevItem.props
      .filter(p => !item.props.some(x => x.propId === p.propId))
      .map(p => ({ ...p, change: 'removed' }))
    const allProps = [...propRows, ...removedProps]
    return {
      ...item,
      props: allProps,
      change: sameProps(item.props, prevItem.props) ? '' : 'modified'
    }
  })

  const removedEvents = previous
    .filter(prevItem => !current.some(item => item.eventId === prevItem.eventId))
    .map(prevItem => ({ ...prevItem, change: 'removed', props: prevItem.props.map(p => ({ ...p, change: 'removed' })) }))

  return [...merged, ...removedEvents]
}

/* 点位定义的版本覆盖：同一字典行在不同产品 / 产品版本上可以有不同展示语义。
 * 写入规则与区间一致：从起始版本起生效，之前版本保持原定义。 */
export const definitionVersions = []

const nowText = () => new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')

/* 读取某产品某版本生效的定义覆盖（取 from 最靠后的一段） */
export const getDefVersion = (entityType, entityId, productId, version) => {
  const versions = getProductVersions(productId)
  const matched = definitionVersions
    .filter(d => d.entityType === entityType && d.entityId === entityId &&
      d.productId === productId && isVersionInRange(d, productId, version))
    .sort((a, b) => versions.indexOf(b.from) - versions.indexOf(a.from))
  return matched[0] || null
}

/* 写入定义覆盖：给指定产品从起始版本起写入新定义，之前的段收口 */
export const writeDefVersion = (entityType, entityId, payload, productIds, startVersion, remark) => {
  if (!startVersion) return
  const versionsCache = {}
  productIds.forEach((pid) => {
    if (!versionsCache[pid]) versionsCache[pid] = getProductVersions(pid)
    const versions = versionsCache[pid]
    const startIndex = versions.indexOf(startVersion)
    if (startIndex < 0) return
    definitionVersions.forEach((d) => {
      if (d.entityType !== entityType || d.entityId !== entityId || d.productId !== pid || d.to !== null) return
      const fromIndex = versions.indexOf(d.from)
      if (fromIndex >= 0 && fromIndex < startIndex) d.to = startVersion
    })
    definitionVersions.push({
      entityType,
      entityId,
      productId: pid,
      from: startVersion,
      to: null,
      payload: { ...payload },
      remark: remark || '',
      opAt: nowText()
    })
  })
}

/* 编辑定义：把「起始版本之前」保留为旧定义，从起始版本起写入新定义。
 * 用于字典只保留一份当前值的场景，避免编辑后历史版本被一起改写。 */
export const replaceDefVersion = (entityType, entityId, productId, oldPayload, newPayload, fromVersion, startVersion, remark) => {
  const versions = getProductVersions(productId)
  const startIndex = versions.indexOf(startVersion)
  if (startIndex < 0) return
  /* 该产品上已打开的覆盖段，在起始版本处收口 */
  definitionVersions.forEach((d) => {
    if (d.entityType !== entityType || d.entityId !== entityId || d.productId !== productId || d.to !== null) return
    if (versions.indexOf(d.from) < startIndex) d.to = startVersion
  })
  const fromIndex = versions.indexOf(fromVersion)
  if (fromIndex >= 0 && fromIndex < startIndex) {
    definitionVersions.push({
      entityType,
      entityId,
      productId,
      from: fromVersion,
      to: startVersion,
      payload: { ...oldPayload },
      remark: '历史定义',
      opAt: nowText()
    })
  }
  definitionVersions.push({
    entityType,
    entityId,
    productId,
    from: startVersion,
    to: null,
    payload: { ...newPayload },
    remark: remark || '',
    opAt: nowText()
  })
}

/* 形态内唯一校验：同一产品下，各段区间不得在同一版本上同时覆盖 */
export const hasVersionOverlap = (ranges) => {
  const byProduct = {}
  ;(ranges || []).forEach(x => { (byProduct[x.productId] = byProduct[x.productId] || []).push(x) })
  return Object.keys(byProduct).some((pid) => {
    const vers = getProductVersions(pid)
    return vers.some((_, i) => byProduct[pid].filter(x => {
      const fi = vers.indexOf(x.from)
      const ti = x.to ? vers.indexOf(x.to) : vers.length
      return fi >= 0 && i >= fi && i < ti
    }).length > 1)
  })
}
