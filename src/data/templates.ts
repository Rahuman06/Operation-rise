import type {
  AchievementDefinition,
  Iteration,
  IterationTemplate,
  SystemKey,
  TemplateStep,
  WorkflowTemplate,
} from '../types/tracker';

export const SYSTEM_META: Record<
  SystemKey,
  { code: string; name: string; subtitle: string; focus: string }
> = {
  mindtalk: {
    code: '01',
    name: 'MR MINDTALK',
    subtitle: 'Video Production System',
    focus: 'Content creation and audience building.',
  },
  fitness: {
    code: '02',
    name: 'FITNESS',
    subtitle: 'Physical Development System',
    focus: 'Physical fitness and personal discipline.',
  },
  ai_basics: {
    code: '03',
    name: 'AI BASICS',
    subtitle: 'AI Learning System',
    focus: 'AI engineering knowledge and practical skills.',
  },
};

export const MINDTALK_TEMPLATES: IterationTemplate[] = [
  {
    number: 1,
    title: 'Topic Research',
    description: 'Identify a clear video topic, define the target angle, and confirm audience relevance.',
    difficulty: 'small',
    checklistLabels: [
      'Core video topic and angle are clearly defined.',
      'Target audience takeaway is written down.',
      'Existing coverage or references are reviewed.',
    ],
  },
  {
    number: 2,
    title: 'Research and Fact Checking',
    description: 'Gather credible primary sources, verify claims, and organize supporting facts.',
    difficulty: 'medium',
    checklistLabels: [
      'Primary sources and references are collected.',
      'All key claims and statistics are fact-checked.',
      'Research notes are organized for scripting.',
    ],
  },
  {
    number: 3,
    title: 'Story Architecture',
    description: 'Design the narrative arc, hook, key beats, and pacing from opening to conclusion.',
    difficulty: 'medium',
    checklistLabels: [
      'Opening hook and core thesis are established.',
      'Section flow and narrative transitions are outlined.',
      'Ending takeaway or call-to-thought is defined.',
    ],
  },
  {
    number: 4,
    title: 'Script Writing',
    description: 'Write the complete spoken script matching the planned story structure and tone.',
    difficulty: 'major',
    checklistLabels: [
      'Script is fully written.',
      'Story structure is complete.',
      'Script has been reviewed.',
      'Final version is saved.',
    ],
  },
  {
    number: 5,
    title: 'Visual Planning',
    description: 'Plan shot list, framing, screen recordings, B-roll cues, and graphic callouts.',
    difficulty: 'medium',
    checklistLabels: [
      'Shot list and A-roll framing are mapped to the script.',
      'B-roll and graphic visual cues are listed.',
      'Required visual assets or references are noted.',
    ],
  },
  {
    number: 6,
    title: 'Shooting Preparation',
    description: 'Prepare camera, lighting, audio, teleprompter/notes, and filming environment.',
    difficulty: 'small',
    checklistLabels: [
      'Camera, lenses, and storage media are ready.',
      'Lighting and audio levels are tested.',
      'Set background and script notes are prepared.',
    ],
  },
  {
    number: 7,
    title: 'Video Shooting',
    description: 'Record the primary A-roll footage cleanly with consistent framing and audio.',
    difficulty: 'major',
    checklistLabels: [
      'All scripted A-roll segments are recorded.',
      'Audio clarity and focus were spot-checked on set.',
      'Retakes for weak lines are completed.',
    ],
  },
  {
    number: 8,
    title: 'B-roll and Additional Footage',
    description: 'Capture supplementary shots, screen captures, and cutaway footage to support the narrative.',
    difficulty: 'medium',
    checklistLabels: [
      'Planned B-roll shots are captured.',
      'Screen recordings or demonstrations are recorded.',
      'Visual coverage matches script cues.',
    ],
  },
  {
    number: 9,
    title: 'Footage Organisation',
    description: 'Offload, back up, label, and structure all video and audio files in the project folder.',
    difficulty: 'small',
    checklistLabels: [
      'All footage and audio files are backed up.',
      'Clips are sorted into structured project folders.',
      'Usable takes are selected and labeled.',
    ],
  },
  {
    number: 10,
    title: 'Rough Cut Editing',
    description: 'Assemble the core timeline by cutting dead air, selecting best takes, and locking pacing.',
    difficulty: 'major',
    checklistLabels: [
      'A-roll timeline is assembled from start to finish.',
      'Pauses, mistakes, and dead air are trimmed.',
      'Overall story pacing and runtime are verified.',
    ],
  },
  {
    number: 11,
    title: 'Motion Graphics',
    description: 'Create and integrate clean titles, lower thirds, callouts, and visual diagrams.',
    difficulty: 'medium',
    checklistLabels: [
      'Titles, labels, and visual callouts are added.',
      'Typography and alignment match visual standards.',
      'Graphics timing aligns with spoken cues.',
    ],
  },
  {
    number: 12,
    title: 'Sound and Colour',
    description: 'Balance dialogue levels, mix subtle audio/music, and apply consistent colour grading.',
    difficulty: 'medium',
    checklistLabels: [
      'Dialogue audio is leveled and noise-cleaned.',
      'Sound effects and music levels do not mask speech.',
      'Colour correction and grading are consistent across clips.',
    ],
  },
  {
    number: 13,
    title: 'Final Editing',
    description: 'Polish transitions, sync captions/subtitles if needed, and render the master video.',
    difficulty: 'major',
    checklistLabels: [
      'Full timeline watched end-to-end for glitches.',
      'Subtitles or captions are checked for accuracy.',
      'Master video file is exported at target resolution.',
    ],
  },
  {
    number: 14,
    title: 'Packaging',
    description: 'Finalize video title, thumbnail design, description, chapters, and metadata.',
    difficulty: 'medium',
    checklistLabels: [
      'Title and thumbnail options are finalized.',
      'Description, timestamps, and links are written.',
      'Packaging aligns accurately with video content.',
    ],
  },
  {
    number: 15,
    title: 'Quality Control and Archive',
    description: 'Perform final playback verification on the exported file and archive project assets.',
    difficulty: 'small',
    checklistLabels: [
      'Exported video passed full playback check.',
      'Audio sync, framing, and render quality confirmed.',
      'Project files, script, and final export are archived.',
    ],
  },
];

export const FITNESS_TEMPLATES: IterationTemplate[] = [
  {
    number: 1,
    title: 'Fitness Goal Definition',
    description: 'Establish clear, measurable physical development targets and training priorities.',
    difficulty: 'small',
    checklistLabels: [
      'Primary strength, physique, or endurance goals are defined.',
      'Target timeline and weekly commitment are set.',
      'Success metrics are documented.',
    ],
  },
  {
    number: 2,
    title: 'Baseline Assessment',
    description: 'Record starting body metrics, strength benchmarks, mobility status, and conditioning level.',
    difficulty: 'medium',
    checklistLabels: [
      'Starting weight and body measurements are recorded.',
      'Key movement and strength baselines are tested.',
      'Mobility limitations or injury notes are logged.',
    ],
  },
  {
    number: 3,
    title: 'Workout Planning',
    description: 'Structure the weekly training split, exercise selection, sets, reps, and progression.',
    difficulty: 'medium',
    checklistLabels: [
      'Weekly training split and schedule are finalized.',
      'Exercises, target sets, and rep ranges are defined.',
      'Progressive overload rules are documented.',
    ],
  },
  {
    number: 4,
    title: 'Nutrition Planning',
    description: 'Set daily calorie and macronutrient targets along with practical meal templates.',
    difficulty: 'medium',
    checklistLabels: [
      'Daily calorie and protein targets are calculated.',
      'Repeatable meal structure is planned.',
      'Hydration target is established.',
    ],
  },
  {
    number: 5,
    title: 'Pre-workout Preparation',
    description: 'Prepare hydration, pre-training fuel, gear, and mental focus prior to training.',
    difficulty: 'small',
    checklistLabels: [
      'Pre-workout hydration and fuel are completed.',
      'Training plan and target weights are reviewed.',
      'Workout gear and equipment are ready.',
    ],
  },
  {
    number: 6,
    title: 'Warm-up',
    description: 'Perform general pulse raising, joint mobility, and specific ramp-up sets.',
    difficulty: 'small',
    checklistLabels: [
      'General warm-up elevated heart rate.',
      'Target joints and movement patterns are mobilized.',
      'Ramp-up sets completed before working weight.',
    ],
  },
  {
    number: 7,
    title: 'Main Strength Training',
    description: 'Execute primary compound and accessory lifts with controlled form and intent.',
    difficulty: 'major',
    checklistLabels: [
      'All planned working sets are completed.',
      'Technique and range of motion were maintained.',
      'Loads and reps meet or progress safely.',
    ],
  },
  {
    number: 8,
    title: 'Conditioning',
    description: 'Complete planned cardiovascular or metabolic conditioning work at target intensity.',
    difficulty: 'medium',
    checklistLabels: [
      'Planned conditioning intervals or steady-state completed.',
      'Target heart rate or pace zone was maintained.',
      'Cool-down breathing completed post-session.',
    ],
  },
  {
    number: 9,
    title: 'Recovery',
    description: 'Execute post-workout cooldown, stretching, tissue work, and active recovery habits.',
    difficulty: 'small',
    checklistLabels: [
      'Post-session cooldown and stretching completed.',
      'Post-workout hydration and nutrition taken.',
      'Soreness or joint feedback is noted.',
    ],
  },
  {
    number: 10,
    title: 'Meal Execution',
    description: 'Follow planned daily meals consistently to hit protein, calorie, and micronutrient goals.',
    difficulty: 'medium',
    checklistLabels: [
      'Planned meals were prepared and consumed.',
      'Daily protein and calorie targets were met.',
      'Water intake target was reached.',
    ],
  },
  {
    number: 11,
    title: 'Sleep Management',
    description: 'Maintain consistent sleep schedule, evening wind-down, and restorative sleep duration.',
    difficulty: 'medium',
    checklistLabels: [
      'Consistent bedtime and wake time maintained.',
      'Target 7–9 hours of sleep achieved.',
      'Pre-sleep environment and screen wind-down followed.',
    ],
  },
  {
    number: 12,
    title: 'Daily Activity',
    description: 'Maintain non-exercise movement such as daily step count and posture breaks.',
    difficulty: 'small',
    checklistLabels: [
      'Daily step goal achieved.',
      'Extended sedentary periods broken up.',
      'Active movement outside workouts logged.',
    ],
  },
  {
    number: 13,
    title: 'Workout Tracking',
    description: 'Log exercises, weights, reps, RPE, and session notes accurately after every workout.',
    difficulty: 'small',
    checklistLabels: [
      'All exercises, sets, and reps are logged.',
      'Effort level or RIR/RPE is recorded.',
      'Next session progression targets are noted.',
    ],
  },
  {
    number: 14,
    title: 'Weekly Evaluation',
    description: 'Review weekly training adherence, nutrition consistency, bodyweight trend, and fatigue.',
    difficulty: 'medium',
    checklistLabels: [
      'Weekly workout adherence is reviewed.',
      'Average bodyweight and nutrition compliance checked.',
      'Next week adjustments are decided.',
    ],
  },
  {
    number: 15,
    title: 'Monthly Progress Assessment',
    description: 'Evaluate 4-week strength, physique, conditioning, and recovery trends against goals.',
    difficulty: 'major',
    checklistLabels: [
      'Monthly metrics and strength benchmarks compared to baseline.',
      'Progress measurements or milestones reviewed.',
      'Next training block priorities are set.',
    ],
  },
];

export const AI_BASICS_TEMPLATES: IterationTemplate[] = [
  {
    number: 1,
    title: 'Learning Objective',
    description: 'Define the exact scope, outcomes, and questions this AI topic must answer.',
    difficulty: 'small',
    checklistLabels: [
      'Topic learning objectives are clearly stated.',
      'Prerequisites are identified.',
      'Concrete completion criteria are set.',
    ],
  },
  {
    number: 2,
    title: 'Syllabus Reading',
    description: 'Read the structured curriculum, textbook chapters, or authoritative reference material.',
    difficulty: 'small',
    checklistLabels: [
      'Primary reference or syllabus material is read.',
      'Key terminology and definitions are highlighted.',
      'Open questions for deeper study are listed.',
    ],
  },
  {
    number: 3,
    title: 'Concept Explanation',
    description: 'Study the underlying mathematical intuition, assumptions, and mechanics of the concept.',
    difficulty: 'medium',
    checklistLabels: [
      'Core mechanism and intuition are understood.',
      'Inputs, outputs, and assumptions are clear.',
      'Common failure modes or edge cases are noted.',
    ],
  },
  {
    number: 4,
    title: 'Visual Understanding',
    description: 'Map the concept using diagrams, flowcharts, geometric intuition, or step-by-step traces.',
    difficulty: 'small',
    checklistLabels: [
      'Diagram or visual mental model is drawn.',
      'Data flow or mathematical transformation is traced.',
      'Visual reference is saved in notes.',
    ],
  },
  {
    number: 5,
    title: 'Self-Explanation',
    description: 'Explain the topic from scratch in plain words without looking at reference material.',
    difficulty: 'medium',
    checklistLabels: [
      'Concept explained aloud or in writing without notes.',
      'Knowledge gaps spotted during explanation were resolved.',
      'Concise summary written in own words.',
    ],
  },
  {
    number: 6,
    title: 'Python Preparation',
    description: 'Set up the Python environment, libraries, and sample dataset needed for implementation.',
    difficulty: 'small',
    checklistLabels: [
      'Python environment and required packages verified.',
      'Workspace or notebook structure is created.',
      'Sample dataset or inputs are ready.',
    ],
  },
  {
    number: 7,
    title: 'Guided Coding',
    description: 'Follow a structured implementation or reference walkthrough line by line.',
    difficulty: 'medium',
    checklistLabels: [
      'Guided implementation runs cleanly without errors.',
      'Each code block was typed and executed directly.',
      'Expected outputs match reference behaviour.',
    ],
  },
  {
    number: 8,
    title: 'Code Understanding',
    description: 'Inspect every function, tensor/array shape, parameter, and library call in the code.',
    difficulty: 'medium',
    checklistLabels: [
      'Purpose of each line and function is understood.',
      'Data shapes, types, and hyperparameters are verified.',
      'Key code sections are annotated with comments.',
    ],
  },
  {
    number: 9,
    title: 'Independent Experiment',
    description: 'Modify variables, hyperparameters, or datasets independently and observe the results.',
    difficulty: 'medium',
    checklistLabels: [
      'At least two independent variations were tested.',
      'Observed output changes were recorded.',
      'Behaviour matched or refined mental model.',
    ],
  },
  {
    number: 10,
    title: 'Mini Practical Challenge',
    description: 'Solve a small standalone problem using this topic without copying reference code.',
    difficulty: 'major',
    checklistLabels: [
      'Challenge problem solved independently from scratch.',
      'Solution produces accurate results.',
      'Code is clean and readable.',
    ],
  },
  {
    number: 11,
    title: 'Testing',
    description: 'Validate the implementation against edge cases, sanity checks, and evaluation metrics.',
    difficulty: 'medium',
    checklistLabels: [
      'Sanity checks and edge cases are tested.',
      'Evaluation metrics are computed and verified.',
      'No silent bugs or data leakage present.',
    ],
  },
  {
    number: 12,
    title: 'Quiz and Assessment',
    description: 'Test conceptual and practical recall through self-testing questions or problem sets.',
    difficulty: 'medium',
    checklistLabels: [
      'Assessment questions completed without assistance.',
      'Incorrect answers reviewed and corrected.',
      'Core formulas and trade-offs recalled accurately.',
    ],
  },
  {
    number: 13,
    title: 'Revision',
    description: 'Review notes, weak spots, and code patterns after a gap to lock in retention.',
    difficulty: 'small',
    checklistLabels: [
      'Summary notes and mistakes reviewed.',
      'Weak areas re-practiced cleanly.',
      'Key takeaways distilled to short bullet points.',
    ],
  },
  {
    number: 14,
    title: 'Documentation',
    description: 'Organize clean final notes, code snippets, and learnings for future reference.',
    difficulty: 'small',
    checklistLabels: [
      'Clean study note or README is written.',
      'Working code examples are saved and linked.',
      'References and resources are recorded.',
    ],
  },
  {
    number: 15,
    title: 'Real-World Application',
    description: 'Connect or apply the concept to a practical real-world use case or mini project.',
    difficulty: 'major',
    checklistLabels: [
      'Concrete real-world use case identified and built/mapped.',
      'Limitations in production context are understood.',
      'Topic marked ready to build upon.',
    ],
  },
];

export const ACHIEVEMENT_CATALOG: AchievementDefinition[] = [
  // Mr MindTalk
  {
    id: 'mm_first_mission',
    title: 'First Mission',
    description: 'Complete your first Mr MindTalk iteration.',
    category: 'mindtalk',
  },
  {
    id: 'mm_storyteller',
    title: 'Storyteller',
    description: 'Complete your first Script Writing iteration.',
    category: 'mindtalk',
  },
  {
    id: 'mm_behind_camera',
    title: 'Behind the Camera',
    description: 'Complete your first Video Shooting iteration.',
    category: 'mindtalk',
  },
  {
    id: 'mm_editor',
    title: 'Editor',
    description: 'Complete your first Rough Cut or Final Editing iteration.',
    category: 'mindtalk',
  },
  {
    id: 'mm_first_production',
    title: 'First Production',
    description: 'Complete an entire Mr MindTalk video project.',
    category: 'mindtalk',
  },
  {
    id: 'mm_content_machine',
    title: 'Content Machine',
    description: 'Complete 5 entire Mr MindTalk video projects.',
    category: 'mindtalk',
  },
  {
    id: 'mm_creators_journey',
    title: "Creator's Journey",
    description: 'Complete 10 entire Mr MindTalk video projects.',
    category: 'mindtalk',
  },
  {
    id: 'mm_production_master',
    title: 'Production Master',
    description: 'Complete 25 entire Mr MindTalk video projects.',
    category: 'mindtalk',
  },
  // Consistency
  {
    id: 'con_first_day',
    title: 'First Day',
    description: 'Complete your first daily planned mission.',
    category: 'consistency',
  },
  {
    id: 'con_three_day',
    title: 'Three-Day Streak',
    description: 'Maintain a 3-day planned mission streak.',
    category: 'consistency',
  },
  {
    id: 'con_seven_day',
    title: 'Seven-Day Streak',
    description: 'Maintain a 7-day planned mission streak.',
    category: 'consistency',
  },
  {
    id: 'con_monthly_discipline',
    title: 'Monthly Discipline',
    description: 'Complete planned missions across 30 active days.',
    category: 'consistency',
  },
  // Fitness (sustainable consistency)
  {
    id: 'fit_foundation',
    title: 'Foundation Set',
    description: 'Complete your first Fitness stage.',
    category: 'fitness',
  },
  {
    id: 'fit_logged_session',
    title: 'Tracked Effort',
    description: 'Record 5 structured workout log entries.',
    category: 'fitness',
  },
  {
    id: 'fit_consistent_athlete',
    title: 'Sustainable Discipline',
    description: 'Complete 7 recurring fitness missions safely.',
    category: 'fitness',
  },
  {
    id: 'fit_system_complete',
    title: 'Physical Blueprint',
    description: 'Complete all stages in your Fitness workflow.',
    category: 'fitness',
  },
  // AI Basics
  {
    id: 'ai_first_concept',
    title: 'First Concept Mastered',
    description: 'Complete a Concept or Self-Explanation iteration in AI Basics.',
    category: 'ai_basics',
  },
  {
    id: 'ai_first_python',
    title: 'First Python Program',
    description: 'Complete a Guided Coding or Experiment iteration in AI Basics.',
    category: 'ai_basics',
  },
  {
    id: 'ai_first_ml_model',
    title: 'First ML Model',
    description: 'Complete a Mini Practical Challenge or Testing iteration in AI Basics.',
    category: 'ai_basics',
  },
  {
    id: 'ai_first_app',
    title: 'First AI Application',
    description: 'Complete a Real-World Application iteration in AI Basics.',
    category: 'ai_basics',
  },
  {
    id: 'ai_first_project',
    title: 'First AI Project',
    description: 'Complete an entire AI Basics learning topic.',
    category: 'ai_basics',
  },
  // Overall
  {
    id: 'xp_500',
    title: 'First 500 XP',
    description: 'Earn 500 total lifetime XP.',
    category: 'overall',
  },
  {
    id: 'xp_1000',
    title: '1,000 XP',
    description: 'Earn 1,000 total lifetime XP.',
    category: 'overall',
  },
  {
    id: 'xp_5000',
    title: '5,000 XP',
    description: 'Earn 5,000 total lifetime XP.',
    category: 'overall',
  },
  {
    id: 'xp_10000',
    title: '10,000 XP',
    description: 'Earn 10,000 total lifetime XP.',
    category: 'overall',
  },
  {
    id: 'rank_expert',
    title: 'Reach Expert',
    description: 'Advance to Expert rank (Level 31).',
    category: 'overall',
  },
  {
    id: 'rank_master',
    title: 'Reach Master',
    description: 'Advance to Master rank (Level 51).',
    category: 'overall',
  },
  {
    id: 'rank_grandmaster',
    title: 'Reach Grandmaster',
    description: 'Advance to Grandmaster rank (Level 66).',
    category: 'overall',
  },
];

export function getTemplatesForSystem(system: SystemKey): IterationTemplate[] {
  switch (system) {
    case 'mindtalk':
      return MINDTALK_TEMPLATES;
    case 'fitness':
      return FITNESS_TEMPLATES;
    case 'ai_basics':
      return AI_BASICS_TEMPLATES;
  }
}

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function templatesToSteps(
  templates: IterationTemplate[],
  prefix: string
): TemplateStep[] {
  return templates.map((tpl) => ({
    id: `${prefix}_step_${String(tpl.number).padStart(2, '0')}`,
    title: tpl.title,
    description: tpl.description,
    difficulty: tpl.difficulty,
    checklistLabels: [...tpl.checklistLabels],
  }));
}

export function createDefaultTemplates(): WorkflowTemplate[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'tpl_mindtalk_default_15',
      system: 'mindtalk',
      name: 'Default 15-Step Video Production',
      description: 'Standard 15-iteration Mr MindTalk production pipeline.',
      isDefault: true,
      steps: templatesToSteps(MINDTALK_TEMPLATES, 'tpl_mm'),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'tpl_mindtalk_blank',
      system: 'mindtalk',
      name: 'Blank Workflow',
      description: 'Empty workflow to build custom steps from scratch.',
      isDefault: false,
      steps: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'tpl_fitness_default_15',
      system: 'fitness',
      name: 'Default 15-Stage Physical Development',
      description: 'Standard 15-stage Fitness training, nutrition, and review workflow.',
      isDefault: true,
      steps: templatesToSteps(FITNESS_TEMPLATES, 'tpl_fit'),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'tpl_ai_default_15',
      system: 'ai_basics',
      name: 'Default 15-Step AI Learning Workflow',
      description: 'Standard 15-iteration AI Basics mastery pipeline.',
      isDefault: true,
      steps: templatesToSteps(AI_BASICS_TEMPLATES, 'tpl_ai'),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'tpl_ai_blank',
      system: 'ai_basics',
      name: 'Blank AI Topic Workflow',
      description: 'Start a topic with zero steps and add your own.',
      isDefault: false,
      steps: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createIterationsFromSteps(
  steps: TemplateStep[],
  idPrefix: string
): Iteration[] {
  const now = new Date().toISOString();
  return steps.map((step, idx) => {
    const iterId = `${idPrefix}_iter_${createId('step')}`;
    return {
      id: iterId,
      number: idx + 1,
      title: step.title,
      description: step.description,
      difficulty: step.difficulty,
      status: 'not_started',
      notes: '',
      evidenceUrl: '',
      referenceLinks: [],
      checklist: step.checklistLabels.map((label, cIdx) => ({
        id: `${iterId}_chk_${cIdx + 1}`,
        label,
        checked: false,
      })),
      plannedStartDate: '',
      deadline: '',
      startTime: '',
      endTime: '',
      estimatedMinutes: null,
      plannedForTodayDate: '',
      completedAt: null,
      updatedAt: now,
    };
  });
}

export function createIterationsFromTemplates(
  templates: IterationTemplate[],
  idPrefix: string
): Iteration[] {
  return createIterationsFromSteps(templatesToSteps(templates, idPrefix), idPrefix);
}
