'use strict';

const messages = {
  en: {
    name: 'English (US)',
    title: 'DIM Weight Checker',
    pastTitle: 'Version history',
    pastCurrent: 'Current version',
    pastHint: 'Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.',
    openPast: 'Open',
    savePast: 'Download',
    pastAll: 'Show all versions',
    pastLoading: 'Loading…',
    pastEmpty: 'No earlier versions available.',
    pastUnavailable: 'Connect to the internet and reopen version history to retry.',
    language: 'Language',
    auto: 'Automatic',
    help: 'Help & Sources',
    close: 'Close',
    installApple: 'In Safari, tap Share → Add to Home Screen → Add.',
    installAndroid: 'In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.',
    download: 'Download offline HTML',
    browserUpdates: 'Your browser checks for updates when you open this page.',
    updates: 'To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.',
    downloadHelp: 'Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.',
    fixedVersion: 'The HTML file never updates itself, even online. Download it again for a newer version.',
    author: 'TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.',
    feedback: 'Report issue / suggestion / wish',
    clear: 'Clear',
    checkUpdate: 'Check for updates and install',
    checking: 'Checking…',
    latest: 'Already up to date.',
    updated: 'Update saved. It will apply next time you open the app.',
    updateFailed: 'Update failed. Try again when online.',
    share: 'Share Summary',
    copied: 'Summary copied to clipboard.',
    cleared: 'Inputs cleared.',
    undo: 'Undo',
    presetDimTrap: '14×10×8 · 3 lb',
    presetMedium: '10×8×4 · 5 lb',
    shareApp: "Share this app"
  }
};

function matchLanguage(code) {
  if (!code) return null;
  return String(code).trim().toLowerCase().startsWith('en') ? 'en' : null;
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { messages, matchLanguage, detectLanguage };
}
