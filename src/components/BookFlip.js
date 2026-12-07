import { html, useRef } from '../lib/html.js';

function PaperBack() {
  return html`<div className="paper paper--back" aria-hidden="true"></div>`;
}

export function BookFlip({
  desk,
  page,
  flip,
  flipDurationMs,
  shiftPercent,
  canPrev,
  canNext,
  showCorners,
  onStep,
  renderPage,
  pageCount = 4
}) {
  const touchStartRef = useRef(null);

  const lastPage = pageCount - 1;
  const slots = (q) => {
    if (!desk) return [q];
    if (q === 0) return [null, 0];
    if (q === lastPage) return [lastPage, null];
    const left = q % 2 === 1 ? q : q - 1;
    return [left, left + 1];
  };

  const activeCur = flip ? flip.to : page;
  const isCover = desk && activeCur === 0;
  const isBack = desk && activeCur === lastPage;

  let leftPage = null;
  let rightPage = null;
  let leafNode = null;
  let shadowOnLeft = false;
  let shadowOnRight = false;

  if (!flip) {
    [leftPage, rightPage] = slots(page).map((i) => renderPage(i, false));
  } else {
    const fromSlots = slots(flip.from);
    const toSlots = slots(flip.to);
    const fwd = flip.to > flip.from;
    const frozen = (i) => renderPage(i, true);

    const makeLeaf = (cls, front, back) => html`
      <div className=${'leaf ' + cls} key=${`${flip.from}-${flip.to}`} aria-hidden="true">
        <div className="face front">${front || html`<${PaperBack} />`}</div>
        <div className="face bk">${back || html`<${PaperBack} />`}</div>
      </div>
    `;

    if (desk) {
      if (fwd) {
        leftPage = frozen(fromSlots[0]);
        rightPage = frozen(toSlots[1]);
        leafNode = makeLeaf('f', frozen(fromSlots[1]), frozen(toSlots[0]));
        shadowOnLeft = fromSlots[0] !== null;
      } else {
        leftPage = frozen(toSlots[0]);
        rightPage = frozen(fromSlots[1]);
        leafNode = makeLeaf('b', frozen(fromSlots[0]), frozen(toSlots[1]));
        shadowOnRight = fromSlots[1] !== null;
      }
    } else {
      if (fwd) {
        leftPage = frozen(toSlots[0]);
        leafNode = makeLeaf('f', frozen(fromSlots[0]), null);
        shadowOnLeft = true;
      } else {
        leftPage = frozen(fromSlots[0]);
        leafNode = makeLeaf('mb', frozen(toSlots[0]), null);
        shadowOnLeft = true;
      }
    }
  }

  function handleTouchStart(e) {
    if (flip || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
  }

  function handleTouchEnd(e) {
    if (flip || !touchStartRef.current || e.changedTouches.length !== 1) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;

    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      if (dx < 0 && canNext) onStep(1);
      else if (dx > 0 && canPrev) onStep(-1);
    }
  }

  const bookClasses = [
    'book',
    desk ? '' : 'm',
    isCover ? 'is-cover' : '',
    isBack ? 'is-back' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return html`
    <div
      className="book-stage"
      onTouchStart=${handleTouchStart}
      onTouchEnd=${handleTouchEnd}
    >
      <div
        className=${bookClasses}
        style=${{
          transform: `translateX(${shiftPercent}%)`,
          '--flip-ms': `${flipDurationMs}ms`
        }}
        inert=${flip ? '' : undefined}
      >
        <div className="half L">
          ${leftPage}
          ${shadowOnLeft && html`<div className="cast-shadow cast-shadow--L" aria-hidden="true"></div>`}
          ${!flip &&
          showCorners &&
          canPrev &&
          html`
            <button
              className="corner-turn corner-turn--prev"
              onClick=${() => onStep(-1)}
              aria-label="Turn to previous page"
              title="Previous page"
            ></button>
          `}
          ${!desk &&
          !flip &&
          showCorners &&
          canNext &&
          html`
            <button
              className="corner-turn corner-turn--next"
              onClick=${() => onStep(1)}
              aria-label="Turn to next page"
              title="Next page"
            ></button>
          `}
        </div>

        ${desk &&
        html`
          <div className="half R">
            ${rightPage}
            ${shadowOnRight && html`<div className="cast-shadow cast-shadow--R" aria-hidden="true"></div>`}
            ${!flip &&
            showCorners &&
            canNext &&
            html`
              <button
                className="corner-turn corner-turn--next"
                onClick=${() => onStep(1)}
                aria-label="Turn to next page"
                title="Next page"
              ></button>
            `}
          </div>
        `}

        ${leafNode}
      </div>
    </div>
  `;
}
