'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react';
import { ChevronDown, Search, Check } from 'lucide-react';
import data from './aging.json';

const series: Record<string, number[]> = data;
const economies = Object.keys(series);
const start = 1960;
const last = series.World.length - 1;
const colors = ['var(--clay)', 'var(--slate)', 'var(--sage)', 'var(--plum)', 'var(--ochre)', 'var(--teal)'];
const patterns = [undefined, '6 4', '2 3', '10 3 2 3', '12 4', '4 3 1 3'];
const defaults = ['China', 'World', 'OECD members'];

export default function AgingChart() {
  const plot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = plot.current;
    if (!element) return;

    // Replay only after the plot or the browser tab has been out of view.
    let visible = false;
    function syncVisibility() {
      element?.classList.toggle('is-visible', visible && !document.hidden);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(element);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  const zh = useLocaleStore(state => state.locale.startsWith('zh'));
  const [slots, setSlots] = useState(defaults);
  const names = slots.filter(Boolean);
  const [query, setQuery] = useState('');
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(last);
  const [cursor, setCursor] = useState(last);
  const index = Math.min(to, Math.max(from, cursor));
  const span = to - from;
  const ticks = Math.min(3, span);
  const visible = (name: string) => series[name].slice(from, to + 1);
  const step = Math.ceil(Math.max(...names.flatMap(visible)) / 4);
  const x = (i: number) => 100 * (i - from) / span;
  const y = (value: number) => 100 - value * 25 / step;
  const valueAt = (name: string) => series[name][index].toFixed(1) + '%';
  const matches = economies.filter(n => n.toLowerCase().includes(query.trim().toLowerCase()));
  const choices = [...names.filter(n => matches.includes(n)), ...matches.filter(n => !names.includes(n))];

  function toggle(name: string) {
    const next = [...slots];
    const slot = next.indexOf(name);
    if (slot >= 0) next[slot] = '';
    else if (next.includes('')) next[next.indexOf('')] = name;
    else next.push(name);
    setSlots(next);
  }

  return (
    <figure className="aging">
      <figcaption>
        <div>
          <h2>{zh ? '人口老龄化' : 'Population aging'}</h2>
          <span>{zh ? '65 岁及以上人口占比' : 'Share of the population aged 65 and over'}</span>
        </div>
        <Popover>
          <PopoverButton className="aging-trigger" onClick={() => setQuery('')}>
            {zh ? '比较' : 'Compare'} · {start + from}–{start + to}
            <ChevronDown size={15} aria-hidden />
          </PopoverButton>
          <PopoverPanel anchor={{ to: 'bottom end', gap: 8, padding: 14 }} className="aging-menu">
            {({ close }) => (
              <>
                <div className="aging-period">
                  <strong>{zh ? '年份范围' : 'Year range'}</strong>
                  <button onClick={() => {
                    setSlots(defaults);
                    setFrom(0);
                    setTo(last);
                    setCursor(last);
                    setQuery('');
                  }}>{zh ? '重置' : 'Reset'}</button>
                </div>
                <div className="aging-years">
                  <label>{zh ? '起始' : 'From'} <b>{start + from}</b>
                    <input type="range" min={0} max={to - 1} value={from} aria-valuetext={String(start + from)}
                      onChange={e => setFrom(e.target.valueAsNumber)} />
                  </label>
                  <label>{zh ? '结束' : 'To'} <b>{start + to}</b>
                    <input type="range" min={from + 1} max={last} value={to} aria-valuetext={String(start + to)}
                      onChange={e => { setTo(e.target.valueAsNumber); setCursor(e.target.valueAsNumber); }} />
                  </label>
                </div>
                <div className="aging-period">
                  <strong>{zh ? '国家和地区' : 'Countries & regions'}</strong>
                  <span>{names.length} / {colors.length}</span>
                </div>
                <label className="aging-search">
                  <Search size={16} aria-hidden />
                  <input type="search" value={query} onChange={e => setQuery(e.target.value)}
                    placeholder={zh ? '搜索经济体' : 'Search economies'} aria-label={zh ? '搜索经济体' : 'Search economies'} />
                </label>
                <div className="aging-choices" key={query}>
                  {!choices.length && <p>{zh ? '无匹配结果' : 'No matches'}</p>}
                  {choices.map(name => {
                    const slot = slots.indexOf(name);
                    const selected = slot >= 0;
                    return (
                      <button key={name} aria-pressed={selected} onClick={() => toggle(name)}
                        disabled={selected ? names.length === 1 : names.length === colors.length}>
                        {name}
                        {selected && <Check size={17} color={colors[slot]} aria-hidden />}
                      </button>
                    );
                  })}
                </div>
                <button className="aging-done" onClick={() => close()}>{zh ? '完成' : 'Done'}</button>
              </>
            )}
          </PopoverPanel>
        </Popover>
      </figcaption>
      <div className="aging-controls">
        {names.map(name => {
          const slot = slots.indexOf(name);
          return (
            <span key={name} style={{ color: colors[slot] }}>
              <svg width="22" height="8" aria-hidden="true">
                <path d="M0 4H22" stroke="currentColor" strokeWidth="2.5" strokeDasharray={patterns[slot]} />
              </svg>
              {name === 'OECD members' ? 'OECD' : name} <strong>{valueAt(name)}</strong>
            </span>
          );
        })}
        <b>{start + index}</b>
      </div>
      <div className="aging-plot" ref={plot}>
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="aging-grid" style={{ bottom: i * 25 + '%' }}>
            <span>{step * i}%</span>
          </div>
        ))}
        {Array.from({ length: ticks + 1 }, (_, i) => from + Math.round(i * span / ticks)).map(i => (
          <span key={i} className="aging-year" style={{ left: x(i) + '%' }}>{start + i}</span>
        ))}
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {slots.map((name, slot) => name && (
            <polyline key={name} points={visible(name).map((v, i) => x(from + i) + ',' + y(v)).join(' ')}
              fill="none" stroke={colors[slot]} strokeWidth="2.5" strokeLinejoin="round"
              strokeDasharray={patterns[slot]} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className="aging-guide" style={{ left: x(index) + '%' }}>
          {slots.map((name, slot) => name && (
            <i key={name} style={{ top: y(series[name][index]) + '%', background: colors[slot] }} />
          ))}
        </div>
        <input type="range" min={from} max={to} value={index}
          aria-label={zh ? '年份' : 'Year'}
          aria-valuetext={[start + index, ...names.map(n => n + ' ' + valueAt(n))].join(', ')}
          onChange={e => setCursor(e.target.valueAsNumber)}
          onPointerMove={e => {
            if (e.pointerType !== 'mouse' || e.buttons) return;
            const rect = e.currentTarget.getBoundingClientRect();
            setCursor(Math.max(from, Math.min(to, from + Math.round(span * (e.clientX - rect.left) / rect.width))));
          }} />
      </div>
      <small>
        <a href="https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS">{zh ? '世界银行' : 'World Bank'}</a>
        {' · UN World Population Prospects · '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </small>
    </figure>
  );
}
