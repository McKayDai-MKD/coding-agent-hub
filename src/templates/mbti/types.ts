/**
 * MBTI 类型定义
 */

export interface MBTIProfile {
  type: string;
  name: string;
  nickname: string;
  description: string;
  emoji: string;
  traits: string[];
  systemPrompt: string;
}