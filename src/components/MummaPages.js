import { html } from '../lib/html.js';
import { CONFIG } from '../config.js';
import { Foot, Top } from './PageChrome.js';
import { STICKERS } from '../lib/stickers.js';

export function Reasons() {
  return html`<article className="paper mumma-feature" aria-label="A few reasons I love you">
    <${Top} right="THE LOVE NOTES" />
    <p className="mag-kicker">AN INCOMPLETE LIST</p>
    <h2 className="feature-title">A few reasons<br />I love you,<br /><span>Mumma.</span></h2>
    <p className="feature-deck">I could fill this entire newspaper. Here’s a start.</p>
    <ol className="reasons-list">${CONFIG.reasons.map((reason, i) => html`<li key=${i}><span>${String(i + 1).padStart(2, '0')}</span><p>${reason}</p></li>`)}</ol>
    <img className="mag-sticker" src=${STICKERS[1].src} alt="" /><${Foot} n=${5} />
  </article>`;
}

export function HomeNotes() {
  return html`<article className="paper mumma-feature" aria-label="The meaning of home">
    <${Top} right="THE HOME EDITION" /><p className="mag-kicker">NO ADDRESS NEEDED</p>
    <h2 className="feature-title">Home is<br /><span>where you are.</span></h2>
    <div className="home-postcard"><span>TO: MY FAVOURITE PERSON</span><p>Mumma,<br />some things just feel like you.</p><img src=${STICKERS[2].src} alt="" /></div>
    <div className="home-notes">${CONFIG.homeNotes.map((item) => html`<section key=${item.title}><h3>${item.title}</h3><p>${item.note}</p></section>`)}</div>
    <p className="handwritten-line">Wherever life takes me, I’ll always be your kid.</p><${Foot} n=${6} />
  </article>`;
}

export function BirthdayWishes() {
  return html`<article className="paper mumma-feature wishes-page" aria-label="My birthday wishes for Mumma">
    <${Top} right="THE WISH LIST" /><p className="mag-kicker">YOU MAKE WISHES FOR EVERYONE ELSE</p>
    <h2 className="feature-title">These ones<br />are <span>for you.</span></h2>
    <p className="feature-deck">Mumma, this year I wish you…</p>
    <div className="birthday-wishes">${CONFIG.birthdayWishes.map((wish, i) => html`<div key=${i}><span aria-hidden="true">✧</span><p>${wish}</p></div>`)}</div>
    <blockquote className="mumma-quote">You deserve to be cared for as much as you care for us.</blockquote><${Foot} n=${8} />
  </article>`;
}

export function LittleThings({ onNavigate }) {
  return html`<article className="paper mumma-feature" aria-label="A birthday afternoon together">
    <${Top} right="LET’S MAKE A DAY OF IT" /><p className="mag-kicker">NO BIG PLANS REQUIRED</p>
    <h2 className="feature-title">A whole day<br />of <span>Mumma things.</span></h2>
    <p className="feature-deck">Today’s only rule: you get to choose.</p>
    <div className="birthday-itinerary">
      <div><span>FIRST</span><h3>A song, just for you.</h3><p>Your music. Your volume. I’m on chai duty.</p><button className="lnk" onClick=${() => onNavigate('music')}>Put a record on →</button></div>
      <div><span>THEN</span><h3>A few silly pictures.</h3><p>One sensible photo. And then all the funny ones.</p><button className="lnk" onClick=${() => onNavigate('photobooth')}>Make our photo strip →</button></div>
      <div><span>ONE MORE THING</span><h3>A little friendly competition.</h3><p>I made you a cricket game. Birthday girl bats first.</p><button className="lnk" onClick=${() => onNavigate('cricket')}>Your innings, Mumma →</button></div>
    </div><p className="handwritten-line">The best part is doing it with you. ♡</p><${Foot} n=${9} />
  </article>`;
}
