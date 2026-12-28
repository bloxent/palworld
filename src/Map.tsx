import type { CSSProperties } from 'react';
import type { Player } from './api';
import { area, names, step } from './spots';
import { Name, Quiet } from './ui';
import { useWords } from './words';

/** Where everybody is, in the numbers the map in the game shows. Only lines and numbers: the picture of the island belongs to the makers of the game. */
export function Map({ players }: { players: Player[] }) {
    const { t, locale } = useWords();
    const here = players.filter((one) => one.at);
    if (!here.length) return null;
    const { west, north, size } = area(here.map((one) => one.at!));
    const at = names(here.map((one) => one.at!), west, north, size, here.map((one) => (one.name || one.id).length));
    const by = step(size);
    const lines = (from: number) => Array.from({ length: Math.floor((from + size) / by) - Math.ceil(from / by) + 1 }, (_, n) => (Math.ceil(from / by) + n) * by);
    const number = new Intl.NumberFormat(locale);
    const across = (value: number) => `${((value - west) / size) * 100}%`;
    const down = (value: number) => `${((north - value) / size) * 100}%`;
    return (
        <figure className='palx-map'>
            <div dir='ltr' role='img' aria-label={t('map.about')}>
                {lines(west).map((one) => <i key={`x${one}`} style={{ left: across(one) }} data-zero={one === 0 || undefined}>{one < west + size * 0.93 && <span>{number.format(one)}</span>}</i>)}
                {lines(north - size).map((one) => <b key={`y${one}`} style={{ top: down(one) }} data-zero={one === 0 || undefined}>{one > north - size * 0.92 && <span>{number.format(one)}</span>}</b>)}
                {here.map((one, n) => (
                    <span key={one.id} className='palx-spot' data-end={at[n]?.left || undefined} style={{ left: across(one.at![0]), top: down(one.at![1]), '--palx-lower': at[n]?.lower ?? 0 } as CSSProperties}>
                        {at[n] && <Name>{one.name || one.id}</Name>}
                    </span>
                ))}
            </div>
            <figcaption><Quiet>{t('map.about')}</Quiet></figcaption>
        </figure>
    );
}
