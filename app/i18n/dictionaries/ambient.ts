// Chrome strings for Care's 2 newly-built loop-player flows (nature
// sounds / calming music) - see content/ambientSounds.ts and
// AmbientListScreen.tsx/AmbientPlayerScreen.tsx. Its own file, not folded
// into care.ts/practices.ts, so this work doesn't collide with the parallel
// Care-content and breathing-practice edits happening this same cycle.
export const ambient = {
  ru: {
    natureListTitle: 'Звуки природы',
    natureListSubtitle: 'Включи и оставь звучать столько, сколько нужно',
    musicListTitle: 'Успокаивающая музыка',
    musicListSubtitle: 'Спокойный фон для отдыха или сна',
    // Shown on each track card instead of a fixed session length - there
    // is none, this is a loop, not a timed practice.
    loopLabel: 'Без ограничения по времени',
    // Shorter variant of the above, for MiniRitualTile's own narrow
    // `time` slot on CareScreen (no `numberOfLines` cap there - the full
    // sentence would wrap and throw off the tile row's shared fixed
    // height).
    tileLoopLabel: 'Без лимита',
    sleepTimerLabel: 'Таймер сна',
    sleepTimerOff: 'Выкл',
    sleepTimerMinutes: '{n} мин',
    sleepTimerActiveCaption: 'Звук выключится через {n} мин',
    sleepTimerFiredCaption: 'Таймер сна выключил звук',
  },
  en: {
    natureListTitle: 'Nature sounds',
    natureListSubtitle: 'Start it and let it play for as long as you need',
    musicListTitle: 'Calming music',
    musicListSubtitle: 'A quiet background for rest or sleep',
    loopLabel: 'No set length',
    tileLoopLabel: 'No limit',
    sleepTimerLabel: 'Sleep timer',
    sleepTimerOff: 'Off',
    sleepTimerMinutes: '{n} min',
    sleepTimerActiveCaption: 'Sound stops in {n} min',
    sleepTimerFiredCaption: 'The sleep timer turned the sound off',
  },
};
