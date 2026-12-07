// Original study-guide articles shown at /guides and /guides/:slug.
// Each section: { heading, paragraphs: string[], list?: string[] }
// Keep content accurate and practical — this is the site's main public, crawlable content.

export const guides = [
  {
    slug: 'how-to-make-a-study-timetable',
    title: 'How to Make a Study Timetable You Will Actually Follow',
    description: 'A step-by-step method to build a realistic weekly timetable for board and competitive exams — and stick to it.',
    category: 'Planning',
    readMinutes: 7,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'Why most timetables fail',
        paragraphs: [
          'Almost every student has made a timetable at least once. Most of them are abandoned within a week. The problem is rarely discipline — it is that the timetable was designed for an imaginary student who never gets tired, never has tuition running late, and never needs a break.',
          'A timetable that works is built around your real day, not your ideal day. It is also flexible enough to absorb a bad afternoon without collapsing completely. The steps below help you build exactly that.',
        ],
      },
      {
        heading: 'Step 1: Measure the time you really have',
        paragraphs: [
          'Before planning what to study, write down what your day already looks like for one normal week: school or college hours, coaching, travel, meals, chores and sleep. Whatever is left is your actual study window.',
          'Be honest. If you usually feel sleepy after lunch, do not schedule your hardest subject at 2 PM. If you reach home at 6 PM, your evening study window probably starts at 7 PM, not 6 PM.',
        ],
      },
      {
        heading: 'Step 2: Rank your subjects by priority',
        paragraphs: [
          'Not every subject needs equal time. Sort your subjects into three groups:',
        ],
        list: [
          'High priority — subjects with heavy syllabus weight or where your marks are weakest.',
          'Medium priority — subjects you are reasonably comfortable with but still need regular practice.',
          'Low priority — subjects you are already strong in, or that carry fewer marks.',
        ],
      },
      {
        heading: 'Step 3: Split time by priority, not equally',
        paragraphs: [
          'A simple and effective rule is to give High-priority subjects about three parts of your time, Medium two parts, and Low one part. For example, with 6 hours a day and one subject in each group, that works out to roughly 3 hours, 2 hours and 1 hour.',
          'Every subject should still appear every day, even if only briefly. Daily contact keeps concepts fresh and prevents the "I have not touched Chemistry in two weeks" problem.',
        ],
      },
      {
        heading: 'Step 4: Work in focused blocks with breaks',
        paragraphs: [
          'Long, unbroken sessions look impressive on paper but rarely produce good work. Study in blocks of around 45–50 minutes followed by a 10-minute break. This rhythm keeps your attention sharp and makes a 6-hour day feel manageable.',
          'Put your hardest subject in the time of day when you are most alert. For many students that is early morning; for others it is late evening. Use your own energy pattern, not someone else\'s.',
        ],
      },
      {
        heading: 'Step 5: Plan the week, review on Sunday',
        paragraphs: [
          'Plan a full week at a time rather than day by day. On Sunday, spend fifteen minutes looking back: which sessions did you complete, which did you miss, and why? Adjust next week\'s plan based on what actually happened.',
          'If you keep missing the same slot, the slot is wrong — move it. A timetable is a tool that should change as you learn about yourself.',
        ],
      },
      {
        heading: 'Common mistakes to avoid',
        paragraphs: [],
        list: [
          'Scheduling 10+ hours a day from the first day. Start realistic and increase gradually.',
          'Leaving no buffer time. Keep at least one free slot a day to catch up on anything missed.',
          'Planning only reading. Include practice questions, revision and past papers, not just new chapters.',
          'Never tracking completion. If you do not record what you finished, you cannot improve the plan.',
        ],
      },
      {
        heading: 'Let a tool do the arithmetic',
        paragraphs: [
          'Smart Study\'s planner follows exactly this method: you choose your subjects, their priority and your daily study window, and it generates a full week with 50-minute study blocks and 10-minute breaks. You can then tick off each slot as you complete it and see your weekly progress.',
        ],
      },
    ],
  },
  {
    slug: 'pomodoro-technique-for-students',
    title: 'The Pomodoro Technique for Students: A Practical Guide',
    description: 'How to use short, timed study sessions to beat procrastination, stay focused, and study longer without burning out.',
    category: 'Focus',
    readMinutes: 6,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'What is the Pomodoro Technique?',
        paragraphs: [
          'The Pomodoro Technique is a time-management method developed by Francesco Cirillo in the late 1980s. The idea is simple: work with full focus for a fixed period, then take a short break. The original version uses 25 minutes of work and a 5-minute break, with a longer break after four rounds.',
          'It works because it turns a vague, intimidating task ("study Physics") into a small, concrete one ("study Physics for the next 25 minutes"). Starting becomes much easier, and procrastination loses its grip.',
        ],
      },
      {
        heading: 'How to do one Pomodoro',
        paragraphs: [],
        list: [
          'Pick one specific task — for example, "solve 10 questions from Chapter 3", not just "Maths".',
          'Put your phone on silent and out of reach. Close any tabs you do not need.',
          'Start a timer and work only on that task until it rings.',
          'If a distracting thought appears ("I should check messages"), write it on a piece of paper and return to the task.',
          'When the timer rings, stop and take a real break: stand up, drink water, stretch. Avoid scrolling social media.',
        ],
      },
      {
        heading: 'Adjusting the timing for exam preparation',
        paragraphs: [
          '25 minutes is a good starting point, especially if you struggle to focus. As your concentration improves, many students find longer blocks of 45–50 minutes with a 10-minute break more suitable for problem-solving subjects like Mathematics and Physics, where it takes a few minutes just to get into the flow.',
          'There is no single correct length. Try 25/5 for a week, then 50/10 for a week, and keep whichever lets you finish more work with less fatigue.',
        ],
      },
      {
        heading: 'Making breaks actually restful',
        paragraphs: [
          'The break is not a reward — it is part of the method. Your brain consolidates what you just learned during short rests. A break spent on a fast-moving social media feed tends to leave you more distracted than before.',
          'Good break activities include walking around the room, drinking water, light stretching, looking out of a window, or simply closing your eyes for a few minutes.',
        ],
      },
      {
        heading: 'Tracking your sessions',
        paragraphs: [
          'Counting completed sessions is surprisingly motivating. Seeing that you completed eight focused sessions today is far more concrete than "I studied for a while". Over a week, the numbers also show which subjects you are neglecting.',
          'Smart Study\'s timer records study time and break time separately for each subject and saves the session with an optional self-assessment score, so you can see how much focused time each subject is really getting.',
        ],
      },
      {
        heading: 'Common problems and fixes',
        paragraphs: [],
        list: [
          'I keep getting interrupted — tell family members your study block times, or study when the house is quieter.',
          'I cannot stop during a break — set a second timer for the break itself.',
          'I finish the task early — use the remaining minutes to review what you just did, or start the next small task.',
          'I feel tired after a few rounds — take a longer 20–30 minute break after every three or four sessions.',
        ],
      },
    ],
  },
  {
    slug: 'bihar-board-class-12-preparation-strategy',
    title: 'Bihar Board Class 12: A Practical Preparation Strategy',
    description: 'A phase-by-phase plan for BSEB Intermediate students — from finishing the syllabus to final revision and exam day.',
    category: 'Board Exams',
    readMinutes: 8,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'Start with the official syllabus',
        paragraphs: [
          'Before anything else, download the current syllabus and exam pattern for your stream from the official Bihar School Examination Board website. Patterns and question formats can change between years, so always plan from the official source rather than from older guidebooks.',
          'Print the syllabus and keep it in front of you. As you finish each chapter, tick it off. This single page becomes your most honest progress report.',
        ],
      },
      {
        heading: 'Phase 1: Complete the syllabus',
        paragraphs: [
          'Your first goal is to cover every chapter at least once with understanding. Use your NCERT-based textbook as the main source; add a reference book only for extra practice.',
          'Divide the remaining chapters by the number of weeks you have before revision should begin, and assign chapters week by week. Give more time to subjects where you are weakest and to long chapters with many questions in past papers.',
        ],
        list: [
          'Make short notes for every chapter in your own words — formulas, definitions, key diagrams and important dates.',
          'Solve the in-text and end-of-chapter questions before moving on.',
          'Keep one "doubt list" per subject and clear it with your teacher every week.',
        ],
      },
      {
        heading: 'Phase 2: Practice objective and subjective questions',
        paragraphs: [
          'Bihar Board papers include both objective (multiple-choice) and subjective questions. Practise both types separately. Objective questions reward wide, accurate coverage; subjective questions reward clear structure and good presentation.',
          'For objective practice, solve chapter-wise MCQs and mark every question you got wrong. For subjective practice, write full answers by hand within a time limit — this builds the writing speed you will need in the exam hall.',
        ],
      },
      {
        heading: 'Phase 3: Past papers and model papers',
        paragraphs: [
          'Once the syllabus is complete, solve previous years\' question papers and the model papers released by the board under real exam conditions: a quiet room, a timer, and no notes.',
          'After each paper, spend as much time reviewing as you spent writing. Identify whether each mistake came from a concept gap, a calculation slip or poor time management, and fix the cause, not just the answer.',
        ],
      },
      {
        heading: 'Phase 4: Final revision',
        paragraphs: [
          'In the last weeks, stop starting new material. Revise from your own short notes, not from the full textbook. Rotate through all subjects so none goes untouched for more than a few days.',
          'Keep practising one timed paper every two or three days to stay in exam rhythm, and spend extra time on the chapters listed in your mistake log.',
        ],
      },
      {
        heading: 'Exam-day tips',
        paragraphs: [],
        list: [
          'Read the full paper first and start with the section you are most confident in.',
          'Watch the clock — allocate time per section based on marks.',
          'Write neatly, underline key terms and draw labelled diagrams where relevant.',
          'Leave the last ten minutes to check your answer sheet and roll number details.',
          'Sleep properly the night before. Last-minute all-nighters usually cost more marks than they gain.',
        ],
      },
      {
        heading: 'Use a weekly plan to stay consistent',
        paragraphs: [
          'The hardest part of board preparation is not any single chapter — it is staying consistent for months. A weekly timetable that gives every subject daily time, with more time for weak subjects, is the simplest way to do that. Smart Study can generate such a plan from your Bihar Board class and stream in a few seconds.',
        ],
      },
    ],
  },
  {
    slug: 'active-recall-and-spaced-repetition',
    title: 'Active Recall and Spaced Repetition: How to Remember What You Study',
    description: 'Two evidence-based techniques that help you retain more in less time — and how to use them in a normal study week.',
    category: 'Study Techniques',
    readMinutes: 6,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'The problem with re-reading',
        paragraphs: [
          'Re-reading a chapter and highlighting lines feels productive because the material starts to look familiar. But familiarity is not the same as memory. In the exam hall there is no textbook to recognise — you have to produce the answer yourself.',
          'Learning research has repeatedly found that two techniques are much more effective than re-reading: active recall (testing yourself) and spaced repetition (reviewing at increasing intervals).',
        ],
      },
      {
        heading: 'Active recall: test yourself instead of re-reading',
        paragraphs: [
          'Active recall means closing the book and trying to bring information out of your memory. The effort of retrieving it is exactly what strengthens it.',
        ],
        list: [
          'After reading a section, close the book and write down everything you remember, then check what you missed.',
          'Turn headings into questions: "Laws of Motion" becomes "State and explain Newton\'s three laws with examples."',
          'Make flashcards with a question on one side and the answer on the other.',
          'Explain a concept out loud as if teaching a younger student. Gaps in your explanation are gaps in your understanding.',
          'Solve questions before looking at worked examples.',
        ],
      },
      {
        heading: 'Spaced repetition: review just before you forget',
        paragraphs: [
          'We forget new information quickly at first and more slowly after each review. Spaced repetition takes advantage of this by reviewing material at growing intervals instead of cramming it all at once.',
          'A simple schedule that works for most students is to review a topic one day after learning it, then about three days later, then a week later, then two to three weeks later. Each review can be short — five to ten minutes of active recall is enough.',
        ],
      },
      {
        heading: 'Putting both together in a weekly plan',
        paragraphs: [],
        list: [
          'Start each study block with five minutes of recall on yesterday\'s topic in that subject.',
          'Keep a small "review list" with dates; each day, review the topics that are due.',
          'Use Sunday for a longer recall session covering the whole week.',
          'Before every unit test, do a full self-test from memory rather than re-reading notes.',
        ],
      },
      {
        heading: 'Measure what you remember',
        paragraphs: [
          'After each session, give yourself an honest score for how much you could recall without help. Over time, these scores show which subjects are really strong and which only feel strong.',
          'Smart Study lets you save a 0–100 self-assessment score with each study session. The analytics page then groups subjects into "strong" and "needs focus" based on your average scores, so you know where your next review sessions should go.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-recover-from-missed-study-sessions',
    title: 'Missed a Study Session? How to Get Back on Track',
    description: 'Falling behind is normal. Here is a calm, practical way to recover missed study time without wrecking the rest of your plan.',
    category: 'Planning',
    readMinutes: 5,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'Missing sessions is normal',
        paragraphs: [
          'Every student misses planned sessions — because of illness, family events, a long school day or simply low energy. What separates successful students is not that they never fall behind, but that they recover quickly instead of abandoning the plan.',
          'The worst response is to try to "make up" everything in one huge session. That usually leads to exhaustion and more missed sessions the next day.',
        ],
      },
      {
        heading: 'Step 1: See exactly what you missed',
        paragraphs: [
          'Write down the specific subjects and topics you missed today. A clear list of "Chemistry – 50 minutes, Chapter 4" is much less stressful than a vague feeling of being behind.',
        ],
      },
      {
        heading: 'Step 2: Use your buffer time first',
        paragraphs: [
          'If your timetable includes a free buffer slot each day (it should), use that slot for the most important missed topic. Choose high-priority subjects first.',
        ],
      },
      {
        heading: 'Step 3: Spread the rest across the week',
        paragraphs: [
          'Divide the remaining missed time into small pieces and add 15–20 minutes to a few upcoming days. Small additions are easy to absorb; one giant catch-up day is not.',
        ],
      },
      {
        heading: 'Step 4: Find the cause',
        paragraphs: [
          'If you keep missing the same slot, ask why. Is it scheduled right after school when you are exhausted? Is it during a time when the house is noisy? Moving one slot is often enough to fix a pattern of missed sessions.',
        ],
        list: [
          'Too tired — move hard subjects to your high-energy time and keep light revision for low-energy time.',
          'Too many distractions — study in a different room or keep your phone in another room.',
          'Plan too ambitious — reduce daily hours slightly. A smaller plan you complete beats a big plan you skip.',
        ],
      },
      {
        heading: 'Step 5: Protect tomorrow',
        paragraphs: [
          'Whatever happened today, start tomorrow\'s first session on time. One completed session restores momentum faster than any amount of planning.',
          'Smart Study marks a session as "missed" when its scheduled time has passed without being completed, and shows today\'s missed subjects on your dashboard and timer page — so you always know exactly what to catch up on, without having to work it out yourself.',
        ],
      },
    ],
  },
  {
    slug: 'last-30-days-revision-plan',
    title: 'The Last 30 Days: A Revision Plan for Board Exams',
    description: 'How to use the final month before your exams for focused revision, timed practice and confident exam-day performance.',
    category: 'Board Exams',
    readMinutes: 6,
    updated: '2026-12-07',
    sections: [
      {
        heading: 'What the last month is for',
        paragraphs: [
          'The final month is not the time to learn large new chapters. It is the time to consolidate what you already know, fix your most common mistakes and build exam stamina. Students who use this month well often gain more marks than in any other month of preparation.',
        ],
      },
      {
        heading: 'Days 30–21: Full revision round',
        paragraphs: [
          'Go through every subject once using your short notes. Give each subject time in proportion to its weight and your weakness in it. Mark any topic you still cannot explain from memory — these go on your "weak topics" list.',
        ],
        list: [
          'Revise formulas, definitions and diagrams daily.',
          'Do active recall at the end of every session: close notes and write what you remember.',
          'Keep a short daily slot for your weakest subject.',
        ],
      },
      {
        heading: 'Days 20–8: Timed papers and weak topics',
        paragraphs: [
          'Solve one full past paper or model paper every one or two days under exam conditions. Review each paper carefully and add every mistake to your weak-topics list.',
          'Spend the rest of the day working through the weak-topics list. By the end of this phase, the list should be much shorter.',
        ],
      },
      {
        heading: 'Days 7–1: Light revision and rest',
        paragraphs: [
          'Reduce the amount of new practice. Revise from notes, formula sheets and your mistake log. Keep a regular sleep schedule — this matters more than one extra hour of study.',
          'The day before each paper, revise only that subject\'s short notes, prepare your stationery and admit card, and sleep early.',
        ],
      },
      {
        heading: 'Taking care of yourself',
        paragraphs: [
          'Stress is normal before exams, but it should not stop you from functioning. Short walks, regular meals, enough water and seven to eight hours of sleep all improve memory and concentration. If anxiety feels overwhelming, talk to a parent, teacher or counsellor — asking for help is a sign of maturity, not weakness.',
        ],
      },
      {
        heading: 'Keep the plan visible',
        paragraphs: [
          'Write the 30-day plan down and keep it where you can see it. Ticking off each day builds confidence. If you use Smart Study, set your exam date in your profile — the dashboard counts down the days remaining and your weekly plan shows exactly which subjects to revise each day.',
        ],
      },
    ],
  },
]

export const getGuide = (slug) => guides.find(g => g.slug === slug)
