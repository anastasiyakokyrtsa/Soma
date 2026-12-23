import type { Language } from '../LanguageContext';

export const home = {
  ru: {
    // 2026-12-21, her catch: this was always "Доброе утро" regardless of
    // real time of day. Split into 4 bands (lib/greeting.ts picks one from
    // the device clock) rather than keeping one key - `greeting` itself no
    // longer used directly, kept only as the dictionary's own fallback if
    // a lookup ever somehow misses.
    greeting: 'Доброе утро, {name}',
    greetingMorning: 'Доброе утро, {name}',
    greetingAfternoon: 'Добрый день, {name}',
    greetingEvening: 'Добрый вечер, {name}',
    greetingNight: 'Доброй ночи, {name}',
    // Fallback only — persistence brief, 2026-12-18: name is a mandatory
    // onboarding step (NameScreen), so an empty stored name is an edge case
    // (skipped onboarding, or a cleared/corrupt profile blob), not the
    // normal path. Generic, not a placeholder that reads like a real name.
    defaultGreetingName: 'путник',
    biorhythmsTitle: 'Биоритмы',
    biorhythmsDetails: 'Подробнее',
    biorhythmsA11y: 'Что означают биоритмы',

    // Brief 001 / decisions.md 2026-11-21/22 #2 - без даты рождения график
    // рисуется приглушённым контуром, а не демо-кривыми; эта строка и ссылка
    // заменяют обычный текст-инсайт под графиком.
    noBirthDateText: 'Чтобы увидеть свой биоритм, укажи дату рождения',
    noBirthDateLink: 'Указать дату рождения',

    demoDate: '14 марта, 18:07',
    moonCardTitle: 'Лунная активность',
    moonPhase: 'Убывающая луна',
    moonIllumination: 'Освещенность',
    moonIlluminationValue: '24%',
    moonrise: 'Восход',
    moonriseValue: '4:32 утра',
    moonset: 'Закат',
    moonsetValue: '12:15 дня',
    untilNewMoon: 'До новолуния',
    untilNewMoonValue: '6 дней',
    moonNote: 'Конец лунного цикла. В ближайшие дни рекомендуется снизить нагрузку и сфокусироваться на отдыхе и восстановлении ресурса.',

    sunCardTitle: 'Солнечная активность',
    sunPhase: 'Умеренная солнечная активность',
    sunIndex: 'Индекс',
    sunIndexValue: 'Кп 3/9',
    sunrise: 'Восход',
    sunriseValue: '7:12 утра',
    sunset: 'Закат',
    sunsetValue: '18:41 дня',
    daylight: 'Световой день',
    daylightValue: '11 ч 26 мин',
    sunNote: 'Солнечная активность умеренная, день подойдёт для спокойной и сосредоточенной работы.',

    // specs/001 section 2.6 (решение 2026-12-15/2026-12-18) - заменяет обе
    // карточки MoonSunCard на Научной ветке Home (CircadianCard.tsx). Текст
    // ещё не прошёл финальную тоновую проверку (та же оговорка, что и у
    // индикатора, раздел 2.5) - рабочие формулировки, не финальные.
    circadianTitle: 'Циркадный ритм',
    circadianApproxNote: 'Примерная оценка по твоему обычному режиму сна — не точный личный замер',
    circadianDipLabel: 'Спад внимания ~{time}',
    // a11y only (ui-designer consult 2026-12-21's peak marker) - no visible
    // on-screen label, same pattern as the dip's own SvgText caption but
    // for the sun glyph, which has no text of its own to read.
    circadianPeakA11y: 'Пик внимания ~{time}',
    circadianGhostText: 'Появится, когда отметишь сон за эту ночь',
    circadianGhostCta: 'Указать сон',

    focusTitle: 'Фокус дня',
    focus1Title: 'Мягкий старт',
    focus1Text: 'Не время для рекордов, но отличный момент, чтобы мягко войти в ритм. Подойдут пилатес, растяжка или неспешная прогулка на свежем воздухе. Это поднимет настроение, вернёт лёгкость и немного сил.',
    focus2Title: 'Планирование',
    focus2Text: 'Хороший момент для спокойной аналитической работы в одиночестве — пишите стратегии, учите языки, разбирайте почту. Избегайте брейнштормов и публичных выступлений сегодня.',
    focus3Title: 'Пространство',
    focus3Text: 'Выбросьте лишнее из дома и цифрового пространства: старые вещи, ненужные файлы, лишние подписки. Избавление от старого возвращает контроль, добавляет лёгкости и ясность.',

    // 7 state-linked quotes (lib/dailyQuote.ts, one per focusRecommendations
    // P1-P7 signal, see that file for the exact condition each maps to),
    // replacing the old single static quote - which turned out to be a
    // well-known modern misattribution (no real Confucius source). RU
    // wording below is this session's own translation/rendering of each
    // real source, not a quote of an existing published Russian edition -
    // see dailyQuote.ts for exactly what was/wasn't verifiable.
    quoteMoodText1: 'Забота о себе — это не потворство себе,\nа\u00A0самосохранение',
    quoteMoodAuthor1: 'Одри Лорд',
    quoteCycleText1: 'Дай отдых — отдохнувшее поле\nвсегда даёт богатый\u00A0урожай',
    quoteCycleAuthor1: 'Овидий',
    quotePhysicalText1: 'Дай отдых — отдохнувшее поле\nвсегда даёт богатый\u00A0урожай',
    quotePhysicalAuthor1: 'Овидий',
    quoteSleepText1: 'Спокойствие духа — это просто порядок,\nкоторый в нём\u00A0наведён',
    quoteSleepAuthor1: 'Марк Аврелий',
    quoteSleepText2: 'Утром, если не хочется вставать, пусть в мыслях\nбудет: я встаю, чтобы делать дело\u00A0человека',
    quoteSleepAuthor2: 'Марк Аврелий',
    quoteIntellectText1: 'Знать других — мудрость.\nЗнать себя —\u00A0просветление',
    quoteIntellectAuthor1: 'Лао-цзы, «Дао дэ\u00A0цзин»',
    quoteIntellectText2: 'Неисследованная жизнь не стоит того,\nчтобы её\u00A0прожить',
    quoteIntellectAuthor2: 'Сократ (Платон, «Апология Сократа»)',
    quoteCompositeText1: 'Мы чаще страдаем в воображении,\nчем в\u00A0реальности',
    quoteCompositeAuthor1: 'Сенека',
    quoteDefaultText1: 'Хватит спорить о том, каким должен быть\nхороший человек. Будь\u00A0им',
    quoteDefaultAuthor1: 'Марк Аврелий',
    quoteDefaultText2: 'Я понял одно: если уверенно двигаться в сторону\nсвоей мечты и стараться жить так, как её себе\nпредставлял, — придёт успех, какого не ждёшь\nв обычные\u00A0часы',
    quoteDefaultAuthor2: 'Генри Дэвид Торо, «Уолден»',
    quoteLabel: 'Мысль дня',
    quoteRespondCta: 'Откликается?',
  },
  en: {
    greeting: 'Good morning, {name}',
    greetingMorning: 'Good morning, {name}',
    greetingAfternoon: 'Good afternoon, {name}',
    greetingEvening: 'Good evening, {name}',
    greetingNight: 'Good night, {name}',
    defaultGreetingName: 'traveler',
    biorhythmsTitle: 'Biorhythms',
    biorhythmsDetails: 'Details',
    biorhythmsA11y: 'What biorhythms mean',

    noBirthDateText: 'Add your date of birth to see your biorhythm',
    noBirthDateLink: 'Add date of birth',

    demoDate: 'March 14, 6:07 PM',
    moonCardTitle: 'Lunar activity',
    moonPhase: 'Waning moon',
    moonIllumination: 'Illumination',
    moonIlluminationValue: '24%',
    moonrise: 'Moonrise',
    moonriseValue: '4:32 AM',
    moonset: 'Moonset',
    moonsetValue: '12:15 PM',
    untilNewMoon: 'Until new moon',
    untilNewMoonValue: '6 days',
    moonNote: "End of the lunar cycle. Over the next few days, it's a good time to ease off and focus on rest and recovery.",

    sunCardTitle: 'Solar activity',
    sunPhase: 'Moderate solar activity',
    sunIndex: 'Index',
    sunIndexValue: 'Kp 3/9',
    sunrise: 'Sunrise',
    sunriseValue: '7:12 AM',
    sunset: 'Sunset',
    sunsetValue: '6:41 PM',
    daylight: 'Daylight',
    daylightValue: '11h 26m',
    sunNote: 'Solar activity is moderate today, a good day for calm, focused work.',

    circadianTitle: 'Circadian rhythm',
    circadianApproxNote: "An approximate estimate based on your usual sleep schedule - not a precise personal measurement",
    circadianDipLabel: 'Afternoon dip ~{time}',
    circadianPeakA11y: 'Peak alertness ~{time}',
    circadianGhostText: "Shows up once you log tonight's sleep",
    circadianGhostCta: 'Add your sleep',

    focusTitle: "Today's focus",
    focus1Title: 'Gentle start',
    focus1Text: 'Not a day for personal records, but a good one for easing into a rhythm. Pilates, stretching, or a slow walk outside would all work well. It can lift your mood and bring back some lightness and energy.',
    focus2Title: 'Planning',
    focus2Text: 'Good time for quiet, focused work on your own: strategy docs, language practice, clearing out your inbox. Steer clear of brainstorms and public speaking today.',
    focus3Title: 'Space',
    focus3Text: "Clear out what you don't need, at home and online: old stuff, files you don't use, subscriptions you forgot about. Letting go of clutter brings back a sense of control, along with more lightness and clarity.",

    quoteMoodText1: 'Caring for myself is not self-indulgence,\nit is\u00A0self-preservation',
    quoteMoodAuthor1: 'Audre Lorde',
    quoteCycleText1: 'Take rest; a field that has rested\ngives a bountiful\u00A0crop',
    quoteCycleAuthor1: 'Ovid',
    quotePhysicalText1: 'Take rest; a field that has rested\ngives a bountiful\u00A0crop',
    quotePhysicalAuthor1: 'Ovid',
    quoteSleepText1: 'Tranquility is nothing else than\nthe good ordering of the\u00A0mind',
    quoteSleepAuthor1: 'Marcus Aurelius',
    quoteSleepText2: 'In the morning when thou risest unwillingly,\nlet this thought be present: I am rising to\nthe work of a human\u00A0being',
    quoteSleepAuthor2: 'Marcus Aurelius',
    quoteIntellectText1: 'Knowing others is wisdom.\nKnowing yourself is\u00A0enlightenment',
    quoteIntellectAuthor1: 'Lao Tzu, "Tao Te\u00A0Ching"',
    quoteIntellectText2: 'The unexamined life is\nnot worth\u00A0living',
    quoteIntellectAuthor2: 'Socrates (Plato, "Apology")',
    quoteCompositeText1: 'We suffer more often in imagination\nthan in\u00A0reality',
    quoteCompositeAuthor1: 'Seneca',
    quoteDefaultText1: 'Waste no more time arguing what a good\nperson should be. Be\u00A0one',
    quoteDefaultAuthor1: 'Marcus Aurelius',
    quoteDefaultText2: 'I learned this, at least, by my experiment: that if\none advances confidently in the direction of his\ndreams, and endeavors to live the life which he has\nimagined, he will meet with a success unexpected\nin common\u00A0hours',
    quoteDefaultAuthor2: 'Henry David Thoreau, "Walden"',
    quoteLabel: 'Thought of the day',
    quoteRespondCta: 'Does this resonate?',
  },
};

// Hedged per the app's own wellbeing-safety/claims-reviewer rule: every line
// attributes the read to the graph/chart itself ("the curve suggests...")
// rather than asserting the person's real state, confirmed with the
// english-editor agent (2026-11-21) when translating this batch.
export const dayParagraphs: Record<Language, Record<number, string>> = {
  ru: {
    10: 'Эмоциональный биоритм сегодня заметно выше обычного, и возможно, поэтому настроение с утра кажется легче, чем в последние дни. Телу и голове по графику сейчас скорее нужна пауза, так что если не тянет на сложные задачи, это в порядке вещей.',
    11: 'Судя по кривой, сегодня труднее всего именно с концентрацией. Если мысли разбегаются и трудно удержать фокус, дело может быть не в тебе, а в этом конкретном дне. Тело и настроение держатся ровно, так что для простых дел время неплохое, а важные решения лучше отложить.',
    12: 'Интеллектуальный биоритм сегодня почти на нуле, а физический на подъёме. Собраться с мыслями сегодня может быть особенно тяжело, зато тянет двигаться. Хороший день для движения и не самый удачный для серьёзных решений.',
    13: 'Тело сегодня по графику на пике, а голове и настроению, похоже, нужнее отдых. Не обязательно успевать всё и сразу. Если день располагает больше к физическому, чем к умственному, можно ему довериться.',
    14: 'Сразу два биоритма, эмоциональный и интеллектуальный, сегодня внизу, а физический на максимуме. Это не значит, что день обязательно тяжёлый, но если сложные разговоры и решения даются труднее обычного, причина может быть здесь. Есть смысл направить силы туда, где их сегодня больше всего, в тело.',
    15: 'Эмоциональная кривая на этой неделе ещё нигде не опускалась так низко, как сегодня, хотя тело держится хорошо. Если сегодня реагируешь острее обычного, это вполне может быть просто фаза, а не что-то, что нужно исправлять. Стоит быть мягче к себе в разговорах и оставить важное на потом.',
    16: 'Эмоциональный биоритм пока не спешит выходить из низкой точки, хотя физический всё ещё держится хорошо. Движение часто помогает легче пережить такие дни, можно попробовать, если откликается.',
    17: 'Настроение по графику потихоньку разворачивается вверх, а разум и тело идут ровно. Неплохой день для привычных дел без лишнего напряжения.',
    18: 'Сегодня заметнее всего работает голова, интеллектуальная кривая выше остальных. Тело и настроение спокойны, без резких перепадов. Удачный момент для аналитической работы и планов.',
  },
  en: {
    10: "Your emotional biorhythm is noticeably higher than usual today, which might be why mornings have felt lighter than they have the past few days. The chart suggests your body and mind could use a pause right now, so if you're not up for anything demanding, that's completely fine.",
    11: "According to the curve, focus is what's hardest today. If your thoughts keep scattering and it's hard to concentrate, it might not be you, it could just be the day. Body and mood are holding steady, so it's a decent time for simple tasks, but it's worth holding off on anything important.",
    12: 'Your intellectual biorhythm is close to zero today, while the physical one is climbing. Pulling your thoughts together might be especially hard right now, but your body may want to move. Good day for getting moving, not the best one for big decisions.',
    13: "Your body is at its peak today, according to the chart, while your mind and mood seem to need rest more. You don't have to get everything done at once. If today feels more suited to the physical than the mental, it's fine to go with that.",
    14: 'Two biorhythms, emotional and intellectual, are both low today, while the physical one is at its max. That doesn\'t mean today has to be hard, but if tough conversations or decisions feel harder than usual, this could be why. It might make sense to put your energy where you have the most of it today, in your body.',
    15: "Your emotional curve hasn't dipped this low all week, even though your body is holding up well. If you're reacting more sharply than usual today, it could just be a phase, not something to fix. It's worth going easier on yourself in conversations and leaving anything important for later.",
    16: "Your emotional biorhythm isn't in a hurry to climb out of its low point, though the physical one is still holding up well. Moving your body often makes days like this easier to get through, worth trying if it sounds right to you.",
    17: 'According to the chart, your mood is slowly turning upward, while mind and body stay steady. A decent day for familiar routines, nothing that needs extra effort.',
    18: 'Today your mind is the most active of the three, the intellectual curve is running higher than the rest. Body and mood are calm, no sharp swings. A good moment for analytical work and planning.',
  },
};
