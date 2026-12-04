// "dark" or "light" once someone has chosen. Missing means follow the system.
const THEME_KEY = "theme"

// Runs in <head>, before the first paint, so the page never flashes the wrong
// theme. Follows the system until a choice is stored, and keeps following it
// live while none is.
const THEME_SCRIPT = `(function(){var k=${JSON.stringify(THEME_KEY)},q=matchMedia("(prefers-color-scheme: dark)"),r=document.documentElement;function s(){try{return localStorage.getItem(k)}catch(e){return null}}function a(){var v=s();r.classList.toggle("dark",v?v==="dark":q.matches)}a();q.addEventListener("change",function(){if(!s())a()})})()`

export { THEME_KEY, THEME_SCRIPT }
