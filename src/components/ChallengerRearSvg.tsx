import React from 'react';

export type LightMode = 'off' | 'solid' | 'blink' | 'pulse';

export interface ZoneConfig {
  color: string;
  mode: LightMode;
  speed: number;
}

export type LightSide = 'both' | 'left' | 'right';

interface ChallengerRearSvgProps {
  /** вся обводка — кольца обоих фонарей */
  outline: ZoneConfig;
  outlineSide: LightSide;
  /**
   * Ширина свечения обводки в процентах, считается от внешнего торца внутрь:
   * 100 — всё кольцо, 50 — только наружная половина, 60 — наружная и немного внутренней.
   */
  outlineSpan: number;
  /** яркость обводки в процентах: гасит и сам диод, и его ореол */
  outlineBrightness: number;
  /** внутренняя полоса наружных (крыльевых) половин фонарей */
  innerBar: ZoneConfig;
  innerSide: LightSide;
  /** внутренняя полоса половин фонарей на крышке багажника */
  trunkBar: ZoneConfig;
  trunkSide: LightSide;
  bodyColor: string;
}

/* ---------------------------------------------------------------------------
 * Геометрия снята пиксель-в-пиксель с фотографии public/challenger.jpg
 * (исходник 512x272 -> viewBox 1200x660, масштаб 3.2, центр кузова x = 600).
 *
 * Каждый фонарь — одно «кольцо-стадион», разрезанное вертикальным швом ровно
 * посередине. Наружный торец скруглён, внутренний сегмент тоже заканчивается
 * скруглением у центра. Внутри кольца идёт отдельная горизонтальная полоса
 * (на фото она не горит и выглядит серым отражателем).
 * ------------------------------------------------------------------------- */

const LAMP = {
  top: 237,
  bottom: 288,
  stroke: 14,
  /** внешний край левого фонаря (правый зеркально) */
  outerX: 218,
  /** край у центра, ближе к шильдику DODGE */
  innerX: 502,
  /** вертикальный шов, разрезающий фонарь пополам */
  seam: 360,
  seamHalf: 5,
};

const CL_TOP = LAMP.top + LAMP.stroke / 2; // 244
const CL_BOT = LAMP.bottom - LAMP.stroke / 2; // 281
const CAP_R = (CL_BOT - CL_TOP) / 2; // 18.5
const BAR_Y = (LAMP.top + LAMP.bottom) / 2; // 262.5
const BAR_H = 11;

/** левый фонарь, наружная половина: скруглённый торец слева, шов справа */
const capCx = LAMP.outerX + LAMP.stroke / 2 + CAP_R;
const RING_L_OUT =
  `M ${LAMP.seam - LAMP.seamHalf} ${CL_TOP} L ${capCx} ${CL_TOP} ` +
  `A ${CAP_R} ${CAP_R} 0 0 0 ${capCx} ${CL_BOT} L ${LAMP.seam - LAMP.seamHalf} ${CL_BOT}`;

/** левый фонарь, внутренняя половина: шов слева, скруглённый торец справа */
const capCxIn = LAMP.innerX - LAMP.stroke / 2 - CAP_R;
const RING_L_IN =
  `M ${LAMP.seam + LAMP.seamHalf} ${CL_TOP} L ${capCxIn} ${CL_TOP} ` +
  `A ${CAP_R} ${CAP_R} 0 0 1 ${capCxIn} ${CL_BOT} L ${LAMP.seam + LAMP.seamHalf} ${CL_BOT}`;

/** внутренние горизонтальные полосы (по две на каждый фонарь) */
const BAR_L_OUT = { x: 234, w: 121 };
const BAR_L_IN = { x: 365, w: 121 };

/** длина кольца одного фонаря по горизонтали — база для процента ширины свечения */
const LAMP_SPAN = LAMP.innerX - LAMP.outerX;
/** запас по краям маски, чтобы не срезать скруглённый торец и его ореол */
const GLOW_PAD = 24;

/** тёмная внутренность колец — именно она делает фонарь «кольцом», а не полосой */
const INT_TOP = LAMP.top + LAMP.stroke; // 251
const INT_H = LAMP.bottom - LAMP.top - LAMP.stroke * 2; // 23
const INTERIORS = [
  { x: 232, w: 123 },
  { x: 365, w: 123 },
];

const mirror = (x: number) => 1200 - x;

/** одно кольцо: толстая светящаяся трубка + тонкая белая сердцевина */
const Ring: React.FC<{ d: string; color: string }> = ({ d, color }) => (
  <>
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={LAMP.stroke}
      strokeLinecap="butt"
      strokeLinejoin="round"
    />
    <path
      d={d}
      fill="none"
      stroke="#ffffff"
      strokeOpacity="0.3"
      strokeWidth={LAMP.stroke * 0.28}
      strokeLinecap="butt"
      strokeLinejoin="round"
    />
  </>
);

/** внутренняя горизонтальная полоса фонаря */
const Bar: React.FC<{ x: number; w: number; color: string }> = ({ x, w, color }) => (
  <>
    <rect x={x} y={BAR_Y - BAR_H / 2} width={w} height={BAR_H} rx={BAR_H / 2} fill={color} />
    <rect
      x={x + 5}
      y={BAR_Y - 2}
      width={w - 10}
      height="3.4"
      rx="1.7"
      fill="#ffffff"
      opacity="0.5"
    />
  </>
);

/** одна светящаяся зона из пары внутренних полос (левая + правая сторона) */
const BarZone: React.FC<{
  bar: { x: number; w: number };
  color: string;
  side: LightSide;
  style: React.CSSProperties;
}> = ({ bar, color, side, style }) => {
  const xs: number[] = [];
  if (side === 'both' || side === 'left') xs.push(bar.x);
  if (side === 'both' || side === 'right') xs.push(mirror(bar.x + bar.w));
  return (
    <g style={style}>
      <g filter="url(#ledGlowInner)" opacity="0.85">
        {xs.map((x) => (
          <rect
            key={`halo-${x}`}
            x={x}
            y={BAR_Y - BAR_H / 2}
            width={bar.w}
            height={BAR_H}
            rx={BAR_H / 2}
            fill={color}
          />
        ))}
      </g>
      {xs.map((x) => (
        <Bar key={`bar-${x}`} x={x} w={bar.w} color={color} />
      ))}
    </g>
  );
};

export const ChallengerRearSvg: React.FC<ChallengerRearSvgProps> = ({
  outline,
  outlineSide,
  outlineSpan,
  outlineBrightness,
  innerBar,
  innerSide,
  trunkBar,
  trunkSide,
  bodyColor,
}) => {
  const getAnimationStyle = (config: ZoneConfig): React.CSSProperties => {
    if (config.mode === 'off') {
      return { opacity: 0, transition: 'opacity 0.15s ease' };
    }
    if (config.mode === 'solid') {
      return { opacity: 1, transition: 'opacity 0.15s ease' };
    }
    if (config.mode === 'blink') {
      return { animation: `tailBlink ${config.speed}ms steps(2, start) infinite` };
    }
    return { animation: `tailPulse ${config.speed * 1.6}ms ease-in-out infinite` };
  };

  /**
   * Окно свечения обводки: прямоугольники отсекают кольцо, оставляя светиться
   * только долю outlineSpan, отсчитанную от внешнего торца фонаря к центру.
   * Маска стоит ВНУТРИ фильтра, поэтому ореол нормально расплывается за срез.
   */
  const spanPct = Math.max(0, Math.min(100, outlineSpan));
  const litLen = (LAMP_SPAN * spanPct) / 100;
  /** на 100% срез не нужен — отодвигаем край маски, чтобы не трогать торец */
  const endPad = spanPct >= 100 ? GLOW_PAD : 0;
  /**
   * Яркость: сама трубка гаснет линейно (диод остаётся виден даже на минимуме),
   * а ореол падает быстрее — слабый диод почти не даёт засветки на панели.
   */
  const bright = Math.max(0, Math.min(100, outlineBrightness)) / 100;
  const tubeOpacity = 0.2 + 0.8 * bright;
  const haloOpacity = Math.pow(bright, 1.5);

  const spanRects: { x: number; w: number }[] = [];
  if (outlineSide !== 'right') {
    spanRects.push({ x: LAMP.outerX - GLOW_PAD, w: litLen + GLOW_PAD + endPad });
  }
  if (outlineSide !== 'left') {
    spanRects.push({
      x: mirror(LAMP.outerX + litLen) - endPad,
      w: litLen + GLOW_PAD + endPad,
    });
  }

  return (
    <svg
      viewBox="0 0 1200 660"
      style={{ width: '100%', height: 'auto', display: 'block' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <style>{`
        @keyframes tailBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0; }
        }
        @keyframes tailPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.15; }
        }
      `}</style>

      <defs>
        {/* ----- фон: туманное утро, трасса в дымке ----- */}
        <linearGradient id="skyFog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#aeb6bd" />
          <stop offset="45%" stopColor="#c3c9ce" />
          <stop offset="100%" stopColor="#d2d6d9" />
        </linearGradient>

        <linearGradient id="roadFog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b9bec3" />
          <stop offset="18%" stopColor="#8d9398" />
          <stop offset="55%" stopColor="#6c7277" />
          <stop offset="100%" stopColor="#53585d" />
        </linearGradient>

        <radialGradient id="underShadow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#000000" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>

        {/* ----- кузов ----- */}
        <linearGradient id="bodyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="14%" stopColor="#000000" stopOpacity="0.04" />
          <stop offset="46%" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="70%" stopColor="#000000" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.5" />
        </linearGradient>

        <linearGradient id="flareL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="10%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="flareR" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="10%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.12" />
        </linearGradient>

        {/* светлая кромка кузова над панелью фонарей */}
        <linearGradient id="ledgeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
        </linearGradient>

        <linearGradient id="glassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8d9b9e" />
          <stop offset="26%" stopColor="#64737a" />
          <stop offset="70%" stopColor="#47555c" />
          <stop offset="100%" stopColor="#36434a" />
        </linearGradient>

        <linearGradient id="panelGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0c10" />
          <stop offset="35%" stopColor="#15181e" />
          <stop offset="100%" stopColor="#07090c" />
        </linearGradient>

        <linearGradient id="spoilerGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d0f13" />
          <stop offset="60%" stopColor="#171a20" />
          <stop offset="100%" stopColor="#05070a" />
        </linearGradient>

        <linearGradient id="tipGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9aa3ac" />
          <stop offset="40%" stopColor="#434a52" />
          <stop offset="100%" stopColor="#1a1e24" />
        </linearGradient>

        {/* ----- свечение диодов: только ореол, резкая трубка рисуется отдельно ----- */}
        <filter id="ledGlowOuter" x="-70%" y="-260%" width="240%" height="620%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b2" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="b3" />
          <feMerge>
            <feMergeNode in="b3" />
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
          </feMerge>
        </filter>

        <filter id="ledGlowInner" x="-70%" y="-380%" width="240%" height="860%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b2" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="b3" />
          <feMerge>
            <feMergeNode in="b3" />
            <feMergeNode in="b2" />
            <feMergeNode in="b1" />
          </feMerge>
        </filter>

        <filter id="softBlur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="heavyBlur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <clipPath id="outlineSpanClip">
          {spanRects.map((r) => (
            <rect
              key={`span-${r.x}`}
              x={r.x}
              y={LAMP.top - GLOW_PAD}
              width={r.w}
              height={LAMP.bottom - LAMP.top + GLOW_PAD * 2}
            />
          ))}
        </clipPath>
      </defs>

      {/* ===== 1. ФОН ===== */}
      <rect width="1200" height="660" fill="url(#skyFog)" />

      {/* лес в тумане */}
      <g filter="url(#heavyBlur)" opacity="0.5">
        <path d="M -20 258 L 60 140 L 130 236 L 196 110 L 258 258 Z" fill="#78828a" />
        <path d="M 950 258 L 1020 128 L 1098 240 L 1164 150 L 1240 258 Z" fill="#78828a" />
      </g>

      {/* дорога */}
      <path d="M 0 262 L 1200 262 L 1200 660 L 0 660 Z" fill="url(#roadFog)" />

      {/* отбойники вдоль обочин */}
      <g filter="url(#softBlur)" opacity="0.9">
        <path d="M 0 352 L 200 266 L 200 284 L 0 386 Z" fill="#c8ccd0" />
        <path d="M 0 404 L 200 292 L 200 302 L 0 440 Z" fill="#989ea4" />
        <path d="M 1200 340 L 1004 264 L 1004 282 L 1200 374 Z" fill="#c8ccd0" />
        <path d="M 1200 392 L 1004 290 L 1004 300 L 1200 428 Z" fill="#989ea4" />
      </g>

      {/* двойная жёлтая разметка слева, белая справа */}
      <g filter="url(#softBlur)">
        <path d="M -12 660 L 96 470 L 120 470 L 28 660 Z" fill="#d6b948" opacity="0.8" />
        <path d="M 46 660 L 138 470 L 156 470 L 82 660 Z" fill="#d6b948" opacity="0.8" />
        <path d="M 1212 616 L 1106 458 L 1086 458 L 1180 630 Z" fill="#e6e9eb" opacity="0.55" />
      </g>

      {/* влажный блик асфальта */}
      <ellipse cx="600" cy="598" rx="470" ry="54" fill="#a6acb2" opacity="0.16" filter="url(#softBlur)" />

      {/* ===== 2. ТЕНЬ И КОЛЁСА ===== */}
      <ellipse cx="600" cy="612" rx="430" ry="46" fill="url(#underShadow)" />

      <g fill="#16191e">
        <path d="M 162 482 L 276 482 L 270 626 Q 266 642 244 642 L 188 642 Q 166 640 162 622 Z" />
        <path d="M 924 482 L 1038 482 L 1038 622 Q 1034 640 1012 642 L 956 642 Q 934 642 930 626 Z" />
      </g>
      <g stroke="#23282f" strokeWidth="2.5" opacity="0.6" fill="none">
        <path d="M 184 488 L 194 636 M 212 488 L 218 636 M 242 488 L 244 636" />
        <path d="M 1016 488 L 1006 636 M 988 488 L 982 636 M 958 488 L 956 636" />
      </g>

      {/* ===== 3. КУЗОВ ===== */}
      <path
        d="M 232 150
           C 246 112, 298 68, 392 51
           Q 600 34 808 51
           C 902 68, 954 112, 968 150
           C 1002 198, 1030 262, 1038 332
           C 1043 394, 1042 444, 1040 470
           C 1039 496, 1034 516, 1022 524
           L 178 524
           C 166 516, 161 496, 160 470
           C 158 444, 157 394, 162 332
           C 170 262, 198 198, 232 150 Z"
        fill={bodyColor}
      />
      <path
        d="M 232 150
           C 246 112, 298 68, 392 51
           Q 600 34 808 51
           C 902 68, 954 112, 968 150
           C 1002 198, 1030 262, 1038 332
           C 1043 394, 1042 444, 1040 470
           C 1039 496, 1034 516, 1022 524
           L 178 524
           C 166 516, 161 496, 160 470
           C 158 444, 157 394, 162 332
           C 170 262, 198 198, 232 150 Z"
        fill="url(#bodyGrad)"
      />

      {/* раздутые крылья widebody — яркая кромка по бокам */}
      <path
        d="M 232 150 C 198 198, 170 262, 162 332 C 157 394, 158 444, 160 470
           C 161 496, 166 516, 178 524 L 268 524 C 250 452, 248 320, 300 150 Z"
        fill="url(#flareL)"
      />
      <path
        d="M 968 150 C 1002 198, 1030 262, 1038 332 C 1043 394, 1042 444, 1040 470
           C 1039 496, 1034 516, 1022 524 L 932 524 C 950 452, 952 320, 900 150 Z"
        fill="url(#flareR)"
      />

      {/* горизонтальная подсечка бампера */}
      <path d="M 176 392 Q 600 380 1024 392" fill="none" stroke="#000000" strokeOpacity="0.14" strokeWidth="3" />
      <path d="M 176 398 Q 600 386 1024 398" fill="none" stroke="#ffffff" strokeOpacity="0.28" strokeWidth="2" />

      {/* ===== 4. ЗАДНЕЕ СТЕКЛО ===== */}
      <path
        d="M 318 76 Q 600 38 882 76 C 902 100, 918 126, 930 152 L 270 152 C 282 126, 298 100, 318 76 Z"
        fill="#0b0d11"
      />
      <path
        d="M 330 83 Q 600 47 870 83 C 888 105, 903 128, 914 151 L 286 151 C 297 128, 312 105, 330 83 Z"
        fill="url(#glassGrad)"
      />
      <g stroke="#9fb0b6" strokeOpacity="0.12" strokeWidth="1.5" fill="none">
        <path d="M 316 100 Q 600 70 884 100" />
        <path d="M 310 114 Q 600 84 890 114" />
        <path d="M 304 128 Q 600 98 896 128" />
        <path d="M 298 142 Q 600 112 902 142" />
      </g>
      {/* блики на подголовниках, как на фото */}
      <g fill="#cfe4e2" opacity="0.85">
        <path d="M 440 108 L 500 106 L 506 134 L 492 128 L 468 134 L 444 130 Z" />
        <path d="M 606 104 L 672 102 L 684 132 L 660 126 L 630 132 L 610 126 Z" />
      </g>
      {/* антенна-плавник */}
      <path d="M 590 36 L 600 16 L 610 36 Z" fill="#14171d" />

      {/* ===== 5. СПОЙЛЕР + СВЕТЛАЯ КРОМКА ===== */}
      <path
        d="M 233 151 L 967 151 C 982 164, 994 178, 1002 192 L 198 192 C 206 178, 218 164, 233 151 Z"
        fill="url(#spoilerGrad)"
      />
      <path d="M 236 153 Q 600 146 964 153" fill="none" stroke="#49525c" strokeOpacity="0.55" strokeWidth="2" />

      <text
        x="872"
        y="182"
        fill="#aab2bb"
        fontSize="16"
        fontWeight="800"
        fontStyle="italic"
        letterSpacing="1"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        SRT
      </text>
      <ellipse cx="944" cy="175" rx="16" ry="9" fill="#99a1aa" opacity="0.5" />

      <path
        d="M 198 192 L 1002 192 C 1006 197, 1009 202, 1011 207 L 189 207 C 191 202, 194 197, 198 192 Z"
        fill={bodyColor}
      />
      <path
        d="M 198 192 L 1002 192 C 1006 197, 1009 202, 1011 207 L 189 207 C 191 202, 194 197, 198 192 Z"
        fill="url(#ledgeGrad)"
      />

      {/* ===== 6. ЧЁРНАЯ ПАНЕЛЬ ФОНАРЕЙ ВО ВСЮ ШИРИНУ ===== */}
      <path
        d="M 192 207
           L 1008 207
           C 1026 212, 1037 238, 1039 268
           L 1039 296
           C 1039 304, 1034 309, 1026 309
           L 174 309
           C 166 309, 161 304, 161 296
           L 161 268
           C 163 238, 174 212, 192 207 Z"
        fill="url(#panelGrad)"
      />
      <path d="M 200 214 Q 600 209 1000 214" fill="none" stroke="#525c69" strokeOpacity="0.4" strokeWidth="3" />
      <path d="M 178 305 Q 600 299 1022 305" fill="none" stroke="#39414c" strokeOpacity="0.5" strokeWidth="2" />

      {/* центральная ниша с шильдиком DODGE */}
      <rect x="508" y="226" width="184" height="66" rx="7" fill="#12151b" />
      <rect x="508" y="226" width="184" height="10" rx="5" fill="#333b45" opacity="0.4" />
      <text
        x="604"
        y="271"
        textAnchor="middle"
        fill="#aeb6c0"
        fontSize="15"
        fontWeight="700"
        letterSpacing="14"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        DODGE
      </text>

      {/* ===== 7. ФОНАРИ ===== */}
      {/* 7.1 негорящие кольца — тёмный отражатель под стеклом */}
      <g>
        {[RING_L_OUT, RING_L_IN].map((d, i) => (
          <g key={`off-ring-${i}`} fill="none" stroke="#212429" strokeWidth={LAMP.stroke}>
            <path d={d} />
            <path d={d} transform="translate(1200,0) scale(-1,1)" />
          </g>
        ))}
      </g>

      {/* 7.2 СЛОЙ 1 — ореол обводки */}
      {/* opacity висит на внутренней группе: inline style режима перебил бы атрибут */}
      <g filter="url(#ledGlowOuter)" style={getAnimationStyle(outline)}>
        <g clipPath="url(#outlineSpanClip)" opacity={haloOpacity}>
          {[RING_L_OUT, RING_L_IN].map((d, i) => (
            <g key={`halo-${i}`} fill="none" stroke={outline.color} strokeWidth={LAMP.stroke}>
              <path d={d} />
              <path d={d} transform="translate(1200,0) scale(-1,1)" />
            </g>
          ))}
        </g>
      </g>

      {/* 7.3 тёмная внутренность колец */}
      <g fill="#0b0d12">
        {INTERIORS.map((s, i) => (
          <g key={`int-${i}`}>
            <rect x={s.x} y={INT_TOP} width={s.w} height={INT_H} rx={INT_H / 2} />
            <rect x={mirror(s.x + s.w)} y={INT_TOP} width={s.w} height={INT_H} rx={INT_H / 2} />
          </g>
        ))}
      </g>

      {/* 7.4 СЛОЙ 1 — резкая светящаяся трубка */}
      <g style={getAnimationStyle(outline)}>
        <g clipPath="url(#outlineSpanClip)" opacity={tubeOpacity}>
          <Ring d={RING_L_OUT} color={outline.color} />
          <Ring d={RING_L_IN} color={outline.color} />
          <g transform="translate(1200,0) scale(-1,1)">
            <Ring d={RING_L_OUT} color={outline.color} />
            <Ring d={RING_L_IN} color={outline.color} />
          </g>
        </g>
      </g>

      {/* 7.5 негорящие внутренние полосы — светло-серый отражатель, как на фото */}
      <g>
        {[BAR_L_OUT, BAR_L_IN].map((b, i) => (
          <g key={`off-bar-${i}`}>
            <rect x={b.x} y={BAR_Y - BAR_H / 2} width={b.w} height={BAR_H} rx={BAR_H / 2} fill="#6d7682" />
            <rect x={mirror(b.x + b.w)} y={BAR_Y - BAR_H / 2} width={b.w} height={BAR_H} rx={BAR_H / 2} fill="#6d7682" />
            <rect x={b.x + 5} y={BAR_Y - 2} width={b.w - 10} height="3.4" rx="1.7" fill="#a4adb9" />
            <rect x={mirror(b.x + b.w) + 5} y={BAR_Y - 2} width={b.w - 10} height="3.4" rx="1.7" fill="#a4adb9" />
          </g>
        ))}
      </g>

      {/* 7.6 СЛОЙ 2 — внутренняя полоса наружных (крыльевых) половин фонарей */}
      <BarZone
        bar={BAR_L_OUT}
        color={innerBar.color}
        side={innerSide}
        style={getAnimationStyle(innerBar)}
      />

      {/* 7.7 СЛОЙ 3 — внутренняя полоса половин фонарей на крышке багажника */}
      <BarZone
        bar={BAR_L_IN}
        color={trunkBar.color}
        side={trunkSide}
        style={getAnimationStyle(trunkBar)}
      />

      {/* 7.8 вертикальный шов, разрезающий каждый фонарь пополам */}
      <rect
        x={LAMP.seam - LAMP.seamHalf}
        y={LAMP.top - 4}
        width={LAMP.seamHalf * 2}
        height={LAMP.bottom - LAMP.top + 8}
        fill="#0b0e13"
      />
      <rect
        x={mirror(LAMP.seam + LAMP.seamHalf)}
        y={LAMP.top - 4}
        width={LAMP.seamHalf * 2}
        height={LAMP.bottom - LAMP.top + 8}
        fill="#0b0e13"
      />

      {/* ===== 8. БАМПЕР: НИША НОМЕРА И КАТАФОТЫ ===== */}
      <path d="M 477 397 L 723 397 L 716 471 L 484 471 Z" fill="#ffffff" fillOpacity="0.16" />
      <path d="M 489 397 L 711 397 L 706 471 L 494 471 Z" fill="#000000" fillOpacity="0.3" />

      <rect x="528" y="405" width="144" height="60" rx="4" fill="#0a0c11" stroke="#8d96a1" strokeWidth="2" />
      <text
        x="586"
        y="444"
        textAnchor="middle"
        fill="#c6ced8"
        fontSize="16"
        fontWeight="700"
        letterSpacing="3"
        fontFamily="Arial, Helvetica, sans-serif"
      >
        DODGE
      </text>
      <path d="M 648 428 L 660 428 L 650 452 L 638 452 Z" fill="#c0272d" />
      <path d="M 663 428 L 669 428 L 659 452 L 653 452 Z" fill="#c0272d" />

      <rect x="237" y="441" width="146" height="19" rx="9.5" fill="#55171a" />
      <rect x="817" y="441" width="146" height="19" rx="9.5" fill="#55171a" />
      <rect x="248" y="446" width="124" height="6" rx="3" fill="#99252b" opacity="0.85" />
      <rect x="828" y="446" width="124" height="6" rx="3" fill="#99252b" opacity="0.85" />

      {/* ===== 9. НИЖНИЙ ДИФФУЗОР И ВЫХЛОП ===== */}
      <path
        d="M 168 468 Q 600 458 1032 468
           C 1024 508, 1004 546, 964 566
           L 236 566
           C 196 546, 176 508, 168 468 Z"
        fill="#090b0f"
      />
      <path d="M 180 474 Q 600 464 1020 474" fill="none" stroke="#2a3038" strokeOpacity="0.6" strokeWidth="2" />
      <path
        d="M 268 560 Q 600 544 932 560"
        fill="none"
        stroke="#1b2027"
        strokeWidth="9"
        strokeLinecap="round"
      />

      {[262, 826].map((x) => (
        <g key={`tip-${x}`}>
          <rect x={x} y="490" width="112" height="42" rx="13" fill="url(#tipGrad)" />
          <rect x={x + 6} y="496" width="100" height="30" rx="9" fill="#05070a" />
          <rect x={x + 10} y="498" width="92" height="4" rx="2" fill="#b4bcc5" opacity="0.5" />
        </g>
      ))}

      {/* светлая кромка крыла поверх диффузора, как на фото */}
      <path
        d="M 160 470 C 161 496, 166 516, 178 524 L 198 524 C 186 512, 180 494, 179 470 Z"
        fill={bodyColor}
        opacity="0.9"
      />
      <path
        d="M 1040 470 C 1039 496, 1034 516, 1022 524 L 1002 524 C 1014 512, 1020 494, 1021 470 Z"
        fill={bodyColor}
        opacity="0.9"
      />
    </svg>
  );
};
