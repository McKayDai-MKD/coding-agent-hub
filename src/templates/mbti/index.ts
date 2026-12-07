/**
 * MBTI 人格类型定义 - 主入口
 * 组合所有子模块
 */

import type { MBTIProfile } from './types.js';
import { ANALYST_PROFILES } from './analysts.js';
import { DIPLOMAT_PROFILES } from './diplomats.js';
import { SENTINEL_PROFILES } from './sentinels.js';
import { EXPLORER_PROFILES } from './explorers.js';

export type { MBTIProfile } from './types.js';

// 组合所有 MBTI 类型
export const MBTI_PROFILES: Record<string, MBTIProfile> = {
  ...ANALYST_PROFILES,
  ...DIPLOMAT_PROFILES,
  ...SENTINEL_PROFILES,
  ...EXPLORER_PROFILES
};

// 获取 MBTI 选项列表（供前端使用）
export function getMBTIOptionsScript(): string {
  return `
const MBTI_PROFILES = ${JSON.stringify(MBTI_PROFILES, null, 2)};

// 获取MBTI分组
function getMBTICategories() {
  return [
    { name: '分析师', types: ['INTJ', 'INTP', 'ENTJ', 'ENTP'], icon: '🔬' },
    { name: '外交家', types: ['INFJ', 'INFP', 'ENFJ', 'ENFP'], icon: '🕊️' },
    { name: '守护者', types: ['ISTJ', 'ISFJ', 'ESTJ', 'ESFJ'], icon: '🏰' },
    { name: '探险家', types: ['ISTP', 'ISFP', 'ESTP', 'ESFP'], icon: '🗺️' }
  ];
}

// 获取MBTI人格的系统提示词
function getMBTISystemPrompt(mbtiType) {
  const profile = MBTI_PROFILES[mbtiType];
  return profile ? profile.systemPrompt : '';
}
`;
}