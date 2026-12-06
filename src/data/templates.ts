import type { Iteration, IterationTemplate, SystemKey } from '../types/tracker';

export const SYSTEM_META: Record<
  SystemKey,
  { code: string; name: string; subtitle: string }
> = {
  mindtalk: {
    code: '01',
    name: 'MR MINDTALK',
    subtitle: 'Video Production System',
  },
  fitness: {
    code: '02',
    name: 'FITNESS',
    subtitle: 'Physical Development System',
  },
  ai_basics: {
    code: '03',
    name: 'AI BASICS',
    subtitle: 'AI Learning System',
  },
};

export const MINDTALK_TEMPLATES: IterationTemplate[] = [
  {
    number: 1,
    title: 'Topic Research',
    description: 'Identify a clear video topic, define the target angle, and confirm audience relevance.',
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
    checklistLabels: [
      'All planned working sets are completed.',
      'Technique and range of motion were maintained.',
      'Loads and reps meet or progress from last session.',
    ],
  },
  {
    number: 8,
    title: 'Conditioning',
    description: 'Complete planned cardiovascular or metabolic conditioning work at target intensity.',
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
    checklistLabels: [
      'Monthly metrics and strength benchmarks compared to baseline.',
      'Progress photos or measurements updated if used.',
      'Next training block priorities are set.',
    ],
  },
];

export const AI_BASICS_TEMPLATES: IterationTemplate[] = [
  {
    number: 1,
    title: 'Learning Objective',
    description: 'Define the exact scope, outcomes, and questions this AI topic must answer.',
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
    checklistLabels: [
      'Concrete real-world use case identified and built/mapped.',
      'Limitations in production context are understood.',
      'Topic marked ready to build upon.',
    ],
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

export function createIterationsFromTemplates(
  templates: IterationTemplate[],
  idPrefix: string
): Iteration[] {
  const now = new Date().toISOString();
  return templates.map((tpl) => ({
    id: `${idPrefix}_iter_${String(tpl.number).padStart(2, '0')}`,
    number: tpl.number,
    title: tpl.title,
    description: tpl.description,
    status: 'not_started',
    notes: '',
    evidenceUrl: '',
    checklist: tpl.checklistLabels.map((label, index) => ({
      id: `${idPrefix}_iter_${tpl.number}_chk_${index + 1}`,
      label,
      checked: false,
    })),
    completedAt: null,
    updatedAt: now,
  }));
}
