/**
 * 定时任务调度服务 (压缩版)
 */

export interface ScheduleConfig {
  type: 'once' | 'interval' | 'daily' | 'weekly' | 'monthly' | 'cron';
  timezone?: string;
  executeAt?: Date;
  intervalMinutes?: number;
  dailyTime?: string;
  weeklyDay?: number;
  weeklyTime?: string;
  monthlyDay?: number;
  monthlyTime?: string;
  cronExpression?: string;
  endDate?: Date;
  maxExecutions?: number;
  enabled: boolean;
}

export interface ScheduledTask {
  id: string; sessionId: string; projectId: string; workspace: string;
  title: string; prompt: string; schedule: ScheduleConfig;
  status: 'active' | 'paused' | 'completed' | 'failed';
  lastExecution?: Date; lastResult?: 'success' | 'failed' | 'timeout';
  nextExecution?: Date; executionCount: number;
  createdAt: Date; updatedAt: Date;
}

export interface ExecutionHistory {
  id: string; scheduledTaskId: string; sessionId: string;
  executedAt: Date; duration: number;
  status: 'success' | 'failed' | 'timeout' | 'skipped';
  result?: string; error?: string;
}

function getTimezoneOffset(tz: string | undefined): number {
  if (!tz) return 0;
  try {
    const now = new Date();
    return (new Date(now.toLocaleString('en-US', { timeZone: tz })).getTime() - new Date(now.toLocaleString('en-US')).getTime()) / 60000;
  } catch { return 0; }
}

function setTimeInTimezone(date: Date, h: number, m: number, tz: string | undefined): Date {
  if (!tz) { const r = new Date(date); r.setHours(h, m, 0, 0); return r; }
  const tzOffset = getTimezoneOffset(tz), localOffset = -date.getTimezoneOffset();
  const r = new Date(date); r.setHours(h, m, 0, 0);
  r.setTime(r.getTime() - (tzOffset - localOffset) * 60000);
  return r;
}

export function calculateNextExecution(schedule: ScheduleConfig, from: Date = new Date()): Date | null {
  const now = from.getTime(), tz = schedule.timezone;
  switch (schedule.type) {
    case 'once':
      if (!schedule.executeAt) return null;
      let t = new Date(schedule.executeAt).getTime();
      if (tz) { const d = new Date(schedule.executeAt); t = setTimeInTimezone(d, d.getHours(), d.getMinutes(), tz).getTime(); }
      return t > now ? new Date(t) : null;
    case 'interval':
      return schedule.intervalMinutes && schedule.intervalMinutes > 0 ? new Date(now + schedule.intervalMinutes * 60000) : null;
    case 'daily':
      if (!schedule.dailyTime) return null;
      const [dh, dm] = schedule.dailyTime.split(':').map(Number);
      let dNext = setTimeInTimezone(new Date(now), dh, dm, tz);
      if (dNext.getTime() <= now) dNext.setDate(dNext.getDate() + 1);
      return setTimeInTimezone(dNext, dh, dm, tz);
    case 'weekly':
      if (schedule.weeklyDay === undefined || !schedule.weeklyTime) return null;
      const [wh, wm] = schedule.weeklyTime.split(':').map(Number);
      let wNext = setTimeInTimezone(new Date(now), wh, wm, tz);
      const daysUntil = (schedule.weeklyDay - wNext.getDay() + 7) % 7;
      if (daysUntil === 0 && wNext.getTime() <= now) wNext.setDate(wNext.getDate() + 7);
      else wNext.setDate(wNext.getDate() + daysUntil);
      return setTimeInTimezone(wNext, wh, wm, tz);
    case 'monthly':
      if (!schedule.monthlyDay || !schedule.monthlyTime) return null;
      const [mh, mm] = schedule.monthlyTime.split(':').map(Number);
      let mNext = setTimeInTimezone(new Date(now), mh, mm, tz);
      mNext.setDate(schedule.monthlyDay);
      if (mNext.getTime() <= now) { mNext.setMonth(mNext.getMonth() + 1); mNext.setDate(schedule.monthlyDay); }
      return setTimeInTimezone(mNext, mh, mm, tz);
    default: return null;
  }
}

const TZ_NAMES: Record<string, string> = {
  'Asia/Shanghai': '北京 (UTC+8)', 'Asia/Hong_Kong': '香港 (UTC+8)', 'Asia/Tokyo': '东京 (UTC+9)',
  'Asia/Seoul': '首尔 (UTC+9)', 'Asia/Singapore': '新加坡 (UTC+8)', 'America/New_York': '纽约 (UTC-5/-4)',
  'America/Los_Angeles': '洛杉矶 (UTC-8/-7)', 'America/Chicago': '芝加哥 (UTC-6/-5)',
  'Europe/London': '伦敦 (UTC+0/+1)', 'Europe/Paris': '巴黎 (UTC+1/+2)', 'Europe/Berlin': '柏林 (UTC+1/+2)',
  'Australia/Sydney': '悉尼 (UTC+10/+11)',
};

export function getTimezoneDisplayName(tz: string | undefined): string {
  return tz ? (TZ_NAMES[tz] || tz) : '';
}

export function getScheduleDescription(schedule: ScheduleConfig): string {
  const tzSuffix = schedule.timezone ? ` (${getTimezoneDisplayName(schedule.timezone)})` : '';
  const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  switch (schedule.type) {
    case 'once': return schedule.executeAt ? `执行一次：${new Date(schedule.executeAt).toLocaleDateString('zh-CN')} ${new Date(schedule.executeAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}${tzSuffix}` : '执行一次';
    case 'interval':
      if (!schedule.intervalMinutes) return '间隔执行';
      if (schedule.intervalMinutes < 60) return `每隔 ${schedule.intervalMinutes} 分钟执行`;
      if (schedule.intervalMinutes < 1440) return `每隔 ${schedule.intervalMinutes / 60} 小时执行`;
      return `每隔 ${schedule.intervalMinutes / 1440} 天执行`;
    case 'daily': return schedule.dailyTime ? `每天 ${schedule.dailyTime} 执行${tzSuffix}` : '每天执行';
    case 'weekly': return schedule.weeklyDay !== undefined && schedule.weeklyTime ? `每${days[schedule.weeklyDay]} ${schedule.weeklyTime} 执行${tzSuffix}` : '每周执行';
    case 'monthly': return schedule.monthlyDay && schedule.monthlyTime ? `每月${schedule.monthlyDay}日 ${schedule.monthlyTime} 执行${tzSuffix}` : '每月执行';
    case 'cron': return `Cron: ${schedule.cronExpression}`;
    default: return '未知调度类型';
  }
}

export function validateSchedule(schedule: ScheduleConfig): { valid: boolean; error?: string } {
  if (!schedule.type) return { valid: false, error: '请选择调度类型' };
  const checks: Record<string, () => { valid: boolean; error?: string }> = {
    once: () => (!schedule.executeAt ? { valid: false, error: '请设置执行时间' } : new Date(schedule.executeAt!).getTime() <= Date.now() ? { valid: false, error: '执行时间必须在未来' } : { valid: true }),
    interval: () => (!schedule.intervalMinutes || schedule.intervalMinutes < 1 ? { valid: false, error: '间隔时间至少为1分钟' } : { valid: true }),
    daily: () => (!schedule.dailyTime ? { valid: false, error: '请设置每日执行时间' } : { valid: true }),
    weekly: () => (schedule.weeklyDay === undefined ? { valid: false, error: '请选择星期几' } : !schedule.weeklyTime ? { valid: false, error: '请设置执行时间' } : { valid: true }),
    monthly: () => (!schedule.monthlyDay || schedule.monthlyDay < 1 || schedule.monthlyDay > 31 ? { valid: false, error: '请设置有效的日期（1-31）' } : !schedule.monthlyTime ? { valid: false, error: '请设置执行时间' } : { valid: true }),
    cron: () => (!schedule.cronExpression ? { valid: false, error: '请输入Cron表达式' } : { valid: true }),
  };
  if (checks[schedule.type]) { const r = checks[schedule.type](); if (!r.valid) return r; }
  if (schedule.endDate && new Date(schedule.endDate).getTime() <= Date.now()) return { valid: false, error: '结束时间必须在未来' };
  return { valid: true };
}