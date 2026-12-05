import React, { useCallback, useState, useSyncExternalStore } from 'react';
import {
  ChallengerRearSvg,
  type LightMode,
  type LightSide,
  type ZoneConfig,
} from './components/ChallengerRearSvg';

const PRESET_COLORS = [
  { name: 'Красный (сток)', hex: '#ff1717' },
  { name: 'Зелёный', hex: '#76ff03' },
  { name: 'Янтарный', hex: '#ffab00' },
  { name: 'Белый / Ксенон', hex: '#f0f9ff' },
  { name: 'Синий', hex: '#2979ff' },
  { name: 'Фиолетовый', hex: '#d500f9' },
];


const MODES: { value: LightMode; label: string }[] = [
  { value: 'off', label: 'Выкл' },
  { value: 'solid', label: 'Светит' },
  { value: 'blink', label: 'Мигает' },
  { value: 'pulse', label: 'Пульс' },
];

const SIDES: { value: LightSide; label: string }[] = [
  { value: 'left', label: 'Левый' },
  { value: 'both', label: 'Оба' },
  { value: 'right', label: 'Правый' },
];

/**
 * Одна колонка: узкий экран, но только если он достаточно высокий.
 * Телефон в альбомной ориентации низкий и широкий — там две колонки удобнее,
 * иначе шапка и превью съедают весь экран ещё до первого контрола.
 */
const COMPACT_QUERY = '(max-width: 900px) and (min-height: 540px)';
/** Маленький экран в любой ориентации: крупнее тач-зоны, плотнее отступы. */
const PHONE_QUERY = '(max-width: 560px), (max-height: 540px)';

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

interface ZoneSectionProps {
  title: string;
  zone: ZoneConfig;
  onZoneChange: (zone: ZoneConfig) => void;
  side: LightSide;
  onSideChange: (side: LightSide) => void;
  /** если задано — у зоны есть ползунок ширины свечения */
  span?: number;
  onSpanChange?: (span: number) => void;
  /** если задано — у зоны есть ползунок яркости */
  brightness?: number;
  onBrightnessChange?: (brightness: number) => void;
}

function ZoneSection({
  title,
  zone,
  onZoneChange,
  side,
  onSideChange,
  span,
  onSpanChange,
  brightness,
  onBrightnessChange,
}: ZoneSectionProps) {
  const isPhone = useMediaQuery(PHONE_QUERY);
  const card = isPhone ? { ...styles.card, ...styles.cardPhone } : styles.card;
  const btn = isPhone ? { ...styles.modeBtn, ...styles.modeBtnPhone } : styles.modeBtn;
  const swatch = isPhone ? { ...styles.swatch, ...styles.swatchPhone } : styles.swatch;
  const picker = isPhone
    ? { ...styles.colorPicker, ...styles.colorPickerPhone }
    : styles.colorPicker;
  const slider = isPhone ? { ...styles.slider, ...styles.sliderPhone } : styles.slider;

  return (
    <section style={card}>
      <h2 style={styles.cardTitle}>{title}</h2>

      <div style={styles.row}>
        <span>Цвет:</span>
        <div style={styles.colorControls}>
          <input
            type="color"
            value={zone.color}
            onChange={(e) => onZoneChange({ ...zone, color: e.target.value })}
            style={picker}
          />
          <div style={styles.presets}>
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                title={c.name}
                onClick={() => onZoneChange({ ...zone, color: c.hex })}
                style={{
                  ...swatch,
                  backgroundColor: c.hex,
                  outline: zone.color === c.hex ? '2px solid #fff' : 'none',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div style={styles.row}>
        <span>Режим:</span>
        <div style={styles.btnGroup}>
          {MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => onZoneChange({ ...zone, mode: m.value })}
              style={{
                ...btn,
                ...(zone.mode === m.value ? styles.modeBtnActive : {}),
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.row}>
        <span>Сторона:</span>
        <div style={styles.btnGroup}>
          {SIDES.map((s) => (
            <button
              key={s.value}
              onClick={() => onSideChange(s.value)}
              style={{
                ...btn,
                ...(side === s.value ? styles.modeBtnActive : {}),
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {span !== undefined && onSpanChange && (
        <div style={styles.row}>
          <span>Ширина свечения ({span}%):</span>
          <input
            type="range"
            min={20}
            max={100}
            step={5}
            value={span}
            onChange={(e) => onSpanChange(Number(e.target.value))}
            style={slider}
          />
          <span style={styles.hint}>
            100% — всё кольцо, 50% — только наружная часть, 60% — наружная и немного внутренней
          </span>
        </div>
      )}

      {brightness !== undefined && onBrightnessChange && (
        <div style={styles.row}>
          <span>Яркость ({brightness}%):</span>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={brightness}
            onChange={(e) => onBrightnessChange(Number(e.target.value))}
            style={slider}
          />
        </div>
      )}

      {(zone.mode === 'blink' || zone.mode === 'pulse') && (
        <div style={styles.row}>
          <span>Скорость ({zone.speed} мс):</span>
          <input
            type="range"
            min={150}
            max={1500}
            step={50}
            value={zone.speed}
            onChange={(e) => onZoneChange({ ...zone, speed: Number(e.target.value) })}
            style={slider}
          />
        </div>
      )}
    </section>
  );
}

export default function App() {
  const [outline, setOutline] = useState<ZoneConfig>({
    color: '#ff1717',
    mode: 'solid',
    speed: 600,
  });
  const [outlineSide, setOutlineSide] = useState<LightSide>('both');
  const [outlineSpan, setOutlineSpan] = useState<number>(100);
  const [outlineBrightness, setOutlineBrightness] = useState<number>(100);

  const [innerBar, setInnerBar] = useState<ZoneConfig>({
    color: '#76ff03',
    mode: 'blink',
    speed: 500,
  });
  const [innerSide, setInnerSide] = useState<LightSide>('both');

  const [trunkBar, setTrunkBar] = useState<ZoneConfig>({
    color: '#76ff03',
    mode: 'off',
    speed: 500,
  });
  const [trunkSide, setTrunkSide] = useState<LightSide>('both');

  const [bodyColor, setBodyColor] = useState<string>('#cbd5e1');

  const applyPreset = (
    o: ZoneConfig,
    inner: ZoneConfig,
    trunk: ZoneConfig,
  ) => {
    setOutline(o);
    setOutlineSide('both');
    setOutlineSpan(100);
    setOutlineBrightness(100);
    setInnerBar(inner);
    setInnerSide('both');
    setTrunkBar(trunk);
    setTrunkSide('both');
  };

  const isCompact = useMediaQuery(COMPACT_QUERY);
  const isPhone = useMediaQuery(PHONE_QUERY);

  const card = isPhone ? { ...styles.card, ...styles.cardPhone } : styles.card;
  const swatch = isPhone ? { ...styles.swatch, ...styles.swatchPhone } : styles.swatch;
  const presetBtn = isPhone
    ? { ...styles.presetActionBtn, ...styles.presetActionBtnPhone }
    : styles.presetActionBtn;

  const page: React.CSSProperties = {
    ...styles.page,
    padding: isPhone ? '12px 12px 32px' : '20px 28px',
  };
  const header: React.CSSProperties = {
    ...styles.header,
    flexDirection: isCompact ? 'column' : 'row',
    alignItems: isCompact ? 'flex-start' : 'center',
    gap: isCompact ? 10 : 0,
    marginBottom: isCompact ? 14 : 20,
  };
  const title: React.CSSProperties = { ...styles.title, fontSize: isPhone ? 16 : 19 };
  const layout: React.CSSProperties = {
    ...styles.layout,
    gridTemplateColumns: isCompact ? '1fr' : '1fr 360px',
    gap: isCompact ? 14 : 24,
  };
  // На узком экране превью липнет к верху, чтобы машина была видна при настройке.
  // Ширина ограничена через vh (пропорция SVG 1200:660), иначе на планшете и в
  // альбомной ориентации залипшая картинка съедала бы пол-экрана.
  const previewWrapper: React.CSSProperties = isCompact
    ? {
        ...styles.previewWrapper,
        position: 'sticky',
        top: 0,
        zIndex: 5,
        boxShadow: '0 10px 24px rgba(0,0,0,0.8)',
      }
    : styles.previewWrapper;
  // Сама карточка остаётся во всю ширину (иначе контент проезжает по бокам
  // залипшего блока), а ужимается картинка внутри неё.
  const previewInner: React.CSSProperties = isCompact
    ? { maxWidth: 'min(100%, 55vh)', marginLeft: 'auto', marginRight: 'auto' }
    : {};

  return (
    <div style={page}>
      <header style={header}>
        <h1 style={title}>Dodge Challenger SRT — Конфигуратор задней оптики</h1>
        <div style={styles.bodyColorWrap}>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>Цвет кузова:</span>
          {[
            { name: 'Triple Nickel (Серебро)', hex: '#cbd5e1' },
            { name: 'B5 Blue', hex: '#2563eb' },
            { name: 'Pitch Black', hex: '#1e293b' },
            { name: 'White Knuckle', hex: '#f8fafc' },
            { name: 'TorRed', hex: '#b91c1c' },
          ].map((c) => (
            <button
              key={c.hex}
              title={c.name}
              onClick={() => setBodyColor(c.hex)}
              style={{
                ...swatch,
                backgroundColor: c.hex,
                outline: bodyColor === c.hex ? '2px solid #3b82f6' : 'none',
              }}
            />
          ))}
        </div>
      </header>

      <div style={layout}>
        {/* Визуализатор */}
        <div style={previewWrapper}>
          <div style={previewInner}>
            <ChallengerRearSvg
              outline={outline}
              outlineSide={outlineSide}
              outlineSpan={outlineSpan}
              outlineBrightness={outlineBrightness}
              innerBar={innerBar}
              innerSide={innerSide}
              trunkBar={trunkBar}
              trunkSide={trunkSide}
              bodyColor={bodyColor}
            />
          </div>
        </div>

        {/* Панель управления */}
        <aside style={styles.controlsPanel}>
          <ZoneSection
            title="1. Вся обводка (контур)"
            zone={outline}
            onZoneChange={setOutline}
            side={outlineSide}
            onSideChange={setOutlineSide}
            span={outlineSpan}
            onSpanChange={setOutlineSpan}
            brightness={outlineBrightness}
            onBrightnessChange={setOutlineBrightness}
          />

          <ZoneSection
            title="2. Внутренняя часть наружных фонарей"
            zone={innerBar}
            onZoneChange={setInnerBar}
            side={innerSide}
            onSideChange={setInnerSide}
          />

          <ZoneSection
            title="3. Внутренняя часть фонарей багажника"
            zone={trunkBar}
            onZoneChange={setTrunkBar}
            side={trunkSide}
            onSideChange={setTrunkSide}
          />

          {/* 4. Быстрые пресеты */}
          <section style={card}>
            <h2 style={styles.cardTitle}>4. Быстрые пресеты</h2>
            <div style={styles.btnGroup}>
              <button
                style={presetBtn}
                onClick={() =>
                  applyPreset(
                    { color: '#ff1717', mode: 'solid', speed: 600 },
                    { color: '#76ff03', mode: 'solid', speed: 500 },
                    { color: '#76ff03', mode: 'solid', speed: 500 },
                  )
                }
              >
                Габариты + Зелёный
              </button>
              <button
                style={presetBtn}
                onClick={() =>
                  applyPreset(
                    { color: '#76ff03', mode: 'solid', speed: 600 },
                    { color: '#76ff03', mode: 'solid', speed: 500 },
                    { color: '#76ff03', mode: 'solid', speed: 500 },
                  )
                }
              >
                Стоп (Всё зелёное)
              </button>
              <button
                style={presetBtn}
                onClick={() =>
                  applyPreset(
                    { color: '#ff1717', mode: 'solid', speed: 600 },
                    { color: '#ffab00', mode: 'blink', speed: 450 },
                    { color: '#ffab00', mode: 'blink', speed: 450 },
                  )
                }
              >
                Аварийка
              </button>
              <button
                style={presetBtn}
                onClick={() =>
                  applyPreset(
                    { color: '#ff1717', mode: 'off', speed: 600 },
                    { color: '#76ff03', mode: 'off', speed: 500 },
                    { color: '#76ff03', mode: 'off', speed: 500 },
                  )
                }
              >
                Всё выкл
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#0b0e14',
    color: '#f1f5f9',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    padding: '20px 28px',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottom: '1px solid #1e293b',
    paddingBottom: 14,
  },
  title: {
    fontSize: 19,
    fontWeight: 600,
    margin: 0,
  },
  bodyColorWrap: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '1fr 360px',
    gap: 24,
    alignItems: 'start',
  },
  previewWrapper: {
    backgroundColor: '#07090d',
    borderRadius: 14,
    overflow: 'hidden',
    border: '1px solid #1e293b',
    boxShadow: '0 20px 45px rgba(0,0,0,0.65)',
  },
  controlsPanel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  card: {
    backgroundColor: '#151923',
    border: '1px solid #252b3b',
    borderRadius: 12,
    padding: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 600,
    margin: '0 0 14px 0',
    color: '#e2e8f0',
  },
  row: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    marginBottom: 12,
    fontSize: 13,
    color: '#94a3b8',
  },
  colorControls: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  colorPicker: {
    width: 38,
    height: 30,
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    padding: 0,
  },
  presets: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.25)',
    cursor: 'pointer',
  },
  btnGroup: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  modeBtn: {
    flex: 1,
    padding: '7px 10px',
    fontSize: 12,
    borderRadius: 6,
    border: '1px solid #2e3545',
    backgroundColor: '#1d222e',
    color: '#cbd5e1',
    cursor: 'pointer',
  },
  modeBtnActive: {
    backgroundColor: '#2563eb',
    borderColor: '#3b82f6',
    color: '#ffffff',
    fontWeight: 600,
  },
  presetActionBtn: {
    padding: '7px 10px',
    fontSize: 12,
    borderRadius: 6,
    border: '1px solid #334155',
    backgroundColor: '#1e293b',
    color: '#f8fafc',
    cursor: 'pointer',
  },
  slider: {
    width: '100%',
    accentColor: '#3b82f6',
  },
  hint: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 1.4,
  },

  /* ---- накладки для узких экранов: крупнее тач-зоны, плотнее отступы ---- */
  cardPhone: {
    padding: 13,
    borderRadius: 10,
  },
  modeBtnPhone: {
    flex: '1 1 68px',
    padding: '10px 8px',
    fontSize: 13,
  },
  swatchPhone: {
    width: 28,
    height: 28,
  },
  colorPickerPhone: {
    width: 46,
    height: 34,
  },
  sliderPhone: {
    padding: '8px 0',
  },
  presetActionBtnPhone: {
    flex: '1 1 140px',
    padding: '10px 8px',
    fontSize: 13,
  },
};
