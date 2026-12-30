// Mobile-first overlay UI for CSY Fanfic Theater (Forum / AO3 / Found Phone).

import {
  addAo3Comment,
  addAo3Work,
  addForumPost,
  addFoundChat,
  appendAo3Chapter,
  appendForumComments,
  appendFoundMessages,
  deleteFoundMessage,
  deletePreset,
  deleteTheaterItem,
  exportTheaterBundle,
  importTheaterBundle,
  loadTheaterPresets,
  loadTheaterState,
  saveTheaterPresets,
  saveTheaterState,
  toggleAo3Kudos,
  toggleForumLike,
  updateFoundMessage,
  upsertPreset,
} from './fanficTheaterStore.js?v=28';
import {
  continueForumReplies,
  generateAo3Chapter,
  generateAo3Work,
  generateForumPost,
  generateFoundPhoneChat,
  getHostContextSnapshot,
  loadWorldbookPickerEntries,
  resolveTheaterApiConfig,
} from './fanficTheaterEngine.js?v=28';

const FT_STYLE_ID = 'csy-ft-style-v28';
const FT_THEME_CSS = `
#csy-fanfic-theater {
  position: fixed;
  inset: 0;
  z-index: 2147483500;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-sizing: border-box;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  -webkit-font-smoothing: antialiased;
}
#csy-fanfic-theater *, #csy-fanfic-theater *::before, #csy-fanfic-theater *::after {
  box-sizing: border-box;
}
.ft-shell {
  width: 100%;
  max-width: 430px;
  height: 100%;
  max-height: 100dvh;
  background: #f5f4f8;
  color: #1c1e26;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  box-shadow: 0 24px 72px rgba(15, 23, 42, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.55);
}
@media (min-width: 520px) {
  #csy-fanfic-theater { padding: 20px; }
  .ft-shell {
    height: min(860px, 92dvh);
    border-radius: 30px;
    box-shadow: 0 28px 80px rgba(15, 23, 42, 0.34), 0 0 0 1.5px rgba(255, 255, 255, 0.65);
  }
}
/* Glass Header — generous top safe area for mobile status bars (even when env() returns 0) */
.ft-header {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: max(50px, calc(env(safe-area-inset-top, 0px) + 14px)) 16px 12px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border-bottom: 1px solid rgba(15, 23, 42, 0.055);
  flex-shrink: 0;
  z-index: 4;
}
@media (min-width: 520px) {
  .ft-header { padding: 14px 16px 12px; }
}
.ft-shell.is-ao3 .ft-header { background: rgba(252, 248, 243, 0.92); border-bottom-color: rgba(140, 29, 36, 0.10); }
.ft-shell.is-foundPhone .ft-header { background: #f2f2f2; border-bottom-color: rgba(0, 0, 0, 0.06); }
.ft-api-pill {
  padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.09);
  background: rgba(244, 244, 245, 0.9); color: #3f3f46; font-size: 11px; font-weight: 600;
  cursor: pointer; white-space: nowrap; transition: transform .12s ease, background .14s ease;
}
.ft-api-pill:active { transform: scale(.94); }
.ft-icon-btn svg { width: 15px; height: 15px; display: block; }
/* Floating Glass Bottom Nav — refined subtle active state */
.ft-nav {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
  padding: 8px 14px max(28px, calc(env(safe-area-inset-bottom, 0px) + 12px));
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}
@media (min-width: 520px) {
  .ft-nav { padding: 8px 14px 12px; }
}
.ft-shell.is-ao3 .ft-nav { background: rgba(252, 248, 243, 0.96); border-top-color: rgba(140, 29, 36, 0.10); }
.ft-shell.is-foundPhone .ft-nav { background: #f7f7f7; border-top-color: rgba(0, 0, 0, 0.07); }
.ft-nav-btn {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  padding: 6px 4px; border: none; border-radius: 14px; background: transparent;
  color: #9ca3af; font-size: 10.5px; font-weight: 600; cursor: pointer;
  transition: color .16s ease, transform .12s ease;
}
.ft-nav-btn:active { transform: scale(.94); }
.ft-nav-btn.is-active { background: transparent; color: #18181b; box-shadow: none; }
.ft-nav-btn.is-active.nav-ao3 { color: #8c1d24; }
.ft-nav-btn.is-active.nav-foundPhone { color: #07c160; }
.ft-nav-btn.is-active::after {
  content: ''; width: 16px; height: 2.5px; border-radius: 999px; background: currentColor; margin-top: 2px; opacity: .9;
}
.ft-nav-icon svg { width: 20px; height: 20px; display: block; }
/* Hero Empty State & Inspiration Chips */
.ft-hero-empty {
  margin-top: 16px; display: flex; flex-direction: column; align-items: center; text-align: center;
  padding: 36px 22px 28px; border-radius: 26px;
  background: linear-gradient(180deg, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.78) 100%);
  border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.05);
}
.ft-hero-empty.is-ao3 {
  background: linear-gradient(180deg, #fffdfa 0%, #f8f1e9 100%);
  border-color: #eadfd6; box-shadow: 0 12px 30px rgba(102, 51, 34, 0.07);
}
.ft-hero-empty.is-foundPhone {
  background: #ffffff; border-color: rgba(0, 0, 0, 0.05);
}
.ft-hero-badge {
  width: 60px; height: 60px; border-radius: 20px; display: flex; align-items: center; justify-content: center;
  margin-bottom: 14px; background: #f4f4f5; color: #27272a;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08), inset 0 1px 0 rgba(255,255,255,0.9);
}
.ft-hero-badge svg { width: 28px; height: 28px; }
.ft-hero-badge.is-ao3 { background: #f4e4e5; color: #8c1d24; box-shadow: 0 8px 20px rgba(140, 29, 36, 0.14); }
.ft-hero-badge.is-foundPhone { background: #e3f9ec; color: #07c160; box-shadow: 0 8px 20px rgba(7, 193, 96, 0.16); }
.ft-hero-title { font-size: 16px; font-weight: 800; color: #18181b; margin: 0 0 6px; letter-spacing: -0.015em; }
.ft-hero-empty.is-ao3 .ft-hero-title { font-family: Georgia, "Songti SC", serif; color: #6e181d; font-size: 17px; }
.ft-hero-desc { font-size: 12.5px; color: #71717a; line-height: 1.65; margin: 0 0 18px; max-width: 260px; }
.ft-hero-cta {
  padding: 10px 24px; border-radius: 999px; border: none; font-size: 13.5px; font-weight: 700;
  color: #fff; background: #18181b; cursor: pointer;
  box-shadow: 0 8px 20px rgba(24, 24, 27, 0.22); transition: transform .12s ease;
}
.ft-hero-cta:active { transform: scale(.96); }
.ft-hero-cta.is-ao3 { background: #8c1d24; box-shadow: 0 8px 20px rgba(140, 29, 36, 0.26); }
.ft-hero-cta.is-foundPhone { background: #07c160; box-shadow: 0 8px 20px rgba(7, 193, 96, 0.26); }
.ft-ideas-wrap { width: 100%; margin-top: 22px; padding-top: 16px; border-top: 1px dashed rgba(15, 23, 42, 0.10); }
.ft-ideas-label { font-size: 11px; color: #8c8c96; font-weight: 600; margin-bottom: 10px; letter-spacing: 0.04em; }
.ft-ideas-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px; }
.ft-idea-chip {
  padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.09);
  background: rgba(255,255,255,0.92); color: #3f3f46; font-size: 11.5px; font-weight: 500;
  cursor: pointer; transition: transform .12s ease, background .12s ease;
}
.ft-idea-chip:active { transform: scale(.95); background: #f4f4f5; }
.ft-search-mock {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 7px 12px; border-radius: 8px; background: #ffffff; color: #a1a1aa;
  font-size: 12px; border: 1px solid rgba(0, 0, 0, 0.04);
}
.ft-board-strip {
  display: flex; gap: 7px; overflow-x: auto; padding-bottom: 2px; scrollbar-width: none;
}
.ft-board-strip::-webkit-scrollbar { display: none; }
.ft-board-pill {
  flex-shrink: 0; padding: 5px 12px; border-radius: 999px; font-size: 11.5px; font-weight: 600;
  background: rgba(255,255,255,0.85); color: #52525b; border: 1px solid rgba(15, 23, 42, 0.06);
  cursor: pointer;
}
.ft-board-pill.is-active { background: #18181b; color: #ffffff; border-color: #18181b; }
.ft-title-wrap { flex: 1; min-width: 0; }
.ft-title { font-size: 16px; font-weight: 700; color: #18181b; letter-spacing: -0.01em; line-height: 1.25; }
.ft-subtitle { font-size: 11px; color: #71717a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 1px; }
.ft-header-actions { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
.ft-icon-btn {
  width: 34px; height: 34px; border-radius: 50%; border: 1px solid rgba(15, 23, 42, 0.07);
  background: rgba(255, 255, 255, 0.9); color: #27272a; font-size: 16px; line-height: 1;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.05); transition: transform .14s ease, background .14s ease;
}
.ft-icon-btn:active { transform: scale(.92); background: #f4f4f5; }
/* Compact API pill bar */
.ft-api-bar {
  display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
  padding: 7px 14px; background: rgba(255, 255, 255, 0.62);
  border-bottom: 1px solid rgba(15, 23, 42, 0.05); flex-shrink: 0;
}
.ft-api-label { font-size: 11px; color: #71717a; font-weight: 500; }
/* Status toast */
.ft-status {
  margin: 8px 14px 0; padding: 8px 12px; border-radius: 12px; font-size: 12px; font-weight: 500;
  flex-shrink: 0; line-height: 1.4;
}
.ft-status-info { background: #eff6ff; color: #1d4ed8; border: 1px solid #dbeafe; }
.ft-status-success { background: #f0fdf4; color: #15803d; border: 1px solid #dcfce7; }
.ft-status-error { background: #fef2f2; color: #b91c1c; border: 1px solid #fee2e2; }
/* Scroll body with distinct aesthetics per tab */
.ft-body {
  flex: 1; overflow-y: auto; overflow-x: hidden; padding: 14px 14px 18px;
  display: flex; flex-direction: column; gap: 12px;
  -webkit-overflow-scrolling: touch;
  background: linear-gradient(180deg, #f5f5f7 0%, #efeff4 100%);
}
.ft-body.ft-tab-ao3 {
  background: linear-gradient(180deg, #fbf8f4 0%, #f5efe8 100%);
}
.ft-body.ft-tab-foundPhone {
  background: #ededed;
  padding: 12px 12px 16px;
}
/* Floating Glass Bottom Nav */
.ft-nav {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
  padding: 8px 14px max(20px, calc(env(safe-area-inset-bottom, 0px) + 10px));
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(22px) saturate(160%);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  border-top: 1px solid rgba(15, 23, 42, 0.06);
  flex-shrink: 0;
}
@media (min-width: 520px) {
  .ft-nav { padding: 8px 14px 12px; }
}
.ft-nav-icon svg { width: 18px; height: 18px; display: block; }
.ft-nav-btn {
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  padding: 7px 4px; border: none; border-radius: 14px; background: transparent;
  color: #71717a; font-size: 11px; font-weight: 600; cursor: pointer;
  transition: background .16s ease, color .16s ease, transform .12s ease;
}
.ft-nav-btn:active { transform: scale(.95); }
.ft-nav-btn.is-active { background: #18181b; color: #ffffff; box-shadow: 0 4px 12px rgba(24, 24, 27, 0.18); }
.ft-nav-icon { font-size: 15px; line-height: 1; }
.ft-nav-label { font-size: 11px; line-height: 1.1; }
/* Section headers & Buttons */
.ft-section-head {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
}
.ft-section-title { font-size: 17px; font-weight: 800; color: #18181b; letter-spacing: -0.02em; }
.ft-ao3-wordmark {
  color: #8c1d24; font-family: Georgia, "Songti SC", "STSong", serif;
  font-size: 18px; letter-spacing: -0.01em; font-weight: 700;
}
.ft-primary-btn {
  padding: 7px 14px; border-radius: 999px; border: none; background: #18181b;
  color: #ffffff; font-size: 12.5px; font-weight: 600; cursor: pointer;
  box-shadow: 0 4px 12px rgba(24, 24, 27, 0.18);
  transition: transform .12s ease, opacity .14s ease;
}
.ft-primary-btn:active { transform: scale(.96); opacity: .9; }
.ft-primary-btn.ft-ao3-btn { background: #8c1d24; box-shadow: 0 4px 12px rgba(140, 29, 36, 0.24); }
.ft-tab-foundPhone .ft-primary-btn { background: #07c160; box-shadow: 0 4px 12px rgba(7, 193, 96, 0.24); }
.ft-btn-block { width: 100%; padding: 12px 16px; font-size: 14px; border-radius: 14px; }
.ft-chip-btn {
  padding: 6px 11px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.10);
  background: rgba(255, 255, 255, 0.92); color: #3f3f46; font-size: 12px; font-weight: 500;
  cursor: pointer; transition: background .14s ease, transform .12s ease;
}
.ft-chip-btn:active { transform: scale(.96); background: #f4f4f5; }
.ft-chip-btn.ft-danger { color: #b91c1c; border-color: #fecaca; background: #fef2f2; }
.ft-mini-btn {
  padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.1);
  background: #ffffff; color: #3f3f46; font-size: 11px; font-weight: 500; cursor: pointer;
}
.ft-seg-btn {
  padding: 5px 11px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.86); color: #52525b; font-size: 11.5px; font-weight: 500;
  cursor: pointer; transition: all .14s ease;
}
.ft-seg-btn.is-active { background: #18181b; color: #ffffff; border-color: #18181b; font-weight: 600; }
.ft-tab-ao3 .ft-seg-btn.is-active { background: #8c1d24; border-color: #8c1d24; }
.ft-tab-foundPhone .ft-seg-btn.is-active { background: #07c160; border-color: #07c160; }
.ft-wrap-btns { display: flex; flex-wrap: wrap; gap: 6px; }
/* Cards */
.ft-card-list { display: flex; flex-direction: column; gap: 10px; }
.ft-card {
  background: #ffffff; border: 1px solid rgba(15, 23, 42, 0.06);
  border-radius: 18px; padding: 14px 15px; cursor: pointer;
  display: flex; flex-direction: column; gap: 7px;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  transition: transform .14s ease, box-shadow .14s ease;
}
.ft-card:active { transform: scale(.985); }
.ft-ao3-card {
  background: #fffdfa; border: 1px solid #eadfd6;
  border-left: 3.5px solid #8c1d24; border-radius: 14px;
  box-shadow: 0 2px 10px rgba(102, 51, 34, 0.06);
}
.ft-card-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 11px; }
.ft-card-title { margin: 0; font-size: 15px; font-weight: 700; color: #18181b; line-height: 1.4; }
.ft-ao3-title { color: #7a181e; font-family: Georgia, "Songti SC", "STSong", serif; font-size: 16px; }
.ft-card-excerpt { margin: 0; font-size: 13px; color: #52525b; line-height: 1.58; }
.ft-card-foot { display: flex; align-items: center; flex-wrap: wrap; gap: 12px; font-size: 12px; color: #71717a; padding-top: 2px; }
.ft-tag-pill {
  padding: 2px 9px; border-radius: 999px; background: #f4f4f5; color: #3f3f46;
  font-size: 11px; font-weight: 600;
}
.ft-tab-ao3 .ft-tag-pill { background: #f3e9e4; color: #6e2d2c; }
.ft-tag-row { display: flex; flex-wrap: wrap; gap: 5px; }
.ft-ao3-tag {
  padding: 2px 8px; border-radius: 6px; background: #f4ece6; color: #6b2d2a;
  font-size: 11px; border: 1px solid #e8dcd4;
}
.ft-rating {
  width: 20px; height: 20px; border-radius: 4px; color: #fff; font-size: 11px; font-weight: 800;
  display: inline-flex; align-items: center; justify-content: center; letter-spacing: 0;
}
.ft-rating-g { background: #2f7d46; }
.ft-rating-t { background: #d49b1a; color: #fff; }
.ft-rating-m { background: #c45c1a; }
.ft-rating-e { background: #8c1d24; }
.ft-muted { color: #8c8c96; font-size: 11px; }
.ft-empty {
  text-align: center; padding: 44px 22px; color: #71717a; font-size: 13px; line-height: 1.7;
  background: rgba(255, 255, 255, 0.7); border-radius: 18px;
  border: 1px dashed rgba(15, 23, 42, 0.14);
}
.ft-tip {
  font-size: 11.5px; color: #52525b; background: rgba(255, 255, 255, 0.75);
  padding: 7px 11px; border-radius: 11px; border: 1px solid rgba(15, 23, 42, 0.05);
}
/* Forms */
.ft-form {
  display: flex; flex-direction: column; gap: 13px; background: #ffffff;
  padding: 15px; border-radius: 20px; border: 1px solid rgba(15, 23, 42, 0.06);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
}
.ft-field { display: flex; flex-direction: column; gap: 6px; }
.ft-label { font-size: 12px; font-weight: 700; color: #27272a; }
.ft-field-tools { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.ft-input, .ft-textarea, .ft-select-sm {
  width: 100%; border: 1px solid rgba(15, 23, 42, 0.12); border-radius: 12px;
  padding: 9px 12px; font-size: 13.5px; color: #18181b; background: #fafafa;
  font-family: inherit; outline: none; transition: border-color .15s ease, background .15s ease;
}
.ft-input:focus, .ft-textarea:focus, .ft-select-sm:focus {
  border-color: #3f3f46; background: #ffffff;
}
.ft-select-sm { width: auto; max-width: 100%; padding: 5px 10px; font-size: 11.5px; border-radius: 999px; background: #f4f4f5; border-color: transparent; }
.ft-textarea { resize: vertical; line-height: 1.55; }
.ft-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.ft-checkbox-row {
  display: flex; align-items: flex-start; gap: 8px; font-size: 12px; color: #3f3f46;
  line-height: 1.45; padding: 8px 10px; border-radius: 12px; background: #f8f7f5;
}
/* Forum Detail & Comments */
.ft-post-detail {
  background: #ffffff; border: 1px solid rgba(15, 23, 42, 0.06); border-radius: 20px;
  padding: 16px; display: flex; flex-direction: column; gap: 10px;
  box-shadow: 0 3px 12px rgba(15, 23, 42, 0.04);
}
.ft-detail-title { margin: 0; font-size: 18px; font-weight: 800; color: #18181b; line-height: 1.38; letter-spacing: -0.015em; }
.ft-detail-content { font-size: 14px; color: #27272a; line-height: 1.82; white-space: pre-wrap; word-break: break-word; }
.ft-subhead { font-size: 12.5px; font-weight: 700; color: #52525b; padding: 2px 4px; letter-spacing: 0.02em; }
.ft-comment-list { display: flex; flex-direction: column; gap: 8px; }
.ft-comment {
  display: flex; gap: 10px; background: #ffffff; border: 1px solid rgba(15, 23, 42, 0.055);
  border-radius: 16px; padding: 11px 12px; box-shadow: 0 1px 4px rgba(15, 23, 42, 0.03);
}
.ft-comment.is-char { border-color: rgba(24, 24, 27, 0.16); background: #fcfcfd; }
.ft-avatar {
  width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px; font-weight: 700; color: #ffffff; background: #9aa5b1;
}
.ft-avatar.is-char { background: linear-gradient(135deg, #27272a, #52525b); }
.ft-avatar.is-user { background: linear-gradient(135deg, #0d9488, #14b8a6); }
.ft-comment-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.ft-comment-head { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; font-size: 12px; }
.ft-comment-author { font-weight: 700; color: #18181b; }
.ft-badge-char { padding: 1px 6px; border-radius: 999px; background: #18181b; color: #fff; font-size: 10px; font-weight: 600; }
.ft-badge-user { padding: 1px 6px; border-radius: 999px; background: #0d9488; color: #fff; font-size: 10px; font-weight: 600; }
.ft-quote-block {
  padding: 6px 9px; border-left: 2.5px solid #cbd5e1; background: #f4f4f6;
  border-radius: 0 8px 8px 0; font-size: 11.5px; color: #52525b;
}
.ft-quote-text {
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.42;
}
.ft-comment-body { font-size: 13.5px; color: #27272a; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
.ft-like-btn, .ft-kudos-btn {
  align-self: flex-start; padding: 4px 11px; border-radius: 999px; border: 1px solid rgba(15, 23, 42, 0.08);
  background: #fafafa; color: #52525b; font-size: 12px; font-weight: 600; cursor: pointer;
}
.ft-like-btn.is-liked { background: #18181b; color: #ffffff; border-color: #18181b; }
.ft-kudos-btn { background: #fffdfa; border-color: #e4d4c9; color: #7a181e; padding: 7px 16px; }
.ft-kudos-btn.is-liked { background: #8c1d24; color: #ffffff; border-color: #8c1d24; }
/* AO3 Reader */
.ft-ao3-meta-box {
  background: #fffdfa; border: 1px solid #eadfd6; border-left: 3.5px solid #8c1d24;
  border-radius: 14px; padding: 14px 15px; display: flex; flex-direction: column; gap: 9px;
}
.ft-ao3-summary {
  font-size: 13px; color: #574842; background: #f8f2ec; padding: 9px 11px;
  border-radius: 10px; line-height: 1.65; border-left: 2px solid #d9c5b8;
}
.ft-ao3-reader {
  background: #fffdfa; border: 1px solid #eadfd6; border-radius: 16px;
  padding: 20px 18px; display: flex; flex-direction: column; gap: 12px;
  box-shadow: 0 3px 14px rgba(102, 51, 34, 0.05);
}
.ft-chapter-title {
  margin: 0; font-size: 17px; color: #7a181e; text-align: center;
  font-family: Georgia, "Songti SC", "STSong", serif; padding-bottom: 10px;
  border-bottom: 1px solid #efe4dc;
}
.ft-chapter-body {
  font-size: 15px; color: #2b2421; line-height: 1.92; white-space: pre-wrap; word-break: break-word;
  font-family: "Songti SC", Georgia, "PingFang SC", serif;
}
.ft-ao3-comments { display: flex; flex-direction: column; gap: 8px; }
.ft-ao3-comment {
  background: #fffdfa; border: 1px solid #eadfd6; border-radius: 12px; padding: 10px 12px;
  display: flex; flex-direction: column; gap: 4px;
}
.ft-ao3-actions { display: flex; gap: 8px; justify-content: center; }
/* Found Phone - Authentic WeChat Style */
.ft-chat-stream { display: flex; flex-direction: column; gap: 11px; padding: 6px 2px 10px; }
.ft-msg-row { display: flex; flex-direction: column; gap: 3px; max-width: 82%; }
.ft-msg-row.is-left { align-self: flex-start; align-items: flex-start; }
.ft-msg-row.is-right { align-self: flex-end; align-items: flex-end; }
.ft-msg-sender { font-size: 10.5px; color: #8c8c8c; padding: 0 6px; }
.ft-bubble {
  border: none; text-align: left; cursor: pointer; border-radius: 10px; padding: 9px 12px;
  font-size: 14.5px; line-height: 1.5; color: #191919;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06); word-break: break-word; max-width: 100%; font-family: inherit;
  transition: transform .1s ease;
}
.ft-bubble:active { transform: scale(.98); }
.ft-bubble.is-user { background: #95ec69; border-top-right-radius: 3px; }
.ft-bubble.is-char { background: #ffffff; border-top-left-radius: 3px; }
.ft-bubble.is-other { background: #f2f2f2; border-top-left-radius: 3px; border: 1px solid rgba(0,0,0,0.04); }
.ft-bubble.type-redpacket, .ft-bubble.type-transfer {
  background: linear-gradient(135deg, #f39c42 0%, #ea7c2a 100%);
  color: #ffffff; padding: 11px 14px; min-width: 196px; border-radius: 10px;
}
.ft-bubble.type-redpacket { background: linear-gradient(135deg, #f3943c 0%, #df6b2c 100%); }
.ft-rp-title { font-weight: 700; font-size: 14.5px; }
.ft-rp-note { font-size: 11.5px; opacity: 0.92; margin-top: 3px; }
.ft-bubble-card-title { font-weight: 700; font-size: 12.5px; margin-bottom: 3px; color: #18181b; }
.ft-voice-bar { font-weight: 700; font-size: 13.5px; letter-spacing: 0.3px; }
.ft-voice-text { font-size: 12px; color: #52525b; margin-top: 4px; padding-top: 4px; border-top: 1px dashed rgba(0,0,0,0.1); }
.ft-bubble-call { font-size: 13.5px; font-weight: 600; display: flex; align-items: center; gap: 4px; }
.ft-inline-editor {
  background: #ffffff; border: 1px solid rgba(7, 193, 96, 0.45); border-radius: 16px; padding: 12px;
  display: flex; flex-direction: column; gap: 8px;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.10);
}
.ft-composer {
  background: #f7f7f7; border-top: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 16px; padding: 10px; display: flex; flex-direction: column; gap: 8px;
}
.ft-continue-bar { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.ft-continue-bar .ft-input { flex: 1; min-width: 140px; border-radius: 999px; background: #ffffff; }
.ft-loading {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; color: #52525b; font-size: 13px; padding: 56px 16px;
}
.ft-spinner {
  width: 28px; height: 28px; border-radius: 50%; border: 2.5px solid rgba(24,24,27,0.12);
  border-top-color: #18181b; animation: ft-spin 0.8s linear infinite;
}
@keyframes ft-spin { to { transform: rotate(360deg); } }
`;

function ensureTheaterStyles() {
  if (typeof document === 'undefined' || !document.head) return;
  if (document.getElementById(FT_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = FT_STYLE_ID;
  style.textContent = FT_THEME_CSS;
  document.head.append(style);
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'className') node.className = String(v);
    else if (k === 'textContent') node.textContent = String(v);
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else node.setAttribute(k, v === true ? '' : String(v));
  }
  for (const ch of children.flat()) {
    if (ch === null || ch === undefined || ch === false) continue;
    node.append(typeof ch === 'string' || typeof ch === 'number' ? document.createTextNode(String(ch)) : ch);
  }
  return node;
}

function setSelectValue(select, val) {
  const target = String(val ?? '');
  for (const opt of select.querySelectorAll('option')) {
    opt.selected = opt.getAttribute('value') === target;
  }
  try {
    select.value = target;
  } catch { /* linkedom <select>.value is getter-only */ }
}

function formatTimeShort(ts) {
  const d = new Date(Number(ts) || Date.now());
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}-${dd} ${hh}:${mi}`;
}

function ratingBadgeClass(rating) {
  return `ft-rating ft-rating-${String(rating || 'T').toLowerCase()}`;
}

const MSG_TYPE_LABELS = {
  text: '文字',
  photo: '照片描述',
  voice: '语音条',
  location: '定位',
  redpacket: '红包',
  transfer: '转账',
  call: '通话记录',
};

const POSTER_TYPE_LABELS = {
  netizen: '网友发送',
  char: '角色发帖',
  user: '我来发帖',
};

export class FanficTheaterUI {
  constructor({ account = 'default', getScopeKey = () => 'global', storage = globalThis.localStorage, fetchImpl = globalThis.fetch } = {}) {
    this.account = account;
    this.getScopeKey = getScopeKey;
    this.storage = storage;
    this.fetchImpl = fetchImpl;
    this.isOpen = false;
    this.tab = 'forum'; // forum | ao3 | foundPhone
    this.view = 'list'; // list | detail | create
    this.activeId = null;
    this.activeChapterIdx = 0;
    this.apiPreference = 'auto';
    this.apiLabel = '自动检测';
    this.busy = false;
    this.busyText = '';
    this.statusMsg = '';
    this.statusKind = 'info';
    this.worldbookEntries = [];
    this.editingMsgId = null;
    this.composeRole = 'user';
    this.composeType = 'text';
    this.draft = {};
    this.root = null;
    this.bodyEl = null;
    this.statusEl = null;
    this.state = loadTheaterState('global', this.storage);
    this.presets = loadTheaterPresets(this.storage);
  }

  get scopeKey() {
    try {
      return String(this.getScopeKey() || 'global').trim() || 'global';
    } catch {
      return 'global';
    }
  }

  notify(msg, kind = 'info') {
    this.statusMsg = String(msg || '');
    this.statusKind = kind;
    if (kind === 'error') globalThis.toastr?.error?.(this.statusMsg, '同人剧场');
    else if (kind === 'success') globalThis.toastr?.success?.(this.statusMsg, '同人剧场');
    if (this.statusEl) {
      this.statusEl.textContent = this.statusMsg;
      this.statusEl.className = `ft-status ft-status-${kind}`;
      this.statusEl.hidden = !this.statusMsg;
    }
  }

  persistState() {
    saveTheaterState(this.scopeKey, this.state, this.storage);
  }

  persistPresets() {
    saveTheaterPresets(this.presets, this.storage);
  }

  async refreshEnv() {
    this.state = loadTheaterState(this.scopeKey, this.storage);
    this.presets = loadTheaterPresets(this.storage);
    this.worldbookEntries = await loadWorldbookPickerEntries();
    const cfg = await resolveTheaterApiConfig({
      account: this.account,
      scopeKey: this.scopeKey,
      storage: this.storage,
      preference: this.apiPreference,
    });
    this.apiLabel = cfg ? cfg.label : '未配置 API';
    const ctx = getHostContextSnapshot();
    this.hostCtx = ctx;
    if (!this.draft.forum) {
      this.draft.forum = {
        board: '吃瓜综合版',
        posterType: 'netizen',
        charNames: ctx.charName,
        premise: '',
        style: '',
        commentCount: 8,
      };
    }
    if (!this.draft.ao3) {
      this.draft.ao3 = {
        rating: 'T',
        relationshipType: 'CP',
        allowCharPairings: false,
        fandom: ctx.charName,
        characters: ctx.charName,
        tags: '',
        premise: '',
        style: '',
        wordTarget: 1200,
      };
    }
    if (!this.draft.foundPhone) {
      this.draft.foundPhone = {
        title: '',
        userName: ctx.userName || '我',
        charName: ctx.charName || 'TA',
        otherName: '路人',
        premise: '',
        style: '',
        msgCount: 12,
      };
    }
  }

  async open(initialTab = null) {
    if (initialTab && ['forum', 'ao3', 'foundPhone'].includes(initialTab)) this.tab = initialTab;
    this.view = 'list';
    this.activeId = null;
    this.editingMsgId = null;
    this.statusMsg = '';
    ensureTheaterStyles();
    if (this.root) this.root.remove();
    this.isOpen = true;

    const root = this.root = el('div', { id: 'csy-fanfic-theater', role: 'dialog', 'aria-label': 'CSY 同人剧场' });
    const shell = this.shellEl = el('div', { className: `ft-shell is-${this.tab}` });

    const backupBtn = el('button', { type: 'button', className: 'ft-icon-btn', title: '导出备份', 'aria-label': '导出备份', onclick: () => this.exportBackup() });
    backupBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
    const importBtn = el('button', { type: 'button', className: 'ft-icon-btn', title: '导入备份', 'aria-label': '导入备份', onclick: () => this.triggerImport() });
    importBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';

    const prefLabels = { auto: '副优先', sub: '副API', main: '主API' };
    const apiCycleBtn = this.apiCycleBtn = el('button', {
      type: 'button',
      className: 'ft-api-pill',
      title: '点击切换生成通道',
      textContent: prefLabels[this.apiPreference] || '副优先',
      onclick: async () => {
        const order = ['auto', 'sub', 'main'];
        this.apiPreference = order[(order.indexOf(this.apiPreference) + 1) % order.length];
        apiCycleBtn.textContent = prefLabels[this.apiPreference];
        await this.refreshEnv().catch(err => this.notify(err?.message || '读取环境失败', 'error'));
        this.renderHeaderSubtitle();
      },
    });

    const header = el('header', { className: 'ft-header' },
      el('button', { type: 'button', className: 'ft-icon-btn', 'aria-label': '关闭剧场', textContent: '←', onclick: () => this.close() }),
      el('div', { className: 'ft-title-wrap' },
        el('div', { className: 'ft-title', textContent: this.getHeaderTitle() }),
        el('div', { className: 'ft-subtitle', textContent: `${this.hostCtx?.charName || '角色'} · ${this.apiLabel}` }),
      ),
      el('div', { className: 'ft-header-actions' }, apiCycleBtn, backupBtn, importBtn),
    );
    this.titleEl = header.querySelector('.ft-title');
    this.subtitleEl = header.querySelector('.ft-subtitle');

    const statusEl = this.statusEl = el('div', { className: 'ft-status', hidden: true });
    const bodyEl = this.bodyEl = el('main', { className: 'ft-body' });

    const nav = this.navEl = el('nav', { className: 'ft-nav', 'aria-label': '剧场板块' });

    shell.append(header, statusEl, bodyEl, nav);
    root.append(shell);
    root.addEventListener('click', e => {
      if (e.target === root) this.close();
    });
    document.body.append(root);
    this.onKey = e => {
      if (this.isOpen && e.key === 'Escape') {
        e.preventDefault();
        if (this.editingMsgId) { this.editingMsgId = null; this.renderBody(); }
        else if (this.view !== 'list') { this.view = 'list'; this.activeId = null; this.renderBody(); }
        else this.close();
      }
    };
    window.addEventListener('keydown', this.onKey);
    // Load local state immediately so UI opens instantaneously with zero lag
    this.state = loadTheaterState(this.scopeKey, this.storage);
    this.presets = loadTheaterPresets(this.storage);
    this.render();
    try {
      await this.refreshEnv();
      if (!this.isOpen) return;
      this.renderHeaderSubtitle();
      this.render();
    } catch (err) {
      this.notify(err?.message || '读取酒馆环境失败，仍可离线浏览与编辑。', 'error');
    }
  }

  close() {
    this.isOpen = false;
    this.editingMsgId = null;
    if (this.onKey) { window.removeEventListener('keydown', this.onKey); this.onKey = null; }
    this.root?.remove();
    this.root = null;
  }

  getHeaderTitle() {
    if (this.tab === 'ao3') return 'AO3 作品库';
    if (this.tab === 'foundPhone') return '微信 · 捡手机';
    return '吃瓜论坛';
  }

  renderHeaderSubtitle() {
    if (this.shellEl) this.shellEl.className = `ft-shell is-${this.tab}`;
    if (this.titleEl) this.titleEl.textContent = this.getHeaderTitle();
    if (this.subtitleEl) {
      this.subtitleEl.textContent = `${this.hostCtx?.charName || '角色'} · ${this.apiLabel}`;
    }
  }

  renderApiBar(bar) {
    if (!bar) return;
    bar.innerHTML = '';
    bar.append(
      el('span', { className: 'ft-api-label', textContent: '生成通道：' }),
      ...['auto', 'sub', 'main'].map(pref => el('button', {
        type: 'button',
        className: `ft-seg-btn ${this.apiPreference === pref ? 'is-active' : ''}`,
        textContent: pref === 'auto' ? '自动(副优先)' : (pref === 'sub' ? '副 API' : '主 API'),
        onclick: async () => {
          this.apiPreference = pref;
          await this.refreshEnv();
          this.renderHeaderSubtitle();
          this.renderApiBar(bar);
        },
      })),
    );
  }

  render() {
    this.renderHeaderSubtitle();
    this.renderNav();
    this.renderBody();
  }

  renderNav() {
    if (!this.navEl) return;
    this.navEl.innerHTML = '';
    const icons = {
      forum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
      ao3: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
      foundPhone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
    };
    const items = [
      { id: 'forum', label: '论坛体', count: this.state.forum.length },
      { id: 'ao3', label: 'AO3', count: this.state.ao3.length },
      { id: 'foundPhone', label: '捡手机', count: this.state.foundPhone.length },
    ];
    for (const item of items) {
      const iconSpan = el('span', { className: 'ft-nav-icon' });
      iconSpan.innerHTML = icons[item.id];
      this.navEl.append(el('button', {
        type: 'button',
        className: `ft-nav-btn nav-${item.id} ${this.tab === item.id ? 'is-active' : ''}`,
        onclick: () => {
          this.tab = item.id;
          this.view = 'list';
          this.activeId = null;
          this.editingMsgId = null;
          this.notify('');
          this.render();
        },
      },
      iconSpan,
      el('span', { className: 'ft-nav-label', textContent: item.count > 0 ? `${item.label} · ${item.count}` : item.label }),
      ));
    }
  }

  renderBody() {
    if (!this.bodyEl) return;
    this.bodyEl.innerHTML = '';
    this.bodyEl.className = `ft-body ft-tab-${this.tab}`;

    if (this.busy) {
      this.bodyEl.append(el('div', { className: 'ft-loading' },
        el('div', { className: 'ft-spinner' }),
        el('div', { textContent: this.busyText || '正在创作中…' }),
      ));
      return;
    }

    if (this.tab === 'forum') {
      if (this.view === 'create') this.renderForumCreate();
      else if (this.view === 'detail') this.renderForumDetail();
      else this.renderForumList();
    } else if (this.tab === 'ao3') {
      if (this.view === 'create') this.renderAo3Create();
      else if (this.view === 'detail') this.renderAo3Detail();
      else this.renderAo3List();
    } else {
      if (this.view === 'create') this.renderFoundCreate();
      else if (this.view === 'detail') this.renderFoundDetail();
      else this.renderFoundList();
    }
  }

  buildPresetField({ kind, label, placeholder, value, onChange }) {
    const textarea = el('textarea', {
      className: 'ft-textarea',
      rows: 3,
      placeholder,
      value,
    });
    textarea.value = value || '';
    textarea.addEventListener('input', () => onChange(textarea.value));

    const select = el('select', { className: 'ft-select-sm' });
    const populate = () => {
      select.innerHTML = '';
      select.append(el('option', { value: '', textContent: '套用已存方案…' }));
      for (const p of (this.presets[kind] || [])) {
        select.append(el('option', { value: p.id, textContent: p.name }));
      }
    };
    populate();
    select.addEventListener('change', () => {
      const found = (this.presets[kind] || []).find(x => x.id === select.value);
      if (found) {
        textarea.value = found.text;
        onChange(found.text);
        this.notify(`已套用方案「${found.name}」`, 'success');
      }
    });

    const saveBtn = el('button', {
      type: 'button',
      className: 'ft-mini-btn',
      textContent: '存方案',
      onclick: () => {
        const text = textarea.value.trim();
        if (!text) return this.notify('请先填写内容再存为方案。', 'error');
        const name = globalThis.prompt?.('给这个方案起个名字：') || '';
        if (!name.trim()) return;
        try {
          const res = upsertPreset(this.presets, kind, { name: name.trim(), text });
          this.presets = res.presets;
          this.persistPresets();
          populate();
          this.notify(`已保存方案「${res.preset.name}」`, 'success');
        } catch (err) {
          this.notify(err.message, 'error');
        }
      },
    });

    const delBtn = el('button', {
      type: 'button',
      className: 'ft-mini-btn',
      textContent: '删方案',
      onclick: () => {
        if (!select.value) return this.notify('请先在下拉框选中要删除的方案。', 'error');
        this.presets = deletePreset(this.presets, kind, select.value);
        this.persistPresets();
        populate();
        this.notify('已删除选中方案。', 'info');
      },
    });

    const toolbar = el('div', { className: 'ft-field-tools' }, select, saveBtn, delBtn);

    if (this.worldbookEntries.length > 0) {
      const wbSelect = el('select', { className: 'ft-select-sm' },
        el('option', { value: '', textContent: '从世界书填入…' }),
        ...this.worldbookEntries.map(e => el('option', { value: e.id, textContent: e.title.slice(0, 26) })),
      );
      wbSelect.addEventListener('change', () => {
        const entry = this.worldbookEntries.find(x => x.id === wbSelect.value);
        if (entry) {
          textarea.value = textarea.value.trim() ? `${textarea.value.trim()}\n${entry.content}` : entry.content;
          onChange(textarea.value);
          setSelectValue(wbSelect, '');
          this.notify(`已从世界书填入「${entry.title}」`, 'success');
        }
      });
      toolbar.append(wbSelect);
    }

    return el('div', { className: 'ft-field' },
      el('label', { className: 'ft-label', textContent: label }),
      toolbar,
      textarea,
    );
  }

  async runWithBusy(text, fn) {
    this.busy = true;
    this.busyText = text;
    this.notify('');
    this.renderBody();
    try {
      await fn();
    } catch (err) {
      this.notify(err?.message || '操作失败，请重试。', 'error');
    } finally {
      this.busy = false;
      this.render();
    }
  }

  // ==================== FORUM ====================

  renderForumList() {
    this.bodyEl.append(el('div', { className: 'ft-board-strip' },
      ...['全部热帖', '吃瓜综合', '校园墙', '匿名树洞', '深夜碎碎念'].map((b, i) => el('button', {
        type: 'button',
        className: `ft-board-pill ${i === 0 ? 'is-active' : ''}`,
        textContent: b,
        onclick: () => {
          if (i > 0 && this.draft.forum) this.draft.forum.board = b;
          this.view = 'create';
          this.renderBody();
        },
      })),
    ));
    if (!this.state.forum.length) {
      const badge = el('div', { className: 'ft-hero-badge' });
      badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="13" y2="13"/></svg>';
      const ideas = [
        { label: '深夜楼下偶遇', board: '吃瓜综合', premise: '有人深夜下楼拿外卖，正好撞见角色在楼下等人，帖子瞬间盖起高楼。' },
        { label: '匿名求助贴', board: '匿名树洞', premise: '网友匿名吐槽对象嘴硬心软，结果当事人疑似顺着网线来评论区对线了。' },
        { label: '聚会掉马现场', board: '校园墙', premise: '同学聚会上不小心漏出的小细节，被全校吃瓜群众扒了个底朝天。' },
      ];
      this.bodyEl.append(el('div', { className: 'ft-hero-empty' },
        badge,
        el('h3', { className: 'ft-hero-title', textContent: '广场还挺安静' }),
        el('p', { className: 'ft-hero-desc', textContent: '选个发帖人（网友 / 角色 / 你），一键生成带楼中楼互怼的吃瓜热帖。' }),
        el('button', { type: 'button', className: 'ft-hero-cta', textContent: '+ 开一楼热帖', onclick: () => { this.view = 'create'; this.renderBody(); } }),
        el('div', { className: 'ft-ideas-wrap' },
          el('div', { className: 'ft-ideas-label', textContent: '试试这些灵感' }),
          el('div', { className: 'ft-ideas-grid' }, ...ideas.map(idea => el('button', {
            type: 'button',
            className: 'ft-idea-chip',
            textContent: idea.label,
            onclick: () => {
              this.draft.forum = { ...this.draft.forum, board: idea.board, premise: idea.premise, posterType: 'netizen' };
              this.view = 'create';
              this.renderBody();
            },
          }))),
        ),
      ));
      return;
    }
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title', textContent: '热帖广场' }),
      el('button', { type: 'button', className: 'ft-primary-btn', textContent: '+ 发新帖', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    const list = el('div', { className: 'ft-card-list' });
    for (const post of this.state.forum) {
      list.append(el('article', {
        className: 'ft-card ft-forum-card',
        onclick: () => { this.activeId = post.id; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: 'ft-tag-pill', textContent: post.board }),
        el('span', { className: 'ft-muted', textContent: `${POSTER_TYPE_LABELS[post.posterType] || '网友'} · ${post.posterName}` }),
      ),
      el('h3', { className: 'ft-card-title', textContent: post.title }),
      el('p', { className: 'ft-card-excerpt', textContent: post.content.slice(0, 120) }),
      el('div', { className: 'ft-card-foot' },
        el('span', { textContent: `👍 ${post.likes || 0}` }),
        el('span', { textContent: `💬 ${post.comments?.length || 0} 楼` }),
        el('span', { className: 'ft-muted', textContent: formatTimeShort(post.createdAt) }),
      ),
      ));
    }
    this.bodyEl.append(list);
  }

  renderForumCreate() {
    const d = this.draft.forum;
    const boardInput = el('input', { className: 'ft-input', type: 'text', value: d.board, placeholder: '例如：吃瓜综合版 / 树洞 / 校园墙' });
    boardInput.addEventListener('input', () => { d.board = boardInput.value; });

    const charInput = el('input', { className: 'ft-input', type: 'text', value: d.charNames, placeholder: '多个角色用逗号隔开' });
    charInput.addEventListener('input', () => { d.charNames = charInput.value; });

    const countInput = el('input', { className: 'ft-input', type: 'number', min: 4, max: 20, value: d.commentCount });
    countInput.addEventListener('input', () => { d.commentCount = Number(countInput.value) || 8; });

    const posterWrap = el('div', { className: 'ft-wrap-btns' });
    const renderPosterBtns = () => {
      posterWrap.innerHTML = '';
      for (const [k, label] of Object.entries(POSTER_TYPE_LABELS)) {
        posterWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.posterType === k ? 'is-active' : ''}`,
          textContent: label,
          onclick: () => { d.posterType = k; renderPosterBtns(); },
        }));
      }
    };
    renderPosterBtns();

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '新建论坛热帖' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '发帖人身份（支持网友发送）' }), posterWrap),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '版块名称' }), boardInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '参与角色（逗号分隔）' }), charInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '初始评论楼数' }), countInput),
        this.buildPresetField({
          kind: 'setting',
          label: '帖子设定 / 故事梗概',
          placeholder: '写清楚发生了什么瓜、关系背景。选「网友发送」时 AI 会自行判断发帖人是路人还是共同好友。',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '文风要求（可选）',
          placeholder: '例如：微博吃瓜体、豆瓣小组风、校园表白墙语气…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-btn-block',
          textContent: '生成热帖与楼中楼评论',
          onclick: () => this.runWithBusy('正在生成论坛热帖与网友评论…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const charNames = String(d.charNames || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
            const raw = await generateForumPost({
              apiConfig,
              board: d.board || '吃瓜综合版',
              posterType: d.posterType,
              charNames: charNames.length ? charNames : [this.hostCtx?.charName || '角色'],
              userName: this.hostCtx?.userName || '我',
              charDesc: this.hostCtx?.charDesc || '',
              premise: d.premise,
              style: d.style,
              commentCount: d.commentCount,
              fetchImpl: this.fetchImpl,
            });
            const res = addForumPost(this.state, raw);
            this.state = res.state;
            this.persistState();
            this.activeId = res.post.id;
            this.view = 'detail';
            this.notify('新帖子已发布！', 'success');
          }),
        }),
      ),
    );
  }

  renderForumDetail() {
    const post = this.state.forum.find(x => x.id === this.activeId);
    if (!post) { this.view = 'list'; return this.renderForumList(); }

    const noteInput = el('input', { className: 'ft-input', type: 'text', placeholder: '续楼走向提示（可选），例如：当事人突然空降辟谣…' });

    const commentsWrap = el('div', { className: 'ft-comment-list' });
    (post.comments || []).forEach((c, idx) => {
      const avatarText = c.isChar ? '角' : (c.isUser ? '我' : '友');
      const avatarCls = `ft-avatar ${c.isChar ? 'is-char' : (c.isUser ? 'is-user' : 'is-netizen')}`;
      commentsWrap.append(el('div', { className: `ft-comment ${c.isChar ? 'is-char' : ''}` },
        el('div', { className: avatarCls, textContent: avatarText }),
        el('div', { className: 'ft-comment-main' },
          el('div', { className: 'ft-comment-head' },
            el('span', { className: 'ft-comment-author', textContent: c.author }),
            c.isChar ? el('span', { className: 'ft-badge-char', textContent: '角色' }) : null,
            c.isUser ? el('span', { className: 'ft-badge-user', textContent: '我' }) : null,
            el('span', { className: 'ft-muted', textContent: `#${idx + 1} · ${c.time}` }),
          ),
          c.replyToAuthor ? el('div', { className: 'ft-quote-block' },
            el('span', { className: 'ft-quote-text', textContent: `回复 @${c.replyToAuthor}：${c.replyToSnippet || '…'}` }),
          ) : null,
          el('div', { className: 'ft-comment-body', textContent: c.content }),
          el('button', {
            type: 'button',
            className: `ft-like-btn ${c.liked ? 'is-liked' : ''}`,
            textContent: `👍 ${c.likes || 0}`,
            onclick: () => {
              this.state = toggleForumLike(this.state, post.id, c.id);
              this.persistState();
              this.renderBody();
            },
          }),
        ),
      ));
    });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除帖子',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'forum', post.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('article', { className: 'ft-post-detail' },
        el('div', { className: 'ft-card-meta' },
          el('span', { className: 'ft-tag-pill', textContent: post.board }),
          el('span', { className: 'ft-muted', textContent: `楼主：${post.posterName}` }),
        ),
        el('h2', { className: 'ft-detail-title', textContent: post.title }),
        el('div', { className: 'ft-detail-content', textContent: post.content }),
        el('div', { className: 'ft-card-foot' },
          el('button', {
            type: 'button',
            className: `ft-like-btn ${post.liked ? 'is-liked' : ''}`,
            textContent: `👍 点赞 ${post.likes || 0}`,
            onclick: () => {
              this.state = toggleForumLike(this.state, post.id);
              this.persistState();
              this.renderBody();
            },
          }),
          el('span', { className: 'ft-muted', textContent: `共 ${post.comments?.length || 0} 条评论` }),
        ),
      ),
      el('div', { className: 'ft-subhead', textContent: '全部评论' }),
      commentsWrap,
      el('div', { className: 'ft-continue-bar' },
        noteInput,
        el('button', {
          type: 'button',
          className: 'ft-primary-btn',
          textContent: '续楼 +5',
          onclick: () => this.runWithBusy('正在召唤网友与角色续楼…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const added = await continueForumReplies({ apiConfig, post, userPromptNote: noteInput.value.trim(), count: 5, fetchImpl: this.fetchImpl });
            this.state = appendForumComments(this.state, post.id, added).state;
            this.persistState();
            this.notify(`已续写 ${added.length} 条评论`, 'success');
          }),
        }),
      ),
    );
  }

  // ==================== AO3 ====================

  renderAo3List() {
    if (!this.state.ao3.length) {
      const badge = el('div', { className: 'ft-hero-badge is-ao3' });
      badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><line x1="9" y1="8" x2="16" y2="8"/><line x1="9" y1="12" x2="14" y2="12"/></svg>';
      const ideas = [
        { label: '雨夜重逢', rating: 'T', tags: '重逢, 破镜重圆, 雨夜', premise: '分别三年后的一个暴雨夜，你们在旧街角的避雨屋檐下再次相遇。' },
        { label: '契约恋人', rating: 'M', tags: '先婚后爱, 暗恋, 拉扯', premise: '一纸各取所需的合约，却在日复一日的同居中渐渐失控。' },
        { label: '失忆反转', rating: 'T', tags: '失忆, 双向奔赴, 甜虐', premise: '一场意外让他忘记了很多人，却本能地只记得关于你的每一个习惯。' },
      ];
      this.bodyEl.append(el('div', { className: 'ft-hero-empty is-ao3' },
        badge,
        el('h3', { className: 'ft-hero-title', textContent: 'Archive of Our Own' }),
        el('p', { className: 'ft-hero-desc', textContent: '支持分级、标签、CP/CB 关系线（默认仅写角色×你），还能无限续章与收 Kudos。' }),
        el('button', { type: 'button', className: 'ft-hero-cta is-ao3', textContent: '+ 起稿新作品', onclick: () => { this.view = 'create'; this.renderBody(); } }),
        el('div', { className: 'ft-ideas-wrap' },
          el('div', { className: 'ft-ideas-label', textContent: '一键套用脑洞' }),
          el('div', { className: 'ft-ideas-grid' }, ...ideas.map(idea => el('button', {
            type: 'button',
            className: 'ft-idea-chip',
            textContent: idea.label,
            onclick: () => {
              this.draft.ao3 = { ...this.draft.ao3, rating: idea.rating, tags: idea.tags, premise: idea.premise };
              this.view = 'create';
              this.renderBody();
            },
          }))),
        ),
      ));
      return;
    }
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title ft-ao3-wordmark', textContent: 'Archive of Our Own' }),
      el('button', { type: 'button', className: 'ft-primary-btn ft-ao3-btn', textContent: '+ 新作品', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    const list = el('div', { className: 'ft-card-list' });
    for (const work of this.state.ao3) {
      const totalWords = (work.chapters || []).reduce((sum, ch) => sum + (ch.wordCount || 0), 0);
      list.append(el('article', {
        className: 'ft-card ft-ao3-card',
        onclick: () => { this.activeId = work.id; this.activeChapterIdx = 0; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: ratingBadgeClass(work.rating), textContent: work.rating }),
        el('span', { className: 'ft-tag-pill', textContent: work.relationshipType }),
        el('span', { className: 'ft-muted', textContent: work.fandom }),
      ),
      el('h3', { className: 'ft-card-title ft-ao3-title', textContent: work.title }),
      el('div', { className: 'ft-tag-row' }, ...(work.tags || []).slice(0, 6).map(t => el('span', { className: 'ft-ao3-tag', textContent: t }))),
      el('p', { className: 'ft-card-excerpt', textContent: work.summary || work.chapters?.[0]?.content?.slice(0, 120) || '' }),
      el('div', { className: 'ft-card-foot' },
        el('span', { textContent: `❤ ${work.kudos || 0} Kudos` }),
        el('span', { textContent: `📖 ${work.chapters?.length || 0} 章` }),
        el('span', { className: 'ft-muted', textContent: `${totalWords} 字` }),
      ),
      ));
    }
    this.bodyEl.append(list);
  }

  renderAo3Create() {
    const d = this.draft.ao3;
    const ratingWrap = el('div', { className: 'ft-wrap-btns' });
    const renderRatings = () => {
      ratingWrap.innerHTML = '';
      for (const r of ['G', 'T', 'M', 'E']) {
        ratingWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.rating === r ? 'is-active' : ''}`,
          textContent: r,
          onclick: () => { d.rating = r; renderRatings(); },
        }));
      }
      for (const rel of ['CP', 'CB']) {
        ratingWrap.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${d.relationshipType === rel ? 'is-active' : ''}`,
          textContent: rel === 'CP' ? 'CP 向' : 'CB 向',
          onclick: () => { d.relationshipType = rel; renderRatings(); },
        }));
      }
    };
    renderRatings();

    const allowPairBox = el('input', { type: 'checkbox' });
    allowPairBox.checked = Boolean(d.allowCharPairings);
    allowPairBox.addEventListener('change', () => { d.allowCharPairings = allowPairBox.checked; });

    const fandomInput = el('input', { className: 'ft-input', type: 'text', value: d.fandom, placeholder: '原作 / 世界观名称' });
    fandomInput.addEventListener('input', () => { d.fandom = fandomInput.value; });

    const charsInput = el('input', { className: 'ft-input', type: 'text', value: d.characters, placeholder: '角色名（逗号隔开）' });
    charsInput.addEventListener('input', () => { d.characters = charsInput.value; });

    const tagsInput = el('input', { className: 'ft-input', type: 'text', value: d.tags, placeholder: '例如：先婚后爱, 暗恋, 双向奔赴, 雨夜' });
    tagsInput.addEventListener('input', () => { d.tags = tagsInput.value; });

    const wordInput = el('input', { className: 'ft-input', type: 'number', min: 400, max: 4000, step: 100, value: d.wordTarget });
    wordInput.addEventListener('input', () => { d.wordTarget = Number(wordInput.value) || 1200; });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回作品库', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '创作 AO3 新作品' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '分级与倾向' }), ratingWrap),
        el('label', { className: 'ft-checkbox-row' }, allowPairBox, el('span', { textContent: '允许角色之间互相配对（默认关闭，仅写「角色 × 你」防乱拉郎）' })),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '原作 / 圈子' }), fandomInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '出场角色（逗号分隔）' }), charsInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '期望标签 Tags' }), tagsInput),
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '目标字数' }), wordInput),
        this.buildPresetField({
          kind: 'setting',
          label: '剧情设定 / 梗概',
          placeholder: '写下脑洞、关系线、开篇场景…',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '文风要求（可从世界书选择）',
          placeholder: '例如：冷调电影感、细腻心理描写、慢热文学风…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-ao3-btn ft-btn-block',
          textContent: '生成作品与第一章',
          onclick: () => this.runWithBusy('正在创作 AO3 作品与第一章…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const chars = String(d.characters || '').split(/[,，、]/).map(s => s.trim()).filter(Boolean);
            const raw = await generateAo3Work({
              apiConfig,
              rating: d.rating,
              relationshipType: d.relationshipType,
              allowCharPairings: d.allowCharPairings,
              characters: chars.length ? chars : [this.hostCtx?.charName || '角色'],
              userName: this.hostCtx?.userName || '我',
              fandom: d.fandom || this.hostCtx?.charName || 'Original Work',
              tags: d.tags,
              charDesc: this.hostCtx?.charDesc || '',
              premise: d.premise,
              style: d.style,
              wordTarget: d.wordTarget,
              fetchImpl: this.fetchImpl,
            });
            const res = addAo3Work(this.state, raw);
            this.state = res.state;
            this.persistState();
            this.activeId = res.work.id;
            this.activeChapterIdx = 0;
            this.view = 'detail';
            this.notify('作品已上架 AO3 作品库！', 'success');
          }),
        }),
      ),
    );
  }

  renderAo3Detail() {
    const work = this.state.ao3.find(x => x.id === this.activeId);
    if (!work) { this.view = 'list'; return this.renderAo3List(); }
    const chapters = work.chapters || [];
    const chIdx = Math.min(Math.max(0, this.activeChapterIdx), Math.max(0, chapters.length - 1));
    const chapter = chapters[chIdx];

    const chapterTabs = el('div', { className: 'ft-wrap-btns' },
      ...chapters.map((ch, idx) => el('button', {
        type: 'button',
        className: `ft-seg-btn ${idx === chIdx ? 'is-active' : ''}`,
        textContent: `第 ${ch.number || idx + 1} 章`,
        onclick: () => { this.activeChapterIdx = idx; this.renderBody(); },
      })),
    );

    const dirInput = el('input', { className: 'ft-input', type: 'text', placeholder: '下一章走向提示（可选）…' });
    const myCommentInput = el('input', { className: 'ft-input', type: 'text', placeholder: '留下一条读者评论…' });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回作品库', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除作品',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'ao3', work.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('div', { className: 'ft-ao3-meta-box' },
        el('div', { className: 'ft-card-meta' },
          el('span', { className: ratingBadgeClass(work.rating), textContent: work.rating }),
          el('span', { className: 'ft-tag-pill', textContent: `${work.relationshipType} · ${work.allowCharPairings ? '允许互配' : '仅角色×你'}` }),
          el('span', { className: 'ft-muted', textContent: `作者：${work.author}` }),
        ),
        el('h2', { className: 'ft-detail-title ft-ao3-title', textContent: work.title }),
        el('div', { className: 'ft-tag-row' }, ...(work.tags || []).map(t => el('span', { className: 'ft-ao3-tag', textContent: t }))),
        work.summary ? el('div', { className: 'ft-ao3-summary', textContent: `简介：${work.summary}` }) : null,
      ),
      chapters.length > 1 ? chapterTabs : null,
      chapter ? el('article', { className: 'ft-ao3-reader' },
        el('h3', { className: 'ft-chapter-title', textContent: chapter.title }),
        el('div', { className: 'ft-chapter-body', textContent: chapter.content }),
      ) : null,
      el('div', { className: 'ft-ao3-actions' },
        el('button', {
          type: 'button',
          className: `ft-kudos-btn ${work.kudosGiven ? 'is-liked' : ''}`,
          textContent: `❤ Kudos (${work.kudos || 0})`,
          onclick: () => {
            this.state = toggleAo3Kudos(this.state, work.id);
            this.persistState();
            this.renderBody();
          },
        }),
      ),
      el('div', { className: 'ft-continue-bar' },
        dirInput,
        el('button', {
          type: 'button',
          className: 'ft-primary-btn ft-ao3-btn',
          textContent: '续写下一章',
          onclick: () => this.runWithBusy('正在续写下一章…', async () => {
            const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
            const res = await generateAo3Chapter({ apiConfig, work, direction: dirInput.value.trim(), wordTarget: this.draft.ao3?.wordTarget || 1200, fetchImpl: this.fetchImpl });
            this.state = appendAo3Chapter(this.state, work.id, res.chapter, res.comments).state;
            this.persistState();
            this.activeChapterIdx = (this.state.ao3.find(x => x.id === work.id)?.chapters?.length || 1) - 1;
            this.notify('新章节已上架！', 'success');
          }),
        }),
      ),
      el('div', { className: 'ft-subhead', textContent: `读者评论 (${work.comments?.length || 0})` }),
      el('div', { className: 'ft-ao3-comments' },
        ...(work.comments || []).map(c => el('div', { className: 'ft-ao3-comment' },
          el('div', { className: 'ft-comment-head' },
            el('span', { className: 'ft-comment-author', textContent: c.author }),
            c.isChar ? el('span', { className: 'ft-badge-char', textContent: '角色' }) : null,
          ),
          el('div', { className: 'ft-comment-body', textContent: c.content }),
        )),
      ),
      el('div', { className: 'ft-continue-bar' },
        myCommentInput,
        el('button', {
          type: 'button',
          className: 'ft-chip-btn',
          textContent: '发评论',
          onclick: () => {
            if (!myCommentInput.value.trim()) return;
            this.state = addAo3Comment(this.state, work.id, { author: this.hostCtx?.userName || 'Reader', content: myCommentInput.value.trim() }).state;
            this.persistState();
            this.renderBody();
          },
        }),
      ),
    );
  }

  // ==================== FOUND PHONE (捡手机) ====================

  renderFoundList() {
    this.bodyEl.append(el('div', { className: 'ft-search-mock', textContent: '🔍 搜索聊天体记录' }));
    if (!this.state.foundPhone.length) {
      const badge = el('div', { className: 'ft-hero-badge is-foundPhone' });
      badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>';
      const ideas = [
        { label: '微醺发错消息', title: '凌晨一点的语音条', premise: '角色微醺后本想发备忘录，结果不小心直接发到了你的微信上。' },
        { label: '嘴硬关心', title: '下雨记得带伞', premise: '嘴上说着顺路而已，其实专门绕了半座城过来送伞和热饮。' },
        { label: '意外转账', title: '这笔钱什么意思', premise: '深夜突然收到一笔备注暧昧的转账，两个人装傻又试探。' },
      ];
      this.bodyEl.append(el('div', { className: 'ft-hero-empty is-foundPhone' },
        badge,
        el('h3', { className: 'ft-hero-title', textContent: '还没有聊天体' }),
        el('p', { className: 'ft-hero-desc', textContent: '文字、照片、语音、定位、红包、转账与通话都能生成，点击任意气泡即可编辑。' }),
        el('button', { type: 'button', className: 'ft-hero-cta is-foundPhone', textContent: '+ 新建聊天体', onclick: () => { this.view = 'create'; this.renderBody(); } }),
        el('div', { className: 'ft-ideas-wrap' },
          el('div', { className: 'ft-ideas-label', textContent: '挑一个开聊梗' }),
          el('div', { className: 'ft-ideas-grid' }, ...ideas.map(idea => el('button', {
            type: 'button',
            className: 'ft-idea-chip',
            textContent: idea.label,
            onclick: () => {
              this.draft.foundPhone = { ...this.draft.foundPhone, title: idea.title, premise: idea.premise };
              this.view = 'create';
              this.renderBody();
            },
          }))),
        ),
      ));
      return;
    }
    this.bodyEl.append(el('div', { className: 'ft-section-head' },
      el('div', { className: 'ft-section-title', textContent: '聊天体存档' }),
      el('button', { type: 'button', className: 'ft-primary-btn', textContent: '+ 新建', onclick: () => { this.view = 'create'; this.renderBody(); } }),
    ));
    const list = el('div', { className: 'ft-card-list' });
    for (const chat of this.state.foundPhone) {
      list.append(el('article', {
        className: 'ft-card',
        onclick: () => { this.activeId = chat.id; this.editingMsgId = null; this.view = 'detail'; this.renderBody(); },
      },
      el('div', { className: 'ft-card-meta' },
        el('span', { className: 'ft-tag-pill', textContent: `${chat.charName} × ${chat.userName}` }),
        el('span', { className: 'ft-muted', textContent: `${chat.messages?.length || 0} 条消息` }),
      ),
      el('h3', { className: 'ft-card-title', textContent: chat.title }),
      el('p', { className: 'ft-card-excerpt', textContent: chat.premise || chat.messages?.[0]?.content || '点击进入查看与编辑气泡…' }),
      ));
    }
    this.bodyEl.append(list);
  }

  renderFoundCreate() {
    const d = this.draft.foundPhone;
    const titleInput = el('input', { className: 'ft-input', type: 'text', value: d.title, placeholder: '标题（可选，AI 会自动起）' });
    titleInput.addEventListener('input', () => { d.title = titleInput.value; });
    const charInput = el('input', { className: 'ft-input', type: 'text', value: d.charName, placeholder: '角色名' });
    charInput.addEventListener('input', () => { d.charName = charInput.value; });
    const userInput = el('input', { className: 'ft-input', type: 'text', value: d.userName, placeholder: '你的名字' });
    userInput.addEventListener('input', () => { d.userName = userInput.value; });
    const otherInput = el('input', { className: 'ft-input', type: 'text', value: d.otherName, placeholder: '第三人/好友名（可选）' });
    otherInput.addEventListener('input', () => { d.otherName = otherInput.value; });
    const countInput = el('input', { className: 'ft-input', type: 'number', min: 4, max: 24, value: d.msgCount });
    countInput.addEventListener('input', () => { d.msgCount = Number(countInput.value) || 12; });

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: '新建捡手机聊天体' }),
      ),
      el('div', { className: 'ft-form' },
        el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '标题' }), titleInput),
        el('div', { className: 'ft-grid-2' },
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '角色名' }), charInput),
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '我的名字' }), userInput),
        ),
        el('div', { className: 'ft-grid-2' },
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '第三方联系人' }), otherInput),
          el('div', { className: 'ft-field' }, el('label', { className: 'ft-label', textContent: '生成条数' }), countInput),
        ),
        this.buildPresetField({
          kind: 'setting',
          label: '前提剧情与关系',
          placeholder: '写清楚两人现在的关系与正在发生的事（不会强行写成“捡到丢失手机”）。',
          value: d.premise,
          onChange: v => { d.premise = v; },
        }),
        this.buildPresetField({
          kind: 'style',
          label: '聊天语气 / 文风（可选）',
          placeholder: '例如：嘴硬心软、深夜微醺、微信口语短句…',
          value: d.style,
          onChange: v => { d.style = v; },
        }),
        el('div', { className: 'ft-wrap-btns' },
          el('button', {
            type: 'button',
            className: 'ft-primary-btn',
            textContent: 'AI 生成聊天记录',
            onclick: () => this.runWithBusy('正在生成聊天体气泡…', async () => {
              const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
              const raw = await generateFoundPhoneChat({
                apiConfig,
                title: d.title,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                charDesc: this.hostCtx?.charDesc || '',
                premise: d.premise,
                style: d.style,
                msgCount: d.msgCount,
                fetchImpl: this.fetchImpl,
              });
              const res = addFoundChat(this.state, {
                title: raw.title || d.title || `${d.charName} 的聊天体`,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                premise: d.premise,
                style: d.style,
                messages: raw.messages,
              });
              this.state = res.state;
              this.persistState();
              this.activeId = res.chat.id;
              this.view = 'detail';
              this.notify('聊天体已生成，点击任意气泡可编辑！', 'success');
            }),
          }),
          el('button', {
            type: 'button',
            className: 'ft-chip-btn',
            textContent: '建空白页手写',
            onclick: () => {
              const res = addFoundChat(this.state, {
                title: d.title || `${d.charName || 'TA'} 的聊天体`,
                userName: d.userName || '我',
                charName: d.charName || 'TA',
                otherName: d.otherName || '路人',
                premise: d.premise,
                style: d.style,
                messages: [],
              });
              this.state = res.state;
              this.persistState();
              this.activeId = res.chat.id;
              this.view = 'detail';
              this.render();
            },
          }),
        ),
      ),
    );
  }

  renderFoundBubbleContent(m) {
    if (m.type === 'photo') {
      return el('div', { className: 'ft-bubble-card' },
        el('div', { className: 'ft-bubble-card-title', textContent: '🖼 照片' }),
        el('div', { textContent: m.content || '一张照片' }),
      );
    }
    if (m.type === 'voice') {
      return el('div', { className: 'ft-bubble-voice' },
        el('div', { className: 'ft-voice-bar', textContent: `((•)) ${m.duration || '5"'}` }),
        m.content ? el('div', { className: 'ft-voice-text', textContent: m.content }) : null,
      );
    }
    if (m.type === 'location') {
      return el('div', { className: 'ft-bubble-card' },
        el('div', { className: 'ft-bubble-card-title', textContent: `📍 ${m.content || '定位'}` }),
        m.note ? el('div', { className: 'ft-muted', textContent: m.note }) : null,
      );
    }
    if (m.type === 'redpacket') {
      return el('div', { className: 'ft-bubble-redpacket' },
        el('div', { className: 'ft-rp-title', textContent: `🧧 红包 ¥${m.amount || '0.00'}` }),
        el('div', { className: 'ft-rp-note', textContent: m.note || '恭喜发财，大吉大利' }),
      );
    }
    if (m.type === 'transfer') {
      return el('div', { className: 'ft-bubble-transfer' },
        el('div', { className: 'ft-rp-title', textContent: `💸 转账 ¥${m.amount || '0.00'}` }),
        el('div', { className: 'ft-rp-note', textContent: m.note || '转账备注' }),
      );
    }
    if (m.type === 'call') {
      return el('div', { className: 'ft-bubble-call', textContent: `📞 ${m.note || '通话时长'} ${m.duration || '00:30'}` });
    }
    return el('div', { className: 'ft-bubble-text', textContent: m.content });
  }

  renderFoundDetail() {
    const chat = this.state.foundPhone.find(x => x.id === this.activeId);
    if (!chat) { this.view = 'list'; return this.renderFoundList(); }

    const stream = el('div', { className: 'ft-chat-stream' });
    if (!(chat.messages || []).length) {
      stream.append(el('div', { className: 'ft-empty', textContent: '还没有消息气泡，在下方切换身份手写一条，或点「AI 续聊」吧！' }));
    }
    for (const m of (chat.messages || [])) {
      const isRight = m.senderRole === 'user';
      const row = el('div', { className: `ft-msg-row ${isRight ? 'is-right' : 'is-left'} role-${m.senderRole}` },
        el('div', { className: 'ft-msg-sender', textContent: `${m.senderName}${m.time ? ` · ${m.time}` : ''}` }),
        el('button', {
          type: 'button',
          className: `ft-bubble type-${m.type} ${isRight ? 'is-user' : (m.senderRole === 'other' ? 'is-other' : 'is-char')}`,
          title: '点击编辑这条气泡',
          onclick: () => {
            this.editingMsgId = this.editingMsgId === m.id ? null : m.id;
            this.renderBody();
          },
        }, this.renderFoundBubbleContent(m)),
      );
      stream.append(row);

      if (this.editingMsgId === m.id) {
        const draft = { ...m };
        const roleSel = el('select', { className: 'ft-select-sm' },
          el('option', { value: 'user', textContent: `我 (${chat.userName})` }),
          el('option', { value: 'char', textContent: `角色 (${chat.charName})` }),
          el('option', { value: 'other', textContent: `其他 (${chat.otherName})` }),
        );
        setSelectValue(roleSel, draft.senderRole);
        roleSel.addEventListener('change', () => {
          draft.senderRole = roleSel.value;
          draft.senderName = draft.senderRole === 'user' ? chat.userName : (draft.senderRole === 'char' ? chat.charName : chat.otherName);
        });

        const typeSel = el('select', { className: 'ft-select-sm' },
          ...Object.entries(MSG_TYPE_LABELS).map(([k, lbl]) => el('option', { value: k, textContent: lbl })),
        );
        setSelectValue(typeSel, draft.type);
        typeSel.addEventListener('change', () => { draft.type = typeSel.value; });

        const contentIn = el('textarea', { className: 'ft-textarea', rows: 2, placeholder: '文字/照片描述/语音转写/地点' });
        contentIn.value = draft.content || '';
        contentIn.addEventListener('input', () => { draft.content = contentIn.value; });

        const amountIn = el('input', { className: 'ft-input', type: 'text', value: draft.amount || '', placeholder: '金额（红包/转账）' });
        amountIn.addEventListener('input', () => { draft.amount = amountIn.value; });

        const noteIn = el('input', { className: 'ft-input', type: 'text', value: draft.note || '', placeholder: '备注/祝福语/通话状态' });
        noteIn.addEventListener('input', () => { draft.note = noteIn.value; });

        const durIn = el('input', { className: 'ft-input', type: 'text', value: draft.duration || '', placeholder: '时长（语音如 6" / 通话 03:12）' });
        durIn.addEventListener('input', () => { draft.duration = durIn.value; });

        stream.append(el('div', { className: 'ft-inline-editor' },
          el('div', { className: 'ft-field-tools' }, roleSel, typeSel),
          contentIn,
          el('div', { className: 'ft-grid-2' }, amountIn, durIn),
          noteIn,
          el('div', { className: 'ft-wrap-btns' },
            el('button', {
              type: 'button',
              className: 'ft-primary-btn',
              textContent: '保存修改',
              onclick: () => {
                this.state = updateFoundMessage(this.state, chat.id, m.id, draft);
                this.persistState();
                this.editingMsgId = null;
                this.notify('气泡已更新', 'success');
                this.renderBody();
              },
            }),
            el('button', {
              type: 'button',
              className: 'ft-chip-btn ft-danger',
              textContent: '删除气泡',
              onclick: () => {
                this.state = deleteFoundMessage(this.state, chat.id, m.id);
                this.persistState();
                this.editingMsgId = null;
                this.renderBody();
              },
            }),
            el('button', { type: 'button', className: 'ft-chip-btn', textContent: '取消', onclick: () => { this.editingMsgId = null; this.renderBody(); } }),
          ),
        ));
      }
    }

    const roleBar = el('div', { className: 'ft-wrap-btns' });
    const renderRoleBar = () => {
      roleBar.innerHTML = '';
      for (const [r, lbl] of [['user', `以「${chat.userName}」发送`], ['char', `以「${chat.charName}」发送`], ['other', `以「${chat.otherName}」发送`]]) {
        roleBar.append(el('button', {
          type: 'button',
          className: `ft-seg-btn ${this.composeRole === r ? 'is-active' : ''}`,
          textContent: lbl,
          onclick: () => { this.composeRole = r; renderRoleBar(); },
        }));
      }
    };
    renderRoleBar();

    const typeSel = el('select', { className: 'ft-select-sm' },
      ...Object.entries(MSG_TYPE_LABELS).map(([k, lbl]) => el('option', { value: k, textContent: lbl })),
    );
    setSelectValue(typeSel, this.composeType);
    typeSel.addEventListener('change', () => { this.composeType = typeSel.value; });

    const textIn = el('input', { className: 'ft-input', type: 'text', placeholder: '输入内容（红包/转账填金额，如 88.00）…' });
    const addBubble = () => {
      const val = textIn.value.trim();
      if (!val) return;
      const isMoney = this.composeType === 'redpacket' || this.composeType === 'transfer';
      const isCall = this.composeType === 'call';
      const senderName = this.composeRole === 'user' ? chat.userName : (this.composeRole === 'char' ? chat.charName : chat.otherName);
      this.state = appendFoundMessages(this.state, chat.id, [{
        senderRole: this.composeRole,
        senderName,
        type: this.composeType,
        content: isMoney || isCall ? '' : val,
        amount: isMoney ? val : '',
        duration: isCall ? val : (this.composeType === 'voice' ? '5"' : ''),
        note: isCall ? '通话时长' : (isMoney ? '心意' : ''),
        time: formatTimeShort(Date.now()).slice(-5),
      }]).state;
      this.persistState();
      textIn.value = '';
      this.renderBody();
    };

    this.bodyEl.append(
      el('div', { className: 'ft-section-head' },
        el('button', { type: 'button', className: 'ft-chip-btn', textContent: '← 返回列表', onclick: () => { this.view = 'list'; this.editingMsgId = null; this.renderBody(); } }),
        el('div', { className: 'ft-section-title', textContent: chat.title }),
        el('button', {
          type: 'button',
          className: 'ft-chip-btn ft-danger',
          textContent: '删除',
          onclick: () => {
            this.state = deleteTheaterItem(this.state, 'foundPhone', chat.id);
            this.persistState();
            this.view = 'list';
            this.render();
          },
        }),
      ),
      el('div', { className: 'ft-tip', textContent: '💡 点击任意气泡即可编辑文字 / 金额 / 备注 / 语音时长或切换发言身份' }),
      stream,
      el('div', { className: 'ft-composer' },
        roleBar,
        el('div', { className: 'ft-continue-bar' },
          typeSel,
          textIn,
          el('button', { type: 'button', className: 'ft-chip-btn', textContent: '添加', onclick: addBubble }),
          el('button', {
            type: 'button',
            className: 'ft-primary-btn',
            textContent: 'AI 续聊',
            onclick: () => this.runWithBusy('正在续写聊天体…', async () => {
              const apiConfig = await resolveTheaterApiConfig({ account: this.account, scopeKey: this.scopeKey, storage: this.storage, preference: this.apiPreference });
              const raw = await generateFoundPhoneChat({
                apiConfig,
                title: chat.title,
                userName: chat.userName,
                charName: chat.charName,
                otherName: chat.otherName,
                charDesc: this.hostCtx?.charDesc || '',
                premise: chat.premise,
                style: chat.style,
                msgCount: 8,
                existingMessages: chat.messages || [],
                fetchImpl: this.fetchImpl,
              });
              this.state = appendFoundMessages(this.state, chat.id, raw.messages).state;
              this.persistState();
              this.notify(`已续写 ${raw.messages.length} 条气泡`, 'success');
            }),
          }),
        ),
      ),
    );
  }

  // ==================== BACKUP ====================

  exportBackup() {
    const json = exportTheaterBundle(this.state, this.presets, this.scopeKey);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: `csy-fanfic-theater-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    this.notify('已导出同人剧场备份 JSON', 'success');
  }

  triggerImport() {
    const input = el('input', { type: 'file', accept: 'application/json,.json' });
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const res = importTheaterBundle(text);
        this.state = {
          version: 1,
          forum: [...res.data.forum, ...(this.state.forum || [])],
          ao3: [...res.data.ao3, ...(this.state.ao3 || [])],
          foundPhone: [...res.data.foundPhone, ...(this.state.foundPhone || [])],
        };
        this.persistState();
        if (res.presets) {
          this.presets = {
            version: 1,
            setting: [...(res.presets.setting || []), ...(this.presets.setting || [])],
            style: [...(res.presets.style || []), ...(this.presets.style || [])],
          };
          this.persistPresets();
        }
        this.notify(`导入成功：论坛 ${res.counts.forum} / AO3 ${res.counts.ao3} / 捡手机 ${res.counts.foundPhone}`, 'success');
        this.render();
      } catch (err) {
        this.notify(err.message || '导入失败', 'error');
      }
    });
    input.click();
  }
}
