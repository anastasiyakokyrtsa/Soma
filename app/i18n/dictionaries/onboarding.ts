export const onboarding = {
  ru: {
    aboutApp1Title: 'Твоё состояние — это система',
    aboutApp1Description: 'Энергия, настроение и внимание движутся по своим траекториям. И их можно научиться читать.',
    aboutApp1Button: 'Далее',
    aboutApp2Title: 'Замечай закономерности',
    aboutApp2Description: 'Soma отслеживает твои ритмы, реакции и привычки и показывает, что влияет на твоё состояние.',
    aboutApp2Button: 'Далее',
    aboutApp3Title: 'Живи в своём ритме',
    aboutApp3Description: 'Наблюдай фазы напряжения и восстановления, настраивай нагрузку под свой ритм.',
    aboutApp3Button: 'Начать исследование',

    nameTitle: 'Как тебя зовут?',
    nameFieldLabel: 'Твоё имя',

    emailTitle: 'Твоя электронная почта',
    emailDescription: 'Мы используем её только для важных уведомлений и сохранения прогресса',
    emailFieldLabel: 'Твоя почта',

    genderTitle: 'Укажи свой пол',
    genderDescription: 'Это необходимо, чтобы учитывать гормональные циклы, которые напрямую влияют на физическое состояние, сон и активность',
    genderFemale: 'Женщина',
    genderMale: 'Мужчина',

    supportTitle: 'В чем тебе больше всего нужна поддержка?',
    supportDescription: 'Можно выбрать несколько вариантов. Советуем начать с 2-3 самых актуальных пунктов',

    chooseApproachTitle: 'Выбери подход',
    chooseApproachDescription: 'Это поможет точнее подобрать рекомендации. Подход всегда можно изменить в настройках',

    visualStyleTitle: 'Выбери свой стиль',
    visualStyleDescription: 'Выбери оформление, которое вдохновляет тебя. Позже его можно будет изменить в настройках',
    applyStyle: 'Применить стиль',

    personalizationTitleStep1: 'Настраиваем пространство',
    personalizationTitleStep2: 'Анализируем первые данные',
    personalizationTitleDone: 'Пространство готово!',
    personalizationStep1Title: 'Настраиваем пространство',
    personalizationStep1Subtitle: 'Подбираем визуальный ритм',
    personalizationStep2Title: 'Анализируем данные',
    personalizationStep2Subtitle: 'Обрабатываем первые данные',
    personalizationCaption: 'Это займет не более 10 секунд',

    profileStartTitle: 'Еще немного твоих данных',
    profileStartDescription:
      'Пара ответов и ты уже увидишь первую аналитику. Ты можешь продолжить сейчас или вернуться к заполнению профиля позже',
    profileStartButton: 'Поехали',
    fillInLater: 'Заполнить позже',

    stepCounter: 'Шаг {step}/{total}',

    dateOfBirthTitle: 'Когда ты родился?',
    dateOfBirthDescription: 'Дата рождения нужна, чтобы рассчитать индивидуальные биоритмы и ритмы восстановления',

    cycleTitle: 'Укажи даты последнего менструального цикла',
    cycleDescription: 'Так мы сможем примерно\nпонять, на каком ты этапе\nцикла, и лучше отслеживать,\nкак меняются настроение и энергия',
    // Brief 001 / decisions.md 2026-11-21/22 #3 - равнозначный календарю
    // вариант ответа для беременности, менопаузы, гормональных препаратов,
    // нерегулярного цикла - без списка причин, одна нейтральная формулировка.
    noCycleOption: 'У меня сейчас нет регулярного цикла',

    moodTitle: 'Как ты чувствуешь себя сегодня?',

    sleepScheduleTitle: 'Какой у тебя обычно график сна?',
    sleepScheduleDescription: 'Отметь, во сколько ты уснул и проснулся. Это поможет нам точнее понять твой текущий ритм и состояние',
  },
  en: {
    aboutApp1Title: 'Your state is a system',
    aboutApp1Description: 'Energy, mood, and focus move along their own patterns. You can learn to read them.',
    aboutApp1Button: 'Next',
    aboutApp2Title: 'Notice the patterns',
    aboutApp2Description: "Soma tracks your rhythms, reactions, and habits, and shows you what's shaping your state.",
    aboutApp2Button: 'Next',
    aboutApp3Title: 'Live in your own rhythm',
    aboutApp3Description: 'Watch your phases of tension and recovery, and pace yourself to match your own rhythm.',
    aboutApp3Button: 'Start exploring',

    nameTitle: "What's your name?",
    nameFieldLabel: 'Your name',

    emailTitle: 'Your email address',
    emailDescription: 'We only use it for important notifications and to save your progress',
    emailFieldLabel: 'Your email',

    genderTitle: "What's your sex?",
    genderDescription: 'This helps us account for hormonal cycles that directly affect your physical state, sleep, and activity',
    genderFemale: 'Female',
    genderMale: 'Male',

    supportTitle: 'Where do you need the most support?',
    // nbsp between the last two words (2026-12-21, her catch: "relevant" was
    // left stranded alone on the last line) - same widow-prevention
    // convention this app already uses for prepositions, extended here to
    // keep the final two words glued onto one line together.
    supportDescription: 'You can choose several. We recommend starting with the 2–3 that feel most\u00A0relevant',

    chooseApproachTitle: 'Choose your approach',
    chooseApproachDescription: 'This helps us tailor recommendations more precisely. You can always change your approach later in settings',

    visualStyleTitle: 'Choose your style',
    visualStyleDescription: 'Pick the look that inspires you. You can change it later in settings',
    applyStyle: 'Apply style',

    personalizationTitleStep1: 'Setting up your space',
    personalizationTitleStep2: 'Analyzing your first data',
    personalizationTitleDone: 'Your space is ready!',
    personalizationStep1Title: 'Setting up the space',
    personalizationStep1Subtitle: 'Picking a visual rhythm',
    personalizationStep2Title: 'Analyzing data',
    personalizationStep2Subtitle: 'Processing your first data',
    personalizationCaption: 'This will take no more than 10 seconds',

    profileStartTitle: 'A bit more about you',
    profileStartDescription:
      "A couple of answers and you'll already see your first analytics. You can continue now or come back to finish your profile later",
    profileStartButton: "Let's go",
    fillInLater: 'Fill in later',

    stepCounter: 'Step {step}/{total}',

    dateOfBirthTitle: 'When were you born?',
    dateOfBirthDescription: 'Your date of birth is used to calculate your individual biorhythms and recovery cycles',

    cycleTitle: 'Enter the dates of your last menstrual cycle',
    cycleDescription: "This helps us roughly understand\nwhat stage of your cycle\nyou're on, and better track\nhow your mood and energy change",
    noCycleOption: "I don't have a regular cycle right now",

    moodTitle: 'How are you feeling today?',

    sleepScheduleTitle: "What's your usual sleep schedule?",
    sleepScheduleDescription: "Mark when you fell asleep and woke up. This helps us better understand your current rhythm and state",
  },
};

// Stable ids, same order as the two label arrays below - what actually gets
// stored (onboardingProfile.ts's `setOnboardingSupportAreas`) instead of the
// displayed string, so a saved selection doesn't depend on which language
// was active when it was made, and so later work (matching a selection to a
// recommendation) has a real key to match on rather than localized text.
export const supportOptionIds = [
  'physicalTension',
  'sleepQuality',
  'anxiety',
  'moodSwings',
  'stressLevels',
  'wellBeing',
  'emotionalBalance',
  'fatigue',
  'difficultyFocusing',
  'lackOfMotivation',
  'irritability',
  'procrastination',
] as const;
export type SupportOptionId = (typeof supportOptionIds)[number];

export const supportOptions: Record<'ru' | 'en', string[]> = {
  ru: [
    'Телесное напряжение',
    'Качество сна',
    'Тревога',
    'Перепады настроения',
    'Уровень стресса',
    'Общее самочувствие',
    'Эмоциональный баланс',
    'Усталость',
    'Рассеянность',
    'Отсутствие мотивации',
    'Раздражительность',
    'Прокрастинация',
  ],
  en: [
    'Physical tension',
    'Sleep quality',
    'Anxiety',
    'Mood swings',
    'Stress levels',
    'Overall well-being',
    'Emotional balance',
    'Fatigue',
    'Difficulty focusing',
    'Lack of motivation',
    'Irritability',
    'Procrastination',
  ],
};

export const approaches: Record<'ru' | 'en', { title: string; description: string }[]> = {
  ru: [
    { title: 'Научно-практический', description: 'Факторы тела, сна\nи окружающей среды' },
    { title: 'Астрологический', description: 'Циклы, символы и астрологические интерпретации' },
    { title: 'Синтез двух систем', description: 'Объединяет оба подхода' },
  ],
  en: [
    { title: 'Science-based', description: 'Body, sleep,\nand environment factors' },
    { title: 'Astrological', description: 'Cycles, symbols, and astrological interpretations' },
    { title: 'A blend of both', description: 'Combines both approaches' },
  ],
};
