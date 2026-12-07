/**
 * 定时任务调度服务
 */

export interface ScheduleConfig {
  // 简化的调度配置
  type: 'once' | 'interval' | 'daily' | 'weekly' | 'monthly' | 'cron';

  // 时区设置 (IANA timezone identifier, e.g., 'Asia/Shanghai')
  timezone?: string;

  // 单次执行时间
  executeAt?: Date;

  // 间隔执行（分钟）
  intervalMinutes?: number;

  // 每日执行时间 "HH:mm"
  dailyTime?: string;

  // 每周执行：星期几 + 时间
  weeklyDay?: number; // 0-6, 0=周日
  weeklyTime?: string;

  // 每月执行：日期 + 时间
  monthlyDay?: number; // 1-31
  monthlyTime?: string;

  // 高级cron表达式
  cronExpression?: string;

  // 结束条件
  endDate?: Date;
  maxExecutions?: number;

  // 是否启用
  enabled: boolean;
}

export interface ScheduledTask {
  id: string;
  sessionId: string;
  projectId: string;
  workspace: string;
  title: string;
  prompt: string;
  schedule: ScheduleConfig;
  status: 'active' | 'paused' | 'completed' | 'failed';
  lastExecution?: Date;
  lastResult?: 'success' | 'failed' | 'timeout';
  nextExecution?: Date;
  executionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExecutionHistory {
  id: string;
  scheduledTaskId: string;
  sessionId: string;
  executedAt: Date;
  duration: number;
  status: 'success' | 'failed' | 'timeout' | 'skipped';
  result?: string;
  error?: string;
}

/**
 * 获取时区偏移（分钟）
 */
function getTimezoneOffset(timezone: string | undefined): number {
  if (!timezone) return 0; // 默认使用服务器本地时间

  try {
    const now = new Date();
    const tzDate = new Date(now.toLocaleString('en-US', { timeZone: timezone }));
    const localDate = new Date(now.toLocaleString('en-US'));
    return (tzDate.getTime() - localDate.getTime()) / 60000;
  } catch {
    return 0;
  }
}

/**
 * 在指定时区中设置时间
 */
function setTimeInTimezone(date: Date, hours: number, minutes: number, timezone: string | undefined): Date {
  if (!timezone) {
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
  }

  // 获取时区偏移
  const tzOffset = getTimezoneOffset(timezone);
  const localOffset = -date.getTimezoneOffset();
  const totalOffset = tzOffset - localOffset;

  // 设置时间
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);

  // 调整时区偏移
  result.setTime(result.getTime() - totalOffset * 60000);

  return result;
}

/**
 * 计算下次执行时间
 */
export function calculateNextExecution(schedule: ScheduleConfig, from: Date = new Date()): Date | null {
  const now = from.getTime();
  const tz = schedule.timezone;

  switch (schedule.type) {
    case 'once':
      if (schedule.executeAt) {
        let execTime = new Date(schedule.executeAt).getTime();
        // 如果有时区，调整执行时间
        if (tz) {
          const execDate = new Date(schedule.executeAt);
          const adjustedDate = setTimeInTimezone(execDate, execDate.getHours(), execDate.getMinutes(), tz);
          execTime = adjustedDate.getTime();
        }
        return execTime > now ? new Date(execTime) : null;
      }
      return null;

    case 'interval':
      if (schedule.intervalMinutes && schedule.intervalMinutes > 0) {
        return new Date(now + schedule.intervalMinutes * 60 * 1000);
      }
      return null;

    case 'daily':
      if (schedule.dailyTime) {
        const [hours, minutes] = schedule.dailyTime.split(':').map(Number);
        const next = setTimeInTimezone(new Date(now), hours, minutes, tz);
        if (next.getTime() <= now) {
          next.setDate(next.getDate() + 1);
          // 重新设置时间以处理夏令时等情况
          const nextAdjusted = setTimeInTimezone(next, hours, minutes, tz);
          return nextAdjusted;
        }
        return next;
      }
      return null;

    case 'weekly':
      if (schedule.weeklyDay !== undefined && schedule.weeklyTime) {
        const [hours, minutes] = schedule.weeklyTime.split(':').map(Number);
        const next = setTimeInTimezone(new Date(now), hours, minutes, tz);

        const currentDay = next.getDay();
        const daysUntil = (schedule.weeklyDay - currentDay + 7) % 7;
        if (daysUntil === 0 && next.getTime() <= now) {
          next.setDate(next.getDate() + 7);
        } else {
          next.setDate(next.getDate() + daysUntil);
        }

        // 重新调整时区
        return setTimeInTimezone(next, hours, minutes, tz);
      }
      return null;

    case 'monthly':
      if (schedule.monthlyDay && schedule.monthlyTime) {
        const [hours, minutes] = schedule.monthlyTime.split(':').map(Number);
        const next = setTimeInTimezone(new Date(now), hours, minutes, tz);

        // 设置到指定日期
        next.setDate(schedule.monthlyDay);

        // 如果已过本月该日期，设置到下月
        if (next.getTime() <= now) {
          next.setMonth(next.getMonth() + 1);
          next.setDate(schedule.monthlyDay);
        }

        // 重新调整时区
        return setTimeInTimezone(next, hours, minutes, tz);
      }
      return null;

    case 'cron':
      // 简化处理，cron表达式需要专门的库
      // 这里返回null，实际使用时引入cron-parser库
      return null;

    default:
      return null;
  }
}

/**
 * 获取时区显示名称
 */
export function getTimezoneDisplayName(timezone: string | undefined): string {
  if (!timezone) return '';

  const tzNames: Record<string, string> = {
    'Asia/Shanghai': '北京 (UTC+8)',
    'Asia/Hong_Kong': '香港 (UTC+8)',
    'Asia/Tokyo': '东京 (UTC+9)',
    'Asia/Seoul': '首尔 (UTC+9)',
    'Asia/Singapore': '新加坡 (UTC+8)',
    'America/New_York': '纽约 (UTC-5/-4)',
    'America/Los_Angeles': '洛杉矶 (UTC-8/-7)',
    'America/Chicago': '芝加哥 (UTC-6/-5)',
    'Europe/London': '伦敦 (UTC+0/+1)',
    'Europe/Paris': '巴黎 (UTC+1/+2)',
    'Europe/Berlin': '柏林 (UTC+1/+2)',
    'Australia/Sydney': '悉尼 (UTC+10/+11)',
  };

  return tzNames[timezone] || timezone;
}

/**
 * 生成人类可读的调度描述
 */
export function getScheduleDescription(schedule: ScheduleConfig): string {
  const tzSuffix = schedule.timezone ? ` (${getTimezoneDisplayName(schedule.timezone)})` : '';

  switch (schedule.type) {
    case 'once':
      if (schedule.executeAt) {
        const date = new Date(schedule.executeAt);
        return `执行一次：${date.toLocaleDateString('zh-CN')} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}${tzSuffix}`;
      }
      return '执行一次';

    case 'interval':
      if (schedule.intervalMinutes) {
        if (schedule.intervalMinutes < 60) {
          return `每隔 ${schedule.intervalMinutes} 分钟执行`;
        } else if (schedule.intervalMinutes < 1440) {
          return `每隔 ${schedule.intervalMinutes / 60} 小时执行`;
        } else {
          return `每隔 ${schedule.intervalMinutes / 1440} 天执行`;
        }
      }
      return '间隔执行';

    case 'daily':
      if (schedule.dailyTime) {
        return `每天 ${schedule.dailyTime} 执行${tzSuffix}`;
      }
      return '每天执行';

    case 'weekly':
      if (schedule.weeklyDay !== undefined && schedule.weeklyTime) {
        const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        return `每${days[schedule.weeklyDay]} ${schedule.weeklyTime} 执行${tzSuffix}`;
      }
      return '每周执行';

    case 'monthly':
      if (schedule.monthlyDay && schedule.monthlyTime) {
        return `每月${schedule.monthlyDay}日 ${schedule.monthlyTime} 执行${tzSuffix}`;
      }
      return '每月执行';

    case 'cron':
      return `Cron: ${schedule.cronExpression}`;

    default:
      return '未知调度类型';
  }
}

/**
 * 验证调度配置
 */
export function validateSchedule(schedule: ScheduleConfig): { valid: boolean; error?: string } {
  if (!schedule.type) {
    return { valid: false, error: '请选择调度类型' };
  }

  switch (schedule.type) {
    case 'once':
      if (!schedule.executeAt) {
        return { valid: false, error: '请设置执行时间' };
      }
      if (new Date(schedule.executeAt).getTime() <= Date.now()) {
        return { valid: false, error: '执行时间必须在未来' };
      }
      break;

    case 'interval':
      if (!schedule.intervalMinutes || schedule.intervalMinutes < 1) {
        return { valid: false, error: '间隔时间至少为1分钟' };
      }
      break;

    case 'daily':
      if (!schedule.dailyTime) {
        return { valid: false, error: '请设置每日执行时间' };
      }
      break;

    case 'weekly':
      if (schedule.weeklyDay === undefined) {
        return { valid: false, error: '请选择星期几' };
      }
      if (!schedule.weeklyTime) {
        return { valid: false, error: '请设置执行时间' };
      }
      break;

    case 'monthly':
      if (!schedule.monthlyDay || schedule.monthlyDay < 1 || schedule.monthlyDay > 31) {
        return { valid: false, error: '请设置有效的日期（1-31）' };
      }
      if (!schedule.monthlyTime) {
        return { valid: false, error: '请设置执行时间' };
      }
      break;

    case 'cron':
      if (!schedule.cronExpression) {
        return { valid: false, error: '请输入Cron表达式' };
      }
      break;
  }

  // 检查结束条件
  if (schedule.endDate && new Date(schedule.endDate).getTime() <= Date.now()) {
    return { valid: false, error: '结束时间必须在未来' };
  }

  return { valid: true };
}