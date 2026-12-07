import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';

function frostingRow(x0, x1, y, r, step, fill) {
  const circles = [];
  for (let x = x0; x <= x1; x += step) {
    circles.push(
      html`<circle
        key=${x + '-' + y}
        cx=${x}
        cy=${y}
        r=${r}
        fill=${fill}
        stroke="#2a2a2a"
        strokeWidth="1.2"
      />`
    );
  }
  return circles;
}

function swagPath(x0, x1, y, step, depth) {
  let d = `M${x0},${y}`;
  for (let x = x0; x < x1; x += step) {
    d += ` Q${x + step / 2},${y + depth} ${x + step},${y}`;
  }
  return d;
}

function Cherry({ x, y }) {
  return html`
    <g>
      <path d=${`M${x},${y - 8} q4,-14 12,-16`} fill="none" stroke="#3b5a2a" strokeWidth="2" />
      <circle cx=${x} cy=${y} r="9" fill="#b3203f" stroke="#2a2a2a" strokeWidth="1.5" />
      <circle cx=${x - 3} cy=${y - 3} r="2.4" fill="#fff" opacity=".7" />
    </g>
  `;
}

export function Cake({ n, bend }) {
  const count = CONFIG.candles;
  const xs = Array.from({ length: count }, (_, i) =>
    count === 1 ? 200 : 130 + (140 / (count - 1)) * i
  );

  return html`
    <svg
      viewBox="0 0 400 380"
      role="img"
      aria-label=${`Pink birthday cake with ${count - n} lit candles`}
    >
      <defs>
        <pattern
          id="stripe"
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(35)"
        >
          <rect width="10" height="10" fill="#fff" />
          <rect width="5" height="10" fill="#ef9fb4" />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#ffd37a" stopOpacity=".9" />
          <stop offset="1" stopColor="#ffd37a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="200" cy="348" rx="188" ry="24" fill="#0002" />
      <ellipse cx="200" cy="338" rx="186" ry="26" fill="#fffaf0" stroke="#2a2a2a" strokeWidth="2" />
      <ellipse
        cx="200"
        cy="338"
        rx="150"
        ry="19"
        fill="none"
        stroke="#2a2a2a"
        strokeWidth="1"
        strokeDasharray="2 5"
      />

      <rect x="50" y="215" width="300" height="112" rx="8" fill="#f4bfcc" stroke="#2a2a2a" strokeWidth="2" />
      <path d=${swagPath(50, 350, 246, 37.5, 26)} fill="none" stroke="#c9627f" strokeWidth="3.5" strokeLinecap="round" />
      ${[...Array(7)].map(
        (_, i) => html`
          <circle
            key=${i}
            cx=${87.5 + i * 37.5}
            cy="246"
            r="4"
            fill="#fff"
            stroke="#c9627f"
            strokeWidth="1.5"
          />
        `
      )}
      ${frostingRow(62, 338, 326, 10, 24, '#fbe0e7')}
      ${frostingRow(62, 338, 215, 8, 24, '#fbe0e7')}

      <rect x="95" y="134" width="210" height="88" rx="8" fill="#f8cdd8" stroke="#2a2a2a" strokeWidth="2" />
      <path d=${swagPath(95, 305, 162, 35, 20)} fill="none" stroke="#c9627f" strokeWidth="3" strokeLinecap="round" />
      ${[...Array(5)].map(
        (_, i) => html`
          <circle
            key=${i}
            cx=${130 + i * 35}
            cy="162"
            r="3.5"
            fill="#fff"
            stroke="#c9627f"
            strokeWidth="1.3"
          />
        `
      )}
      ${frostingRow(107, 293, 221, 8, 18, '#fbe0e7')}
      ${frostingRow(107, 293, 134, 7, 18, '#fbe0e7')}

      <rect x="171" y="190" width="58" height="22" rx="3" fill="#fffaf0" stroke="#2a2a2a" strokeWidth="1.2" />
      <text
        x="200"
        y="206"
        textAnchor="middle"
        fontFamily="Pinyon Script,cursive"
        fontSize="17"
        fill="#b84a68"
      >
        ${CONFIG.name}
      </text>

      ${[72, 104, 296, 328].map((x) => html`<${Cherry} key=${x} x=${x} y=${206} />`)}

      ${xs.map((x, i) => {
        const lit = i >= n;
        return html`
          <g key=${i} transform=${`translate(${x},0)`}>
            <rect
              x="-5"
              y="92"
              width="10"
              height="42"
              rx="2"
              fill="url(#stripe)"
              stroke="#2a2a2a"
              strokeWidth="1.5"
            />
            <path d="M0,92 L0,84" stroke="#2a2a2a" strokeWidth="1.6" />
            <g
              className="bend"
              style=${{
                opacity: lit ? 1 : 0,
                transformOrigin: '0px 84px',
                transform: `rotate(${bend * (26 + i * 5)}deg) scale(${1 - bend * 0.15},${1 + bend * 0.12})`
              }}
            >
              <circle cx="0" cy="72" r="17" fill="url(#glow)" />
              <g
                className="fl"
                style=${{
                  animationDelay: i * 0.13 + 's',
                  animationDuration: 0.6 + i * 0.07 + 's'
                }}
              >
                <path d="M0,84 C-8,78 -9,69 0,54 C9,69 8,78 0,84Z" fill="#ffae3c" />
                <path d="M0,84 C-4,80 -4,75 0,67 C4,75 4,80 0,84Z" fill="#fff4b8" />
              </g>
            </g>
            ${!lit &&
            html`<path
              className="smoke"
              d="M0,84 C-7,70 7,60 0,44 C-6,34 6,26 0,12"
              style=${{ animationDelay: '.05s' }}
            />`}
          </g>
        `;
      })}
    </svg>
  `;
}

