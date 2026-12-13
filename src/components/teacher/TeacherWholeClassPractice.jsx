import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { LITERACY_MOCK_SHORT_ITEM_COUNTS } from '../../policy/literacyMockQuestionLimit.js';
import { LITERACY_MOCK_CONTINUOUS_ROUTING } from '../../policy/literacyMockVersions.js';
import { TeacherPageHeader, TeacherPageShell } from './ui/TeacherPrimitives.jsx';
import { teacherCycleOptions } from './teacherCycleReference.js';
import { elSkillsBlockCycles } from '../../data/elSkillsBlockCycles.js';
import { longVowelCycle, longVowelSpellingAppearsInWord } from '../../data/longVowelCycles.js';
import { cycleSpellingExtension } from '../../data/cycleSpellingExtensions.js';
import { buildCyclePracticePlan } from '../cycle-practice/cyclePracticeContent.js';
import { CycleActivityRenderer } from '../cycle-practice/CycleActivityRenderer.jsx';
import { getCyclePracticeWordAudio, resolveCyclePracticeAudio } from '../cycle-practice/cyclePracticeAudio.js';
import { supplementalSpellingFoils, supplementalSpellingLabel } from '../cycle-practice/cycleSpellingActivity.js';
import { playCueAudio, playCueSequence, stopCueAudio } from '../../utils/audio/cuePlayer.js';
import { loadLiteracyMockRuntimeBank } from '../../data/literacyMockRuntimeBank.js';
import { getAvailableLiteracyMockVersion, LITERACY_MOCK_CONTENT_VERSION } from '../../data/literacyMockSessionCore.js';
import { getMockAudioElement, primeMockAudioElement } from '../../utils/mockAudioElement.js';
import { LiteracyMockHeader } from '../progress/LiteracyMockHeader.jsx';
import { LiteracyMockQuestion } from '../progress/LiteracyMockQuestion.jsx';
import { WHOLE_CLASS_CYCLE_ACTIVITIES, createWholeClassMockSession, submitWholeClassMockAnswer } from './wholeClassPracticeModel.js';
import '../../styles/cycle-practice.css';
import '../../styles/literacy-mock.css';
import '../../styles/teacher-whole-class-practice.css';

const noop = () => {};
const newSeed = () => `class-practice:${globalThis.crypto?.randomUUID?.() || `${Date.now()}:${Math.random()}`}`;
const LONG_VOWEL_SPELLINGS = 'long-vowel-spellings';
const SUPPLEMENTAL_SPELLINGS = 'supplemental-spellings';

function spellingRounds({ spellings, topic, vowel, soundLabel, onlyTaughtChoices }) {
  const passes = Math.max(...spellings.map(pattern => pattern.words.length));
  // Show one example of every spelling before introducing a second example.
  return Array.from({ length: passes }, (_, pass) => spellings.flatMap((pattern, index) => {
    const word = pattern.words[pass];
    if (!word) return [];
    const after = index + 1;
    const choices = (vowel ? [...spellings.slice(after), ...spellings.slice(0, index)].map(item => item.spelling)
      .filter(spelling => !longVowelSpellingAppearsInWord(spelling, word))
      : supplementalSpellingFoils(spellings, pattern.spelling, word, { onlyTaughtChoices })).slice(0, 2);
    choices.splice((index + pass) % 3, 0, pattern.spelling);
    return [{ mechanicId: vowel ? LONG_VOWEL_SPELLINGS : SUPPLEMENTAL_SPELLINGS, topic, vowel, word,
      soundLabel: pattern.soundLabel || soundLabel, actionBase: pattern.baseWords?.[word], answer: pattern.spelling, choices }];
  })).flat();
}

function SpellingClassQuestion({ round, onFeedback, showAnswer, onHideAnswer }) {
  const [choice, setChoice] = useState('');
  const [soundFailed, setSoundFailed] = useState(false);
  const audio = getCyclePracticeWordAudio(round.word);
  const correct = choice === round.answer;
  const display = value => round.vowel ? value : supplementalSpellingLabel(value, round.answer);
  function pick(spelling) {
    setChoice(spelling);
    onFeedback(spelling === round.answer
      ? { tone: 'correct', text: `Correct! Read ${round.word} together.` }
      : { tone: 'incorrect', text: `Check which letters spell the ${round.vowel ? 'vowel ' : ''}sound and try again.` });
  }
  function retry() {
    setChoice('');
    onFeedback(null);
    onHideAnswer();
  }
  return <div className="whole-class-vowel">
    <div className="whole-class-instruction">
      <h3>{round.topic}</h3>
      <p data-child-instruction>Which letters spell {round.soundLabel}?</p>
      {audio ? <button type="button" className="lp-button" onClick={() => {
        setSoundFailed(false);
        playCueAudio(audio, { onUnavailable: () => setSoundFailed(true) });
      }}>Hear the word</button> : <p className="whole-class-vowel-model">Say the word together.</p>}
    </div>
    {soundFailed && <p role="status">Sound did not play. Try Hear the word again, or say the word together.</p>}
    <p className="whole-class-vowel-word">{round.word}</p>
    {round.actionBase && <p>Action word: {round.actionBase}</p>}
    <div className="whole-class-vowel-choices" role="group" aria-label={round.vowel ? 'Vowel spellings' : 'Spellings'}>
      {round.choices.map(spelling => <button key={spelling} type="button" className="lp-button cycle-answer"
        disabled={Boolean(choice)} aria-pressed={choice === spelling} onClick={() => pick(spelling)}>{display(spelling)}</button>)}
    </div>
    {showAnswer && <p className="whole-class-answer" role="status">{round.actionBase
      ? `${round.actionBase} + ${display(round.answer)} makes ${round.word}.`
      : `The target spelling in ${round.word} is ${display(round.answer)}.`}</p>}
    {choice && <button type="button" className="lp-button" onClick={retry}>{correct ? 'Try this question again' : 'Try again'}</button>}
  </div>;
}

function ClassTestScreen({ children }) {
  const dialog = useRef(null);
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    node.querySelector('.literacy-mock-question')?.focus({ preventScroll:true });
    return () => node.close();
  }, []);
  return createPortal(<dialog className="literacy-mock-class-screen" aria-label="Class assessment" ref={dialog}
    onCancel={event => event.preventDefault()}>{children}</dialog>, document.body);
}

function CycleClassQuestion({ round, onFeedback, showAnswer, onHideAnswer }) {
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState(null);
  const [revision, setRevision] = useState(0);
  const [mediaRevision, setMediaRevision] = useState(0);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [picturesReady, setPicturesReady] = useState(false);
  const [soundFailed, setSoundFailed] = useState(false);
  const [object, setObject] = useState(null);
  const space = useRef(null);
  const live = useRef(true);
  const model = object ? { ...round, ...object, targetWord: object.word } : round;
  const cue = resolveCyclePracticeAudio(model);
  const sourceKey = cue.sequence.join('|');
  function replay(sources = cue.sequence) {
    setSoundFailed(false);
    if (!sources.length || !sources.every(Boolean)) { setSoundFailed(true); return; }
    playCueSequence(sources, { gapMs: 90, playImmediately: true,
      onUnavailable: () => { if (live.current) setSoundFailed(true); } });
  }
  useEffect(() => {
    live.current = true;
    return () => { live.current = false; stopCueAudio(); };
  }, []);
  // A sorting activity introduces the next pictured word only when the teacher
  // continues. Reuse the current recorded instruction and exact target.
  useEffect(() => {
    const timer = setTimeout(replay, 0);
    return () => { clearTimeout(timer); stopCueAudio(); };
    // The exact cue sequence owns playback, not rerenders or feedback state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);
  function checkPictures() {
    const images = [...(space.current?.querySelectorAll('img') || [])];
    setPicturesReady(images.every(image => image.complete && image.naturalWidth > 0));
  }
  useEffect(() => {
    const frame = requestAnimationFrame(checkPictures);
    const timeout = setTimeout(() => {
      const images = [...(space.current?.querySelectorAll('img') || [])];
      if (images.some(image => !image.complete || !image.naturalWidth)) setMediaFailed(true);
    }, 15000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [mediaRevision, revision, object]);
  function commit(next) {
    setPending(true); setOutcome(next);
    onFeedback({ tone: next.correct ? 'correct' : 'incorrect', text: next.correct
      ? next.partial ? 'Correct! Keep sorting the pictures together.' : 'Correct! Say the answer together.'
      : 'Not yet. Look and listen, then try again.' });
    return true;
  }
  function retry() {
    if (outcome?.correct && outcome.partial) setPicturesReady(false);
    setPending(false); setOutcome(null); onFeedback(null); onHideAnswer();
    if (outcome?.correct && !outcome.partial || !['wordBuild', 'soundSort'].includes(round.mechanicId)) {
      setPicturesReady(false); setRevision(value => value + 1);
    }
  }
  const choice = model.choices?.find(choice => String(choice.value) === String(model.answer));
  const answer = `Choose ${choice?.label || (Array.isArray(model.answer) ? model.answer.join('') : model.answer)}.`;
  return <div className="whole-class-cycle cycle-practice-page">
    <div className="whole-class-instruction"><h3>{round.stationTitle}</h3><p data-child-instruction>{cue.instructionText}</p>
      <button type="button" onClick={() => replay()}>Hear question</button></div>
    {soundFailed && <p role="status">Sound did not play. Try Hear question again, or read the instruction aloud.</p>}
    <div className="cycle-activity-space" ref={space} onLoadCapture={checkPictures}>
      <CycleActivityRenderer key={revision} round={round} disabled={pending || mediaFailed || !picturesReady}
        feedbackPending={pending} mediaRevision={mediaRevision} supportLevel={showAnswer ? 2 : 0}
        assessment={false} reducedMotion={true} onCommit={commit} onSubtarget={setObject}
        onReplayPart={part => replay(part === "sentence" ? [cue.contentAudio] : cue.targetAudio)}
        onHear={src => { if (src) void playCueAudio(src); }} onMediaFailure={() => setMediaFailed(true)}
        onInteraction={noop} onRetry={noop} onSupport={noop} onStep={noop}/>
    </div>
    {mediaFailed && <div role="alert">This question needs its picture. <button type="button" onClick={() => {
      setMediaFailed(false); setPicturesReady(false); setMediaRevision(value => value + 1);
    }}>Retry pictures</button></div>}
    {showAnswer && <p className="whole-class-answer" role="status">{round.mechanicId === 'letterTrace'
      ? `Follow the large ${round.targetGrapheme} letter together.`
      : round.mechanicId === 'wordBuild' ? `Build ${round.targetWord}.` : answer}</p>}
    {pending && !mediaFailed && <button type="button" className="lp-button" onClick={retry}>{outcome?.correct ? outcome.partial ? 'Continue activity' : 'Try this question again' : 'Try again'}</button>}
  </div>;
}

export default function TeacherWholeClassPractice({ kind, initialCycleId, client, onExit }) {
  const cycles = kind === 'cycles';
  const [cycleId, setCycleId] = useState(initialCycleId || 'cycle-1');
  const [activity, setActivity] = useState('');
  const [count, setCount] = useState(kind === 'cycles' ? '12' : '25');
  const [bank, setBank] = useState([]);
  const [load, setLoad] = useState(cycles ? 'ready' : 'loading');
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const stage = useRef(null);
  const cycle = elSkillsBlockCycles.find(item => item.id === cycleId);
  const longVowels = longVowelCycle(cycle?.cycleNumber);
  const extension = cycleSpellingExtension(cycle?.cycleNumber);
  const selectedActivity = activity || (longVowels ? LONG_VOWEL_SPELLINGS : 'all');
  useEffect(() => {
    if (cycles) return;
    let active = true;
    const controller = new AbortController();
    async function loadBank() {
      const contentVersion = client
        ? await getAvailableLiteracyMockVersion({ client, signal: controller.signal }) : LITERACY_MOCK_CONTENT_VERSION;
      if (!contentVersion) throw new Error('Adaptive question catalogue unavailable');
      return loadLiteracyMockRuntimeBank({ contentVersion, mixed: true });
    }
    loadBank().then(rows => {
      if (active) { setBank(rows); setLoad('ready'); }
    }).catch(() => { if (active) setLoad('failed'); });
    return () => { active = false; controller.abort(); };
  }, [client, cycles]);
  useEffect(() => () => stopCueAudio(), []);
  useEffect(() => {
    const changed = () => setIsFullscreen(document.fullscreenElement === stage.current);
    document.addEventListener('fullscreenchange', changed);
    return () => document.removeEventListener('fullscreenchange', changed);
  }, []);
  const item = session?.rounds[index];
  const total = session?.rounds.length;
  function start() {
    const seed = newSeed();
    if (cycles) {
      const spellingLesson = selectedActivity === LONG_VOWEL_SPELLINGS ? longVowels : selectedActivity === SUPPLEMENTAL_SPELLINGS ? extension : null;
      const rounds = spellingLesson
        ? spellingRounds(spellingLesson)
        : buildCyclePracticePlan(cycle, seed).rounds
          .filter(round => selectedActivity === 'all' || round.mechanicId === selectedActivity);
      if (selectedActivity === LONG_VOWEL_SPELLINGS && extension) {
        // Teach one example of each long-vowel spelling, then the word family,
        // before the default question count moves on to repeated spellings.
        rounds.splice(longVowels.spellings.length, 0, ...spellingRounds(extension));
      }
      setSession({seed,rounds:count === 'all' ? rounds : rounds.slice(0,Number(count))});
    } else {
      try {
        primeMockAudioElement(getMockAudioElement(noop));
        setSession(createWholeClassMockSession(bank, {
          sessionId: globalThis.crypto?.randomUUID?.() || seed,
          itemCount: Number(count),
          routingPolicy: LITERACY_MOCK_CONTINUOUS_ROUTING,
        }));
      } catch (error) {
        setFeedback({ tone: 'incorrect', text: error.message });
        return;
      }
    }
    setIndex(0); setFeedback(null); setShowAnswer(false);
  }
  function move(offset) {
    stopCueAudio();
    setIndex(value => value + offset); setFeedback(null); setShowAnswer(false);
    requestAnimationFrame(() => stage.current?.querySelector('[data-practice-question-title]')?.focus());
  }
  function handleMockAnswer(answer) {
    try {
      const next = submitWholeClassMockAnswer(session, item, answer);
      setSession(next);
      setIndex(next.run.responses.length);
      setFeedback(null);
    } catch (error) {
      setFeedback({ tone: 'incorrect', text: error.message });
    }
  }
  function settings() { stopCueAudio(); setSession(null); setFeedback(null); setShowAnswer(false); }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen?.();
      else await stage.current?.requestFullscreen?.();
    } catch { /* The complete page remains usable if the browser declines fullscreen. */ }
  }
  if (!cycles && item) return <ClassTestScreen><main className="literacy-mock" data-child-surface="literacy-mock" ref={stage}>
    <div className="literacy-mock-canvas">
      <LiteracyMockHeader onEnd={settings}/>
      {feedback && <p role="alert">{feedback.text}</p>}
      <LiteracyMockQuestion key={item.id} item={item} seed={session.seed} index={index} total={total}
        studentName="Whole class" persistDraft={false} onSubmit={handleMockAnswer}/>
    </div>
  </main></ClassTestScreen>;
  return <TeacherPageShell intent="resources" product="whole-class-practice" className="whole-class-practice" ref={stage}>
    <TeacherPageHeader eyebrow="Teach · Whole class" title={cycles ? 'Cycles · Class practice' : 'Mock MAP · Class test'}
      description={cycles ? "Talk, choose and practise together. No student results are recorded." : "Display the pupil assessment on one screen and enter the class’s agreed answer."}>
      <button type="button" className="lp-button" onClick={onExit}>Back to Teach</button>
      {isFullscreen && !item && <button type="button" className="lp-button" onClick={fullscreen}>Exit full screen</button>}
    </TeacherPageHeader>
    {!session ? <section className="whole-class-setup" aria-label="Class practice settings">
      {cycles ? <><label>Cycle<select value={cycleId} onChange={event => {
        if (longVowels || selectedActivity === SUPPLEMENTAL_SPELLINGS || longVowelCycle(elSkillsBlockCycles.find(item => item.id === event.target.value)?.cycleNumber)) setActivity('');
        setCycleId(event.target.value);
      }}>
        {teacherCycleOptions().map(cycle => <option key={cycle.id} value={cycle.id}>{cycle.label}</option>)}</select></label>
        <label>Activity<select value={selectedActivity} onChange={event => setActivity(event.target.value)}>
          {longVowels && <option value={LONG_VOWEL_SPELLINGS}>{extension?.cycleTitle || 'Long vowel spellings'}</option>}
          {extension && <option value={SUPPLEMENTAL_SPELLINGS}>Additional spellings</option>}
          <option value="all">{longVowels ? 'Mixed review activities' : 'Mixed activities'}</option>
          {WHOLE_CLASS_CYCLE_ACTIVITIES.map(([id,label]) => <option key={id} value={id}>{longVowels ? `${label} (review)` : label}</option>)}</select></label></>
        : <p>Start the same eight-area adaptive test used on pupil devices. The test starts at Starter and adjusts across areas as the class answers.</p>}
      <label>Questions<select value={count} onChange={event => setCount(event.target.value)}>{(cycles ? [12,24] : LITERACY_MOCK_SHORT_ITEM_COUNTS).map(value => <option key={value} value={value}>{cycles ? '' : 'Up to '}{value} questions</option>)}{cycles && <option value="all">All available questions</option>}</select></label>
      {feedback && <p role="alert">{feedback.text}</p>}
      {load === 'loading' && <p role="status">Loading practice questions…</p>}
      {load === 'failed' && <p role="alert">Questions could not load. Reload Teach, then open class practice again. <button type="button" onClick={() => window.location.reload()}>Reload Teach</button></p>}
      <button type="button" className="lp-button lp-button-primary" disabled={load !== 'ready'} onClick={start}>{cycles ? 'Start class practice' : 'Start class test'}</button>
    </section> : !item ? <section className="whole-class-empty" role="status"><p>{cycles ? 'End of these questions.' : 'Class test finished.'}</p>
      <button type="button" className="lp-button" onClick={settings}>{cycles ? 'Choose practice' : 'Test settings'}</button></section> : <>
      <div className="whole-class-controls"><h3 tabIndex={-1} data-practice-question-title>{longVowels && selectedActivity !== LONG_VOWEL_SPELLINGS ? 'Review' : 'Practice'} question {index + 1} of {total}</h3>
        <button type="button" className="lp-button" onClick={settings}>Change practice</button>
        <button type="button" className="lp-button" aria-pressed={isFullscreen} onClick={fullscreen}>{isFullscreen ? 'Exit full screen' : 'Full screen'}</button></div>
      <div className="whole-class-question" key={`${session.seed}:${index}`}>
        {[LONG_VOWEL_SPELLINGS, SUPPLEMENTAL_SPELLINGS].includes(item.mechanicId)
          ? <SpellingClassQuestion round={item} onFeedback={setFeedback} showAnswer={showAnswer} onHideAnswer={() => setShowAnswer(false)}/>
          : <CycleClassQuestion round={item} onFeedback={setFeedback} showAnswer={showAnswer} onHideAnswer={() => setShowAnswer(false)}/>}
      </div>
      {feedback && <p className={`whole-class-feedback is-${feedback.tone}`} role="status">{feedback.tone === 'correct' ? '✓ ' : '↻ '}{feedback.text}</p>}
      <nav className="whole-class-navigation" aria-label="Practice questions"><button type="button" className="lp-button" disabled={index === 0} onClick={() => move(-1)}>Previous question</button>
        <button type="button" className="lp-button" onClick={() => setShowAnswer(value => !value)}>{showAnswer ? 'Hide answer' : 'Show answer'}</button>
        <button type="button" className="lp-button lp-button-primary" onClick={() => move(1)}>Next question</button></nav>
    </>}
  </TeacherPageShell>;
}
