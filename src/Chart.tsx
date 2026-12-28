import type { Memory, Sample } from './api';
import { gigabytes, useWords } from './words';

/** One value over the last two days. Where the server was off, or nobody knows, there is a gap. */
function Curve({ samples, field, top, lines = [], label, most }: { samples: Sample[]; field: 1 | 2 | 3; top: number; lines?: number[]; label: string; most: string }) {
    const { locale } = useWords();
    const [wide, high] = [600, 120];
    const first = samples[0]![0];
    const last = samples[samples.length - 1]![0];
    const x = (at: number) => (wide * (at - first)) / Math.max(1, last - first);
    const y = (value: number) => high - (high * value) / (top * 1.05);
    const known = samples.filter((one) => one[field] >= 0);
    const line = known.map((one, n) => `${n === 0 || one[0] - known[n - 1]![0] > 900 ? 'M' : 'L'}${x(one[0]).toFixed(1)} ${y(one[field]).toFixed(1)}`).join('');
    const time = (at: number) => new Intl.DateTimeFormat(locale, { weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(at * 1000));
    return (
        <figure className='palx-chart' dir='ltr'>
            <svg viewBox={`0 0 ${wide} ${high}`} preserveAspectRatio='none' role='img' aria-label={label}>
                {lines.map((one, n) => <line key={n} x1={0} x2={wide} y1={y(one)} y2={y(one)} className={n ? 'palx-chart-limit' : 'palx-chart-warn'} />)}
                <path d={line} />
            </svg>
            <figcaption dir='auto'><span>{time(first)}</span><span>{most}</span><span>{time(last)}</span></figcaption>
        </figure>
    );
}

export function Chart({ samples, memory, limit }: { samples: Sample[]; memory: Memory | null; limit: number }) {
    const { t, locale } = useWords();
    if (samples.length < 2) return null;
    const most = Math.max(...samples.map((one) => one[1]));
    return <Curve samples={samples} field={1} top={Math.max(limit, most, memory?.on ? memory.limit : 0)} lines={memory?.on ? [memory.warn, memory.limit] : []} label={t('memory.chart', { most: gigabytes(most, locale) })} most={t('memory.most', { most: gigabytes(most, locale) })} />;
}

/** Who was there and how smoothly it ran, as far as the game said so. */
export function Lately({ samples }: { samples: Sample[] }) {
    const { t, locale } = useWords();
    const number = new Intl.NumberFormat(locale);
    return ([2, 3] as const).map((field) => {
        const values = samples.map((one) => one[field]).filter((one) => one >= 0);
        if (values.length < 2) return null;
        const word = field === 2 ? 'players' : 'frames';
        const least = number.format(Math.min(...values));
        const most = number.format(Math.max(...values));
        return (
            <div key={field} className='palx-lately'>
                <h4>{t(`lately.${word}`)}</h4>
                <Curve samples={samples} field={field} top={Math.max(...values, field === 2 ? 4 : 60)} label={t(`lately.${word}_chart`, { least, most })} most={field === 2 ? t('memory.most', { most }) : t('lately.least', { least })} />
            </div>
        );
    });
}
