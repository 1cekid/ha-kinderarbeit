import { css } from "lit";

export const styles = css`
  :host {
    --ink: light-dark(#1d2b3f, #f3efe4);
    --paper: light-dark(#fffdf6, #2c394c);
    --muted: light-dark(#5a6372, #aeb8c7);
    --rule: light-dark(#d5cfbf, #4a5a70);
    --red: light-dark(#bd2f27, #ff8b80);
    --yellow: #f7c325;
    --dark: #1d2b3f;
    --title: "Kinderarbeit Grandstander", var(--ha-font-family-body, sans-serif);
    display: block;
  }
  * {
    box-sizing: border-box;
    min-width: 0;
  }
  ha-card {
    /* Any color works for a child: dark enough for white text. */
    --head: color-mix(in oklab, var(--kid) 70%, #101c2c);
    --head: oklch(from var(--kid) min(l, 0.45) min(c, 0.15) h);
    --body: light-dark(
      color-mix(in oklab, var(--head) 20%, #fff),
      color-mix(in oklab, var(--head) 30%, #151c27)
    );
    --ha-card-border-radius: 18px;
    display: block;
    overflow: hidden;
    border: 0;
    background: var(--body);
    color: var(--ink);
    font: 500 16px/1.35 "Kinderarbeit Rubik", var(--ha-font-family-body, sans-serif);
    user-select: none;
    -webkit-user-select: none;
  }
  ha-card.empty {
    padding: 24px;
    background: var(--ha-card-background, var(--card-background-color));
    color: var(--primary-text-color);
  }
  ha-icon {
    --mdc-icon-size: 1em;
    display: inline-flex;
    flex: none;
    line-height: 1;
  }
  h2,
  h3,
  .amount,
  .press,
  .none,
  .seal,
  .sum {
    font-family: var(--title);
    font-weight: 800;
  }
  h2,
  h3 {
    margin: 0;
    line-height: 1.1;
  }
  button {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  button:focus-visible,
  input:focus-visible,
  textarea:focus-visible {
    outline: 3px solid var(--ink);
    outline-offset: 2px;
  }
  small {
    color: var(--muted);
    font-size: 14px;
  }
  .amount {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  header {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 18px 16px 16px;
    background: var(--head);
    color: #fff;
  }
  .badge {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 56px;
    height: 64px;
    padding-top: 9px;
    border-radius: 9px;
    background: #fffdf6;
    color: var(--dark);
    font: 800 34px/1 var(--title);
  }
  .badge::before {
    position: absolute;
    top: 5px;
    width: 18px;
    height: 5px;
    border-radius: 4px;
    background: var(--head);
    content: "";
  }
  .badge img {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    object-fit: cover;
  }
  .who {
    flex: 1;
  }
  h2 {
    overflow: hidden;
    font-size: 25px;
    text-overflow: ellipsis;
  }
  .marks {
    --mark-open: #ffffffa6;
    --mark-done: var(--yellow);
    margin-top: 8px;
  }
  .pts {
    display: flex;
    flex: none;
    align-items: center;
    min-height: 50px;
    padding: 0 14px 0 24px;
    border-radius: 8px;
    background: var(--yellow);
    color: var(--dark);
    font-size: 23px;
    clip-path: polygon(14px 0, 100% 0, 100% 100%, 14px 100%, 0 50%);
  }
  button.pts {
    flex-direction: column;
    justify-content: center;
    gap: 3px;
    min-height: 58px;
    line-height: 1;
  }
  button.pts:active {
    transform: scale(0.94);
  }
  .to-shop {
    display: flex;
    align-items: center;
    gap: 3px;
    font: 700 13px/1 "Kinderarbeit Rubik", var(--ha-font-family-body, sans-serif);
  }
  .pts.debt {
    background: #dcd8ce;
    color: #4b5360;
  }

  .tabs {
    display: flex;
    gap: 4px;
    padding: 0 12px;
    background: var(--head);
  }
  .tabs button {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 48px;
    border-radius: 12px 12px 0 0;
    color: #fff;
    font-weight: 700;
  }
  .tabs button:focus-visible {
    outline-color: var(--yellow);
    outline-offset: -4px;
  }
  .tabs ha-icon {
    font-size: 22px;
  }
  .tabs [aria-selected="true"] {
    background: var(--body);
    color: var(--ink);
  }
  .body {
    display: flex;
    flex-direction: column;
    gap: 11px;
    min-height: 220px;
    padding: 16px 14px;
  }
  .body > h3 {
    margin: 8px 2px 0;
    font-size: 19px;
  }

  .ticket {
    /* Two half circles are punched out where the stub is torn off. */
    --punched:
      radial-gradient(circle 8px at calc(100% - 78px) 0, #0000 98%, #000) top / 100% 51%
        no-repeat,
      radial-gradient(circle 8px at calc(100% - 78px) 100%, #0000 98%, #000) bottom / 100%
        51% no-repeat;
    position: relative;
    display: flex;
    align-items: stretch;
    width: 100%;
    min-height: 74px;
    border-radius: 10px;
    background: var(--paper);
    text-align: start;
    -webkit-mask: var(--punched);
    mask: var(--punched);
    transition: transform 0.15s;
  }
  .ticket:has(.all:active) {
    transform: scale(0.97) rotate(-0.6deg);
  }
  /* The whole ticket can be tapped, except for the button to read it aloud. */
  .all {
    position: absolute;
    inset: 0;
    border-radius: 10px;
  }
  .all:focus-visible {
    outline-offset: -4px;
  }
  .ticket .say {
    order: 1;
    align-self: center;
    margin-inline-end: 8px;
  }
  .waits .stub,
  .waits > .icon,
  .tile.waits > ha-icon {
    opacity: 0.45;
  }
  .all:disabled,
  .press:disabled,
  .add > button:disabled {
    cursor: default;
  }
  .add > button:first-child:disabled {
    flex-wrap: wrap;
    color: var(--muted);
  }
  .ticket .stub {
    order: 2;
  }
  .ticket .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 58px;
    border-radius: 10px 0 0 10px;
    background: var(--task);
    color: #fff;
    font-size: 32px;
  }
  .text {
    flex: 1;
    align-self: center;
    padding: 12px 8px 12px 13px;
    overflow-wrap: anywhere;
  }
  .text b {
    display: block;
    font-size: 17px;
    line-height: 1.2;
  }
  .text small {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 6px;
    margin-top: 3px;
  }
  .text small span {
    flex: 1;
  }
  .about {
    position: relative;
    /* Above what makes the whole ticket a button. */
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    width: fit-content;
    min-height: 32px;
    margin: 5px 0 3px;
    padding: 2px 4px 2px 9px;
    border-radius: 99px;
    box-shadow: inset 0 0 0 2px var(--rule);
    font-size: 15px;
    font-weight: 700;
  }
  /* Easier to hit than it looks. */
  .about::after {
    position: absolute;
    inset: -6px;
    content: "";
  }
  .about ha-icon {
    font-size: 19px;
  }
  .about.loud,
  .flag {
    background: var(--yellow);
    box-shadow: 0 2px 5px #0004;
    color: var(--dark);
  }
  .note .about {
    box-shadow: inset 0 0 0 2px #1d2b3f40;
  }
  .flag {
    position: absolute;
    top: 6px;
    right: 6px;
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    font-size: 19px;
  }
  .part {
    margin-bottom: 12px;
    padding: 12px 14px;
    border-radius: 12px;
    background: var(--paper);
  }
  .part.loud {
    border-inline-start: 8px solid var(--yellow);
  }
  .part h4 {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 0 4px;
    color: var(--muted);
    font-size: 15px;
  }
  dialog .part p {
    margin: 0;
    font-size: 18px;
    text-align: start;
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
  dialog .top .say {
    background: #fff;
    color: var(--dark);
  }
  .part ha-markdown {
    --markdown-link-color: var(--ink);
    display: block;
    font-size: 18px;
    text-align: start;
    overflow-wrap: anywhere;
  }
  .text .again {
    color: var(--red);
    font-weight: 700;
  }
  .sort {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 7px;
  }
  .sort .tag {
    display: inline-flex;
    flex: none;
    align-items: center;
    gap: 3px;
    font-weight: 700;
  }
  .sort .tag ha-icon {
    font-size: 17px;
  }
  .tile .sort {
    justify-content: center;
    font-size: 13px;
  }
  .tile .sort .tag {
    flex: 0 1 auto;
    line-height: 1.15;
  }
  .foot {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 10px;
  }
  dialog .sort {
    margin: -4px 0 12px;
    font-size: 16px;
  }
  .sort em {
    color: var(--red);
    font-style: normal;
    font-weight: 700;
    text-decoration: underline 2px;
  }
  .stub {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 78px;
    border-inline-start: 3px dotted var(--rule);
    font-size: 23px;
  }
  .stub > ha-icon {
    color: var(--muted);
  }
  .back {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 44px;
    margin-inline-start: auto;
    padding: 0 10px;
    font-size: 15px;
    font-weight: 700;
  }

  .seal {
    position: absolute;
    top: 50%;
    right: 26px;
    display: none;
    place-content: center;
    justify-items: center;
    width: 76px;
    height: 76px;
    margin-top: -38px;
    border: 4px double var(--red);
    border-radius: 50%;
    outline: 2px solid var(--red);
    outline-offset: -9px;
    background: color-mix(in srgb, var(--paper) 82%, transparent);
    color: var(--red);
    font-size: 14px;
    line-height: 1;
    rotate: -16deg;
  }
  .seal ha-icon {
    font-size: 26px;
  }
  .go .seal {
    display: grid;
    animation: slam 0.28s cubic-bezier(0.5, 0, 0.9, 0.6);
  }
  .go {
    animation: jolt 0.3s 0.22s;
  }

  .ticket.off {
    min-height: 62px;
    background: color-mix(in srgb, var(--paper) 50%, var(--body));
    color: var(--muted);
    -webkit-mask: none;
    mask: none;
  }
  .off .icon {
    background: none;
    color: inherit;
  }
  .ticket.off:not(.missed) {
    padding-bottom: 7px;
  }
  .ticket.off:not(.missed)::after {
    position: absolute;
    inset: auto 0 0;
    height: 7px;
    border-radius: 0 0 10px 10px;
    background: repeating-linear-gradient(
      -55deg,
      var(--yellow) 0 11px,
      var(--dark) 11px 22px
    );
    content: "";
  }
  .missed b {
    text-decoration: line-through;
  }

  .board {
    margin-top: 4px;
    padding: 12px;
    border-radius: 12px;
    background: light-dark(#b9824d, #5d4431);
    box-shadow: inset 0 0 0 5px light-dark(#8b5a2c, #3f2d20);
  }
  .board h3 {
    margin: 3px 6px 14px;
    color: light-dark(#1d1206, #fff);
    font-size: 19px;
  }
  .board > div {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(136px, 100%), 1fr));
    gap: 14px 12px;
    padding: 0 5px 6px;
  }
  .note {
    position: relative;
    display: grid;
    grid-template-rows: auto auto 1fr auto;
    justify-items: center;
    gap: 2px;
    padding: 20px 9px 9px;
    background: #fff3b0;
    color: var(--dark);
    text-align: center;
    overflow-wrap: anywhere;
    rotate: -1.6deg;
  }
  .note:nth-child(even) {
    background: #cdeaf7;
    rotate: 1.4deg;
  }
  .note:nth-child(3n) {
    background: #fbd3d0;
  }
  .note > ha-icon {
    font-size: 36px;
  }
  .note small {
    color: #46505f;
  }
  .note::before {
    position: absolute;
    top: -6px;
    left: calc(50% - 8px);
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #ff9d92, #c4261c 60%);
    content: "";
  }
  .note .say {
    position: absolute;
    top: 8px;
    right: 8px;
  }
  .take {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0 8px;
    width: 100%;
    min-height: 46px;
    margin-top: 6px;
    padding: 4px;
    border-radius: 8px;
    background: var(--dark);
    color: #fff;
    font-size: 15px;
    font-weight: 700;
  }
  .take .amount {
    color: var(--yellow);
  }
  .take:disabled {
    background: none;
    color: #46505f;
    cursor: default;
  }
  .take:active:enabled {
    transform: scale(0.94);
  }

  .add {
    display: flex;
    align-items: center;
    margin-top: 4px;
    border: 2px dashed var(--muted);
    border-radius: 10px;
  }
  .add > button:first-child {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 54px;
    padding: 4px 8px;
    font-weight: 700;
  }
  .add > button:first-child ha-icon {
    font-size: 22px;
  }
  .add .say {
    margin-right: 8px;
  }
  .empty-shop {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .none {
    display: grid;
    justify-items: center;
    gap: 6px;
    padding: 24px 10px;
    font-size: 26px;
    text-align: center;
  }
  .none > ha-icon {
    font-size: 92px;
  }

  .big {
    --punched:
      radial-gradient(circle 12px at 0 calc(100% - 120px), #0000 98%, #000) left / 51% 100%
        no-repeat,
      radial-gradient(circle 12px at 100% calc(100% - 120px), #0000 98%, #000) right / 51%
        100% no-repeat;
    position: relative;
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 18px 16px;
    border-radius: 14px;
    background: var(--paper);
    /* Below the header of the dashboard. */
    scroll-margin-top: 76px;
    -webkit-mask: var(--punched);
    mask: var(--punched);
  }
  .big h3 {
    margin-top: 4px;
    font-size: 27px;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .big .text {
    padding: 0;
    text-align: center;
  }
  .big .text small {
    justify-content: center;
    font-size: 16px;
  }
  .big .text:not(:has(small, .about)) {
    display: none;
  }
  .big > .amount {
    font-size: 26px;
  }
  .big hr {
    width: calc(100% - 8px);
    margin: 4px 0 8px;
    border: 0;
    border-top: 4px dotted var(--rule);
  }
  .picture {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    width: 100%;
    height: 168px;
    border-radius: 10px;
    background: var(--task);
    color: #fff;
    font-size: 124px;
  }
  .picture > ha-icon {
    animation: sway 2.4s infinite;
  }
  .say {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 2px #1d2b3f33;
    color: var(--dark);
    font-size: 26px;
  }
  .picture .say {
    position: absolute;
    right: 10px;
    bottom: 10px;
    width: 64px;
    height: 64px;
    font-size: 38px;
  }
  .say.speaking {
    animation: sway 0.5s infinite;
  }
  .ring {
    position: absolute;
    inset: -4px;
    border: 5px solid #8886;
    border-top-color: var(--yellow);
    border-radius: 50%;
    animation: turn 0.8s linear infinite;
  }
  .goals {
    display: grid;
    gap: 10px;
    margin-bottom: 4px;
    padding: 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--yellow) 24%, var(--paper));
    box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--yellow) 75%, transparent);
  }
  .goals h3 {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0;
    font-size: 19px;
  }
  .goal {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .goal .icon {
    display: grid;
    flex: none;
    place-items: center;
    width: 46px;
    height: 46px;
    border-radius: 50%;
    background: var(--task);
    color: #fff;
    font-size: 28px;
  }
  .goal .text {
    flex: 1;
    padding: 0;
    overflow-wrap: anywhere;
  }
  .goal small {
    color: var(--ink);
  }
  .goal .about:not(.loud) {
    box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ink) 35%, transparent);
  }
  .goal > .amount {
    font-size: 20px;
  }
  .hint {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .hint p {
    flex: 1;
    margin: 0;
    white-space: pre-line;
  }
  .big.off .picture {
    background: var(--muted);
    color: var(--paper);
  }
  .locked {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    min-height: 82px;
    margin: 0 0 7px;
    font-size: 20px;
    font-weight: 700;
    overflow-wrap: anywhere;
  }
  .locked ha-icon {
    font-size: 40px;
  }
  .press {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    width: 100%;
    min-height: 82px;
    margin-bottom: 7px;
    border-radius: 14px;
    background: #c4322a;
    box-shadow: 0 7px 0 #7d1a14;
    color: #fff;
    font-size: 28px;
  }
  .press ha-icon {
    font-size: 54px;
  }
  .press:disabled {
    opacity: 0.5;
  }
  .press:active {
    transform: translateY(6px);
    box-shadow: 0 1px 0 #7d1a14;
  }
  .big .seal {
    top: 50px;
    right: calc(50% - 85px);
    width: 170px;
    height: 170px;
    margin: 0;
    border-width: 8px;
    outline-width: 4px;
    outline-offset: -18px;
    font-size: 30px;
  }
  .big .seal ha-icon {
    font-size: 62px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(104px, 30%), 1fr));
    gap: 14px 11px;
    padding-top: 4px;
  }
  .grid button {
    position: relative;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 3px;
    min-height: 104px;
    padding: 11px 4px 7px;
    border-bottom: 7px solid var(--task);
    border-radius: 10px;
    background: var(--paper);
    transition: transform 0.15s;
  }
  .grid button:active {
    transform: scale(0.93);
  }
  .grid button > ha-icon {
    color: light-dark(var(--task), #fff);
    font-size: 44px;
  }
  .grid .amount {
    font-size: 19px;
  }
  .grid .off {
    --task: var(--muted);
    background: color-mix(in srgb, var(--paper) 50%, var(--body));
  }
  .grid .off > ha-icon {
    color: var(--muted);
  }
  .grid .off {
    color: var(--muted);
  }
  .name {
    font-size: 15px;
    font-weight: 700;
    line-height: 1.15;
    overflow-wrap: anywhere;
    hyphens: auto;
  }
  .why {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 14px;
    line-height: 1.15;
    text-align: start;
  }

  .receipt {
    --torn: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% /
      16px 100%;
    padding: 18px 16px 26px;
    background: var(--paper);
    font-variant-numeric: tabular-nums;
    -webkit-mask: var(--torn);
    mask: var(--torn);
  }
  .receipt h3 {
    margin-bottom: 10px;
    padding-bottom: 10px;
    border-bottom: 2px dashed var(--rule);
    font-size: 24px;
    text-align: center;
  }
  .line {
    display: grid;
    grid-template-columns: auto 24px minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 8px 0;
    overflow-wrap: anywhere;
  }
  .line:has(.say) {
    grid-template-columns: auto 24px minmax(0, 1fr) auto auto;
  }
  .line time {
    min-width: 40px;
    color: var(--muted);
    font-size: 14px;
  }
  .line > ha-icon {
    font-size: 22px;
  }
  .line small:not(.sort) {
    display: block;
  }
  .line > b {
    font-size: 18px;
    white-space: nowrap;
  }
  .line > b ha-icon {
    color: var(--muted);
    font-size: 18px;
  }
  .quiet {
    color: var(--muted);
  }
  .minus > b {
    color: var(--red);
  }
  .sum {
    display: flex;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 12px;
    border-top: 2px dashed var(--rule);
    font-size: 21px;
  }

  dialog {
    /* Browsers let everyone select what is in a dialog. */
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
    overscroll-behavior: contain;
    width: min(100%, 480px);
    max-width: none;
    max-height: 92dvh;
    margin: auto auto 0;
    padding: 0;
    border: 0;
    border-radius: 18px 18px 0 0;
    background: var(--body);
    color: var(--ink);
  }
  dialog[open] {
    animation: rise 0.35s cubic-bezier(0.2, 1.2, 0.5, 1);
  }
  dialog::backdrop {
    background: #0c1524a6;
  }
  form,
  .shop {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 18px 16px calc(18px + env(safe-area-inset-bottom, 0px));
  }
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .top .amount {
    font-size: 23px;
  }
  .shop p {
    margin: 0;
    font-size: 18px;
    text-align: center;
  }
  .failure {
    margin: 0;
    color: var(--red);
    font-weight: 700;
  }
  .shelf {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(150px, 100%), 1fr));
    gap: 12px;
  }
  .offer {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 8px;
    border-radius: 12px;
    background: var(--paper);
    text-align: center;
    overflow-wrap: anywhere;
  }
  .offer .picture {
    height: 96px;
    font-size: 60px;
  }
  .offer .picture > ha-icon {
    animation: none;
  }
  .offer .say {
    right: 6px;
    bottom: 6px;
    width: 44px;
    height: 44px;
    font-size: 26px;
  }
  /* What can be bought shines, the rest stands back. */
  .offer:not(.off) {
    box-shadow:
      0 0 0 3px var(--yellow),
      0 4px 10px #0003;
  }
  .offer.off {
    background: color-mix(in srgb, var(--paper) 50%, transparent);
  }
  .offer.off > :is(b, small) {
    color: var(--muted);
  }
  .offer.off .picture {
    background: color-mix(in srgb, var(--muted) 35%, var(--body));
  }
  .offer.off .picture > ha-icon {
    opacity: 0.55;
  }
  .offer .take {
    min-height: 48px;
    margin-top: auto;
    font-size: 19px;
  }
  .offer .take:enabled {
    background: var(--yellow);
    color: var(--dark);
  }
  .offer .take:enabled .amount {
    color: inherit;
  }
  .offer .take:disabled,
  .offer .take:disabled .amount {
    color: var(--muted);
  }
  .saved {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    min-height: 24px;
    border-radius: 12px;
    background: var(--body);
    font-size: 14px;
    font-weight: 700;
  }
  .saved i {
    position: absolute;
    inset: 0 auto 0 0;
    background: color-mix(in srgb, var(--yellow) 60%, transparent);
  }
  .saved span {
    position: relative;
  }
  .bought {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 9px 12px;
    border-radius: 10px;
    background: var(--paper);
  }
  .bought > ha-icon {
    font-size: 30px;
  }
  .bought > span {
    flex: 1;
  }
  .bought small {
    display: block;
  }
  .shop .press .amount,
  .shop .press ha-icon {
    font-size: 24px;
  }
  .shop .back {
    margin: 0 auto;
  }
  .top h3 {
    flex: 1;
    font-size: 25px;
    overflow-wrap: anywhere;
  }
  .top button,
  .steps button {
    display: grid;
    flex: none;
    place-items: center;
    width: 54px;
    height: 54px;
    border-radius: 10px;
    background: var(--paper);
    font-size: 26px;
  }
  textarea,
  input {
    border: 2px solid var(--rule);
    border-radius: 10px;
    background: var(--paper);
    color: inherit;
  }
  textarea {
    width: 100%;
    padding: 11px;
    font: inherit;
    resize: none;
    user-select: text;
    -webkit-user-select: text;
  }
  .picture kinderarbeit-photo {
    position: absolute;
    inset: 0;
    display: grid;
    /* Otherwise the row grows with the photo. */
    grid-template: 100% / 100%;
    place-items: center;
    /* Photos are often upright, and what matters may be at the edge. */
    object-fit: contain;
  }
  .picture:has(kinderarbeit-photo) {
    height: 240px;
  }
  figure {
    margin: 0;
  }
  figcaption {
    margin-bottom: 6px;
    font-weight: 700;
  }
  figure kinderarbeit-photo {
    height: 180px;
    border-radius: 14px;
    background: var(--paper);
    object-fit: contain;
  }
  .camera {
    position: relative;
    display: grid;
    overflow: hidden;
    border: 3px dashed var(--muted);
    border-radius: 14px;
    background: var(--paper);
    font-weight: 700;
    cursor: pointer;
  }
  .camera:focus-within {
    outline: 3px solid var(--ink);
    outline-offset: 2px;
  }
  .camera input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
  .camera span {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 18px;
    font-size: 19px;
  }
  .camera ha-icon {
    font-size: 54px;
  }
  .camera.taken {
    border: 0;
  }
  .camera .status {
    --bar: #c4322a;
    padding: 14px 18px;
  }
  .camera .status span {
    display: block;
    padding: 0;
    font-size: 17px;
  }
  .camera img {
    width: 100%;
    max-height: 42vh;
    object-fit: contain;
    background: #0002;
  }
  .camera.taken span {
    flex-direction: row;
    justify-content: center;
    padding: 10px;
    font-size: 16px;
  }
  .camera.taken ha-icon {
    font-size: 24px;
  }
  dialog .press:disabled {
    opacity: 0.5;
  }
  .steps {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
  }
  .steps button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .steps span.amount {
    justify-content: center;
    min-width: 2.4em;
  }
  .steps .amount {
    font-size: 34px;
  }
  .steps input {
    width: 2.6em;
    height: 54px;
    padding: 0;
    font: inherit;
    text-align: center;
    appearance: textfield;
    -moz-appearance: textfield;
  }
  .steps input::-webkit-inner-spin-button {
    display: none;
  }
  dialog .press {
    min-height: 58px;
    font-size: 24px;
  }

  @keyframes slam {
    from {
      transform: scale(3.2);
      opacity: 0;
    }
  }
  @keyframes jolt {
    25% {
      transform: translate(-3px, 4px) rotate(-1deg);
    }
    60% {
      transform: translate(3px, -1px) rotate(0.7deg);
    }
  }
  @keyframes sway {
    0%,
    100% {
      transform: rotate(-3deg);
    }
    50% {
      transform: rotate(4deg) scale(1.05);
    }
  }
  @keyframes turn {
    to {
      rotate: 1turn;
    }
  }
  @keyframes rise {
    from {
      transform: translateY(100%);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      animation: none !important;
      transition: none !important;
    }
    /* Still has to show that something is going on. */
    .ring {
      animation: turn 3s linear infinite !important;
    }
    .endless i {
      animation: pass 3s linear infinite alternate !important;
    }
  }
`;
