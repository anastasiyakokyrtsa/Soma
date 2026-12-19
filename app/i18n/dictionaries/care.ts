export const care = {
  ru: {
    headingLine1: 'Твое состояние',
    headingLine2: 'сегодня изменчиво',
    headingA11y: 'Твое состояние сегодня изменчиво',
    subtitle: 'Дай себе мягкое восстановление',
    lowEnergy: 'Низкий ресурс',
    mediumEnergy: 'Средний ресурс',
    highEnergy: 'Высокий ресурс',

    // specs/001 section 2.5 (её прямое решение, 2026-12-18) - название
    // индикатора, показывается отдельной строкой над кольцом в обоих
    // состояниях (есть сон/нет сна), не только когда он посчитан.
    indicatorTitle: 'Отражение сна',
    // Хард-гейт индикатора теперь - сон, не дата рождения (раздел 2.5):
    // без него кольцо остаётся призрачным (трек без цветной дуги), как и
    // раньше, просто по другой причине.
    sleepGhostCta: 'Указать сон',
    sleepGhostCaption: 'Появится, когда отметишь сон за эту ночь',
    // Строка-источник под кольцом - всегда "По сну" теперь (раздел 2.5:
    // индикатор больше не ветвится на "с циклом"/"без цикла"), не только
    // при частичных данных, как раньше.
    energySourcesPrefix: 'По',
    energySourceSleep: 'сну',

    // Раздел 2.5, "Вариант C" - фаза цикла больше не часть этого числа, но
    // показывается рядом отдельным, не считаемым контекстом, если цикл
    // отслеживается. Формулировка - её рабочий кандидат из спеки, ещё не
    // прошла финальную тоновую проверку (та же оговорка, что и у текста
    // самого индикатора).
    cyclePhaseMenstrual: 'Менструация',
    cyclePhaseFollicular: 'Фолликулярная фаза',
    cyclePhaseOvulation: 'Овуляция',
    cyclePhaseLuteal: 'Лютеиновая фаза',
    cyclePhaseContext:
      'Фаза цикла: {phase} — у части людей это фаза с типично более низким ресурсом, но это очень индивидуально.',

    whatHelpsTitle: 'Что поможет сейчас',
    tileBreathing: 'Дыхание',
    tileNature: 'Звуки\nприроды',
    tileMeditation: 'Медитация',
    timeMinutes: '{n} мин',

    chipBreathing: 'Дыхание',
    chipNature: 'Звуки природы',
    chipMeditations: 'Медитации',
    chipStories: 'Сказки',
    chipMusic: 'Успокаивающая музыка',

    teaSectionTitle: 'Чай как ритуал',
    teaCaptionLine1: 'Наполни тело теплом',
    teaCaptionLine2: 'через простой ритуал',
    teaButton: 'Начать чайную церемонию',

    articlesSectionTitle: 'О теле и ритмах',
    articlesSectionDesc: 'Небольшие статьи о том, что ежедневно влияет на наше состояние',
    article1Title: 'Вода как основа баланса',
    article1Subtitle: 'Коротко о том, как тело сигнализирует о жажде',
    article2Title: 'Свет и внутренние часы',
    article2Subtitle: 'Почему освещение влияет на энергию и сон',
    article3Title: 'Паузы и восстановление',
    article3Subtitle: 'Как короткий отдых помогает нервной системе',
    allArticles: 'Все статьи',
  },
  en: {
    headingLine1: 'Your energy',
    headingLine2: 'shifts today',
    headingA11y: 'Your energy shifts today.',
    subtitle: 'Give yourself space to recover.',
    lowEnergy: 'Low energy',
    mediumEnergy: 'Medium energy',
    highEnergy: 'High energy',

    indicatorTitle: 'Reflection of your sleep',
    sleepGhostCta: 'Add your sleep',
    sleepGhostCaption: "Shows up once you log tonight's sleep",
    energySourcesPrefix: 'Based on',
    energySourceSleep: 'sleep',

    cyclePhaseMenstrual: 'Period',
    cyclePhaseFollicular: 'Follicular phase',
    cyclePhaseOvulation: 'Ovulation',
    cyclePhaseLuteal: 'Luteal phase',
    cyclePhaseContext: 'Cycle phase: {phase} - for some people this phase tends to come with lower energy, but it varies a lot from person to person.',

    whatHelpsTitle: 'What might help right now',
    tileBreathing: 'Breathing',
    tileNature: 'Nature\nsounds',
    tileMeditation: 'Meditation',
    timeMinutes: '{n} min',

    chipBreathing: 'Breathing',
    chipNature: 'Nature sounds',
    chipMeditations: 'Meditations',
    chipStories: 'Sleep stories',
    chipMusic: 'Calming music',

    teaSectionTitle: 'Tea ritual',
    teaCaptionLine1: 'Warm your body',
    teaCaptionLine2: 'with a simple ritual',
    teaButton: 'Start the tea ceremony',

    articlesSectionTitle: 'Body & rhythms',
    articlesSectionDesc: 'Short articles on what shapes how you feel every day.',
    article1Title: 'Water and balance',
    article1Subtitle: "How your body signals when it's thirsty",
    article2Title: 'Light and your body clock',
    article2Subtitle: 'Why light affects your energy and sleep',
    article3Title: 'Rest and recovery',
    article3Subtitle: 'How a short break supports your nervous system',
    allArticles: 'See all articles',
  },
};
