import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo', pure: true })
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    if (!value) return '';
    const date = typeof value === 'string' ? new Date(value) : value;
    if (isNaN(date.getTime())) return '';

    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    const ABS = Math.abs;
    if (ABS(seconds) < 60) return rtf.format(-seconds, 'second');

    const minutes = Math.floor(seconds / 60);
    if (ABS(minutes) < 60) return rtf.format(-minutes, 'minute');

    const hours = Math.floor(minutes / 60);
    if (ABS(hours) < 24) return rtf.format(-hours, 'hour');

    const days = Math.floor(hours / 24);
    if (ABS(days) < 7) return rtf.format(-days, 'day');

    const weeks = Math.floor(days / 7);
    if (ABS(weeks) < 5) return rtf.format(-weeks, 'week');

    const months = Math.floor(days / 30);
    if (ABS(months) < 12) return rtf.format(-months, 'month');

    const years = Math.floor(days / 365);
    return rtf.format(-years, 'year');
  }
}
