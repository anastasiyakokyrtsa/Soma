export const biorhythms = {
  ru: {
    backLink: '← Вернуться в галерею данных',
    title: 'Биоритмы',
    a11y: 'Что означают биоритмы',
    tabDay: 'День',
    tabWeek: 'Неделя',
    tabMonth: 'Месяц',

    // 'Физика', not 'Физиология' - matches BiorhythmChart's own RING_LABELS
    // (Home/Care use that component's label; this full-screen view used to
    // say something different for the identical ring).
    ringPhysical: 'Физика',
    ringEmotional: 'Эмоции',
    ringIntellect: 'Интеллект',

    // plan-full-completion-2026-12-18 section I - same copy as Home's own
    // "noBirthDateText"/"noBirthDateLink" (home.ts), same situation, not a
    // new wording invented for this screen.
    noBirthDateText: 'Чтобы увидеть свой биоритм, укажи дату рождения',
    noBirthDateLink: 'Указать дату рождения',

    summary:
      'Сегодня твоё состояние неравномерно: ум работает ясно и стабильно, физический ресурс — на среднем уровне, а эмоциональный фон находится в чувствительной фазе. Это день, когда важно не требовать от себя слишком многого и опираться на сильные стороны.',

    physicalTitle: 'Физический уровень',
    physicalText:
      'Твой физический биоритм находится сейчас в средней фазе: организм функционирует стабильно, но не в режиме максимального запаса энергии. В такие дни тело хорошо справляется с привычными задачами, однако ты можешь заметно быстро уставать и чувствительнее переносить недостаток сна, стресс или чрезмерную активность. В этот период необходимо внимательно относиться к своему ритму.',
    physicalDo1: 'Прогулки',
    physicalDo2: 'Растяжка',
    physicalDo3: 'Спокойный ритм',
    physicalDont1: 'Интенсивные тренировки',
    physicalDont2: 'Недосып',
    physicalDont3: 'Перегрузки',

    emotionalTitle: 'Эмоциональный уровень',
    emotionalText:
      'Сейчас твои эмоции в фазе повышенной чувствительности: эмоциональный отклик может ощущаться сильнее, а внутренний запас устойчивости — ниже обычного. В такие периоды реакции чаще рождаются из чувств, а не из рациональных оценок: слова и ситуации могут затрагивать глубже, а собственные мысли — звучать громче. Важно не забывать, что это естественный этап эмоционального ритма.',
    emotionalDo1: 'Дневник',
    emotionalDo2: 'Рефлексия',
    emotionalDo3: 'Личные границы',
    emotionalDont1: 'Важные решения',
    emotionalDont2: 'Конфликты',
    emotionalDont3: 'Самокритика',

    intellectTitle: 'Интеллектуальный уровень',
    intellectText:
      'Интеллектуальный биоритм сейчас находится в восходящей фазе, что может ощущаться как ясность мышления и более лёгкое понимание сложных тем. Этот период подходит для планирования, анализа и задач, требующих внимательности и умственной вовлечённости. При этом стоит помнить, что высокая интеллектуальная активность не всегда нивелирует эмоциональное или физическое утомление.',
    intellectDo1: 'Планирование',
    intellectDo2: 'Учёба',
    intellectDo3: 'Чтение',
    intellectDo4: 'Структура',
    intellectDont1: 'Многозадачность',
    intellectDont2: 'Эмоциональные разговоры',
    intellectDont3: 'Работа на износ',

    birthDateNote: 'Расчёт использует дату рождения, которую ты указала при регистрации: {date}.',
  },
  en: {
    backLink: '← Back to Analytics',
    title: 'Biorhythms',
    a11y: 'What do biorhythms mean?',
    tabDay: 'Day',
    tabWeek: 'Week',
    tabMonth: 'Month',

    ringPhysical: 'Physical',
    ringEmotional: 'Emotional',
    ringIntellect: 'Intellectual',

    noBirthDateText: 'Add your date of birth to see your biorhythm',
    noBirthDateLink: 'Add date of birth',

    summary:
      "Today your rhythms aren't aligned. Your mind is clear and steady, your physical energy sits at a medium level, and your emotional state is in a more sensitive phase. On days like this, it's worth asking less of yourself and leaning on your strengths instead.",

    physicalTitle: 'Physical level',
    physicalText:
      "Your physical biorhythm is in a middle phase right now. Your body is running steadily, just not at its highest energy reserve. On days like this it handles familiar tasks well, but you may tire faster than usual and feel more sensitive to lack of sleep, stress, or pushing yourself too hard. It's worth paying closer attention to your rhythm during this stretch.",
    physicalDo1: 'Walks',
    physicalDo2: 'Stretching',
    physicalDo3: 'An easy pace',
    physicalDont1: 'Intense workouts',
    physicalDont2: 'Not enough sleep',
    physicalDont3: 'Overexertion',

    emotionalTitle: 'Emotional level',
    emotionalText:
      'Right now your emotions are in a more sensitive phase. Reactions can feel stronger, and your usual resilience is lower than normal. In this phase, responses tend to come from feeling rather than reasoning, so words and situations can land harder, and your own thoughts can feel louder. It helps to remember this is a normal stage in your emotional rhythm.',
    emotionalDo1: 'Journaling',
    emotionalDo2: 'Reflection',
    emotionalDo3: 'Personal boundaries',
    emotionalDont1: 'Important decisions',
    emotionalDont2: 'Conflict',
    emotionalDont3: 'Self-criticism',

    intellectTitle: 'Intellectual level',
    intellectText:
      "Your intellectual biorhythm is on the rise right now, which can feel like clearer thinking and an easier grasp of complex topics. This is a good stretch for planning, analysis, and tasks that need focus and mental engagement. That said, sharp thinking doesn't always cancel out emotional or physical fatigue.",
    intellectDo1: 'Planning',
    intellectDo2: 'Studying',
    intellectDo3: 'Reading',
    intellectDo4: 'Structure',
    intellectDont1: 'Multitasking',
    intellectDont2: 'Emotional conversations',
    intellectDont3: 'Overworking',

    birthDateNote: 'This is based on the birth date you entered when you signed up: {date}.',
  },
};
