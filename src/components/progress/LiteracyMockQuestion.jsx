import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowCounterClockwise, SpeakerHigh, Hand } from '@phosphor-icons/react';
import { mockChoices } from '../../utils/literacyMockPlanner.js';
import { useMockAudio } from '../../hooks/useMockAudio.js';
import { mockResponseValue, mockResponseComplete, mockConstructionLength } from '../../utils/literacyMockResponse.js';
import { LiteracyMockSpelling } from './LiteracyMockSpelling.jsx';
import { LiteracyMockImage } from './LiteracyMockImage.jsx';
import { readAssessmentDraft, writeAssessmentDraft } from '../../utils/assessmentDraftStorage.js';
import { AssessmentTextFeature } from '../assessment/AssessmentTextFeature.jsx';
import { LiteracyMockPassage } from './LiteracyMockPassage.jsx';
import { literacyMockNarrationCues, literacyMockLetterReference, literacyMockReadingInstructionPath } from '../../utils/literacyMockNarration.js';

export function LiteracyMockQuestion({ item, seed, index, total, studentName, studentId, disabled = false, onSubmit, demonstration = false, demonstrationMessage = '', onRetryExample, onCloseExample, exposure = {}, onPresented, onHelpRequest, helpRequest, helpPending = false, onMechanicReminder, legacyHelpEnabled = false, blockPendingHelp = false, resolveMedia, persistDraft = true, includeLayoutInstruction = true }) {
  const question = useRef(null);
  useEffect(() => { question.current?.focus({ preventScroll: true }); }, [item.id]);
  const choices = useMemo(() => mockChoices(item, seed), [item, seed]);
  const letterReference = literacyMockLetterReference(item);
  const showPassage = Boolean(!letterReference && item.passage && item.displayPassageDuringResponse && item.format !== 'select_text');
  const listeningPassage = !showPassage && item.modality === 'listening'
    && item.requiredAudioCues.some(cue => cue.role === 'passage');
  const [playLayoutInstruction] = useState(includeLayoutInstruction);
  const readingInstructionPath = literacyMockReadingInstructionPath(item);
  const audioCues = useMemo(() => literacyMockNarrationCues(item, choices, { includeLayoutInstruction: playLayoutInstruction }), [item, choices, playLayoutInstruction]);
  const draftKey = `lp-mock-selection:${seed}:${item.id}`;
  const [draft] = useState(() => {
    try {
      const value = !persistDraft ? null : JSON.parse(readAssessmentDraft(draftKey, studentId) || 'null');
      if (Array.isArray(value?.selection) && (item.alphabetSpelling ? value.selection.length <= 64 && value.selection.every(letter => /^[a-z]$/.test(letter)) : value.selection.every(id => !id || item.choices.some(choice => choice.id === id)))) return value;
    } catch { /* A missing draft starts a fresh uncommitted answer. */ }
    return { selection: [], knownFamiliar: exposure.knownFamiliar ?? null };
  });
  const [knownFamiliar] = useState(draft.knownFamiliar ?? null);
  const [recordPresentation] = useState(() => onPresented);
  useEffect(() => { recordPresentation?.(); }, [recordPresentation]);
  const [selection, setSelection] = useState(draft.selection);
  const [checkedExample, setCheckedExample] = useState(null);
  // Preserve any already-recorded legacy help flag. V3 assistance is resolved
  // by the teacher and overlaid by the server, never inferred from a request.
  const [legacySupportUsed, setLegacySupportUsed] = useState(draft.supportUsed === true);
  const [picked, setPicked] = useState('');
  const [images, setImages] = useState({});
  const [startedAt] = useState(() => Date.now());
  const audio = useMockAudio(audioCues, !disabled, resolveMedia);
  const play = audio.play;
  useEffect(() => { const timer = setTimeout(() => void play(), 0); return () => clearTimeout(timer); }, [play]);
  useEffect(() => {
    if (!persistDraft) return;
    try { writeAssessmentDraft(draftKey, JSON.stringify({ selection, knownFamiliar, supportUsed: legacySupportUsed }), studentId); } catch { /* The answer is not committed until Next. */ }
  }, [draftKey, selection, knownFamiliar, legacySupportUsed, studentId, persistDraft]);
  const constructionLength = useMemo(() => mockConstructionLength(item), [item]);
  const mediaFailed = item.requiredAudioPaths.some(path => audio.delivery[path] === 'failed') || Object.values(images).includes('failed');
  const ready = item.requiredAudioPaths.every(path => audio.delivery[path] === 'completed')
    && item.requiredImagePaths.every(path => images[path] === 'completed');
  const picture = (src, alt, role = 'choice') => <LiteracyMockImage src={src} mediaSource={resolveMedia?.(src)} alt={alt || ''} role={role} onLoad={() => setImages(value => ({ ...value, [src]: 'completed' }))} onError={() => setImages(value => ({ ...value, [src]: 'failed' }))}/>;
  function choose(id) {
    if (disabled) return;
    if (item.format === 'multi_select') setSelection(value => value.includes(id) ? value.filter(x => x !== id) : item.selectAllThatApply || value.length < item.selectCount ? [...value, id] : value);
    else if (letterReference || ['match', 'order', 'build_word'].includes(item.format)) setPicked(value => value === id ? '' : id);
    else setSelection([id]);
  }
  function place(slot, id = picked) {
    if (!id || disabled || !choices.some(choice => choice.id === id)) return;
    setSelection(previous => {
      const length = letterReference ? 1 : item.format === 'match' ? item.matchTargets.length : constructionLength;
      const next = Array.from({ length }, (_, i) => previous[i] === id ? '' : previous[i] || '');
      next[slot] = id; return next;
    }); setPicked('');
  }
  function drop(event, slot) {
    if (disabled) return;
    event.preventDefault(); const id = event.dataTransfer.getData('text/plain');
    if (!choices.some(choice => choice.id === id)) return;
    place(slot, id);
  }
  // Native drag-and-drop covers mouse input. Short touch taps remain the
  // two-step pickup/place interaction, while a finger drag lands directly.
  const touch = useRef(null);
  const suppressClick = useRef(false);
  const [dragPoint, setDragPoint] = useState(null);
  function beginTouch(event, id) {
    if (disabled || !id || event.pointerType === 'mouse' || !event.isPrimary) return;
    suppressClick.current = false;
    touch.current = { id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveTouch(event) {
    const drag = touch.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    drag.moved = true;
    setPicked(drag.id);
    setDragPoint({ x: event.clientX, y: event.clientY });
  }
  function endTouch(event, cancelled = false) {
    const drag = touch.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    touch.current = null;
    setDragPoint(null);
    if (!drag.moved) return;
    suppressClick.current = true;
    setPicked('');
    if (cancelled) return;
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-mock-slot]');
    if (slot && event.currentTarget.contains(slot)) place(Number(slot.dataset.mockSlot), drag.id);
  }
  const canType = item.format === 'build_word' && choices.every(choice => /^[a-z]$/i.test(choice.label));
  function typeLetter(event) {
    if (!canType || disabled || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    const slot = event.target.closest('[data-mock-slot]');
    if (!slot) return;
    const position = Number(slot.dataset.mockSlot);
    if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault();
      const index = event.key === 'Backspace' && !selection[position] ? Math.max(0, position - 1) : position;
      setSelection(value => value.map((id, i) => i === index ? '' : id));
      slot.parentElement.children[index]?.focus();
      setPicked('');
      return;
    }
    if (!/^[a-z]$/i.test(event.key)) return;
    const choice = choices.find(candidate => candidate.label.toLowerCase() === event.key.toLowerCase()
      && (selection[position] === candidate.id || !selection.includes(candidate.id)));
    if (!choice) return;
    event.preventDefault();
    place(position, choice.id);
    slot.parentElement.children[Math.min(position + 1, constructionLength - 1)]?.focus();
  }
  function activateSlot(slot) {
    if (disabled) return;
    if (picked) place(slot);
    else setSelection(value => value.map((id, i) => i === slot ? '' : id));
  }
  function submit(responseStatus = 'answered') {
    if (disabled || blockPendingHelp && helpRequest?.status === 'pending' || (responseStatus === 'answered' && (!ready || mediaFailed || !mockResponseComplete(item, selection)))) return;
    audio.stop();
    if (demonstration) setCheckedExample(selection);
    onSubmit({ questionId: item.id, selected: responseStatus === 'answered' ? mockResponseValue(item, selection) : null,
      responseStatus, audioDelivery: Object.fromEntries(Object.entries(audio.delivery).filter(([path]) => path !== readingInstructionPath || item.requiredAudioPaths.includes(path))), supportUsed: legacySupportUsed, responseTimeMs: Math.min(7200000, Date.now() - startedAt), knownFamiliar,
      ...(responseStatus === 'media_failed' ? { failedMediaPaths: [...new Set([
        ...Object.keys(audio.delivery).filter(path => item.requiredAudioPaths.includes(path) && audio.delivery[path] === 'failed'),
        ...Object.keys(images).filter(path => images[path] === 'failed')
      ])] } : {}) });
  }
  const choiceButton = (choice, number) => <div className={`literacy-mock-option${audio.activePath && audio.activePath === choice.audioPath ? ' is-speaking' : ''}`} key={choice.id}>
    <button type="button" className={`literacy-mock-choice${choice.image ? ' has-picture' : item.hideWrittenLabels ? ' is-spoken-choice' : ''}${placement && selection.includes(choice.id) ? ' is-placed' : ''}`} aria-label={item.hideWrittenLabels ? `Answer ${number + 1}` : undefined}
      aria-pressed={placement ? picked === choice.id : selection.includes(choice.id)} disabled={disabled || placement && selection.includes(choice.id)}
      onPointerDown={placement ? event => beginTouch(event, choice.id) : undefined} draggable={Boolean(placement)} onDragStart={event => { event.dataTransfer.setData('text/plain', choice.id); event.dataTransfer.effectAllowed = 'move'; setPicked(choice.id); }} onDragEnd={() => setPicked('')}
      onClick={() => choose(choice.id)}>
      {choice.image && picture(choice.image, choice.imageAlt)}
      {!item.hideWrittenLabels && <span>{choice.label}</span>}
      {item.hideWrittenLabels && !choice.image && <span className="literacy-mock-answer-number">{number + 1}</span>}
      {item.hideWrittenLabels && !choice.image && <span className="literacy-mock-spoken-label" aria-hidden="true">Spoken answer</span>}
    </button>
    {choice.audioPath && <button className="literacy-mock-choice-audio" type="button" disabled={disabled} aria-label={`Hear answer ${number + 1}`} onClick={() => audio.play(item.requiredAudioCues.filter(cue => cue.path === choice.audioPath))}><SpeakerHigh aria-hidden="true"/></button>}
  </div>;
  const constructed = ['order', 'build_word'].includes(item.format);
  const placement = !item.alphabetSpelling && (letterReference || constructed || item.format === 'match');
  const pickedChoice = choices.find(choice => choice.id === picked);
  const modelChoices = (Array.isArray(item.answer) ? item.answer : [item.answer]).map(id => item.choices.find(choice => choice.id === id)).filter(Boolean);
  return <>
    <section ref={question} tabIndex={-1} className={`literacy-mock-question question-${item.format}${item.alphabetSpelling ? ' has-alphabet' : ''}${showPassage ? ' has-passage' : ''}${letterReference ? ' has-letter-reference' : ''}${item.image && !demonstration ? ' has-stimulus' : ''}${demonstration ? ' is-demonstration' : ''}${picked ? ' is-carrying' : ''}`} aria-label={`Question ${index + 1}`} onPointerMove={moveTouch} onPointerUp={endTouch} onPointerCancel={event => endTouch(event, true)}
      onPointerDownCapture={() => { suppressClick.current = false; }}
      onClickCapture={event => { if (suppressClick.current) { suppressClick.current = false; event.preventDefault(); event.stopPropagation(); } }}
      onKeyDown={event => { suppressClick.current = false; if (event.key === 'Escape') setPicked(''); else typeLetter(event); }}>
      {demonstration && <aside className="literacy-mock-demonstration" aria-label="Worked example">
        <strong>Button practice · copy the example</strong>
        <div className="literacy-mock-model">{item.format === 'build_word' ? <span>{item.answer}</span> : modelChoices.map((choice, n) => <span key={choice.id}>
          {item.format === 'match' && <>{item.matchTargets[n]?.label} → </>}
          {choice.image ? <LiteracyMockImage src={choice.image} alt={choice.imageAlt || choice.label}/> : choice.label}
          {item.format === 'order' && n < modelChoices.length - 1 && ' → '}
        </span>)}</div>
        {item.image && <div className="literacy-mock-stimulus">{picture(item.image, item.imageAlt, 'stimulus')}</div>}
        <p>{item.alphabetSpelling ? 'Tap the letters or type the word.' : 'Try this answer.'} This practice does not count.</p>
        {onCloseExample && <button type="button" className="literacy-mock-reminder" disabled={disabled} onClick={onCloseExample}>Back to my question</button>}
        {demonstrationMessage && checkedExample === selection && <p role="status">{demonstrationMessage}</p>}
      </aside>}
      {showPassage && <section className="literacy-mock-reading-text" aria-label="Passage">
        <h2>{item.modality === 'reading' ? 'Read this' : 'The passage'}</h2>
        {item.textFeature ? <AssessmentTextFeature feature={item.textFeature}/>
          : item.domainId === 'print' && item.passage.includes('\n')
            ? <div className="literacy-mock-print-lines"><p className="literacy-mock-passage">{item.passage}</p></div>
            : <LiteracyMockPassage key={item.id} text={item.passage} instruction={item.constructClaim === 'match_competing_contextual_meanings' ? 'Read both uses, then match their meanings.' : undefined}/>}
      </section>}
      <div className="literacy-mock-stem">
        <button type="button" className="literacy-mock-speaker" aria-label={listeningPassage ? "Listen to the passage and question" : "Listen to the question"} disabled={disabled} onClick={() => audio.play()}><SpeakerHigh weight="fill" aria-hidden="true"/></button>
        <div><span className="literacy-mock-region-label">{listeningPassage ? "Listen to the passage" : "Question"}</span><p data-child-instruction>{item.prompt}</p></div>
      </div>
      {item.image && !demonstration && <div className="literacy-mock-stimulus">{picture(item.image, item.imageAlt, 'stimulus')}</div>}
      <div className={`literacy-mock-responses format-${item.format}`} role="group" aria-label="Answer choices" data-child-choices>
        {item.format !== 'select_text' && !item.alphabetSpelling && <p className="literacy-mock-region-label">{item.format === 'multi_select' ? (item.selectAllThatApply ? 'Select all that apply' : `Choose ${item.selectCount} answers`) : placement ? 'Build your answer' : 'Choose your answer'}</p>}
        {onMechanicReminder && <button type="button" className="literacy-mock-reminder" disabled={disabled} onClick={onMechanicReminder}>Practice the buttons</button>}
        {item.format === 'multi_select' && <p className="literacy-mock-selection-count" role="status">{item.selectAllThatApply ? `${selection.length} selected.` : `Choose ${item.selectCount}. ${selection.length} of ${item.selectCount} selected.`}</p>}
        {item.alphabetSpelling ? <LiteracyMockSpelling word={selection.join('')} disabled={disabled} onChange={word => setSelection([...word])}/>
          : item.format === 'select_text' ? <div className="literacy-mock-text-selection-box" role="region" aria-label="Passage"><p className="literacy-mock-region-label">Read this</p><p className="literacy-mock-text-selection">{[...item.choices].sort((a, b) => a.tokenIndex - b.tokenIndex).map(choice => <button type="button" key={choice.id} aria-pressed={selection.includes(choice.id)} disabled={disabled} onClick={() => choose(choice.id)}>{choice.label}</button>)}</p></div> : <>
          {letterReference && <>
            <p className="literacy-mock-mechanic">Choose the matching letter. Then choose the blank.</p>
            <section className="literacy-mock-letter-reference" aria-label="Letter to match"><span className="literacy-mock-reference-glyph">{item.passage}</span>
              <button type="button" disabled={disabled} className="literacy-mock-slot" data-mock-slot={0} aria-label={`Space 1 for ${item.passage}${selection[0] ? `: ${choices.find(choice => choice.id === selection[0])?.label}` : ', empty'}`} onClick={() => activateSlot(0)} onDragOver={event => event.preventDefault()} onDrop={event => drop(event,0)}>{selection[0] ? choices.find(choice => choice.id === selection[0])?.label : <span className="literacy-mock-drop-label" aria-hidden="true">Place here</span>}</button>
            </section>
          </>}
          {item.format === 'match' && <>
            <p className="literacy-mock-mechanic">Choose a tile. Then choose its box. You can also drag it.</p>
            <div className="literacy-mock-match-targets">{item.matchTargets.map((target, i) => <div key={target.id || i}>
              <span className="literacy-mock-match-label">{target.image ? picture(target.image, target.label) : target.label}</span>
              <button type="button" disabled={disabled} className="literacy-mock-slot" data-mock-slot={i} aria-label={`Space ${i + 1} for ${target.label}${selection[i] ? `: ${choices.find(x => x.id === selection[i])?.label}` : ', empty'}`}
                onClick={() => activateSlot(i)} onDragOver={event => event.preventDefault()} onDrop={event => drop(event, i)}>
                {selection[i] ? choices.find(x => x.id === selection[i])?.image ? picture(choices.find(x => x.id === selection[i]).image, choices.find(x => x.id === selection[i]).imageAlt) : choices.find(x => x.id === selection[i])?.label : <span className="literacy-mock-drop-label" aria-hidden="true">Place here</span>}
              </button></div>)}</div>
          </>}
          {constructed && <>
            <p className="literacy-mock-mechanic">{canType ? 'Drag a letter to each space, or tap a letter and then a space. You can also type in the spaces.' : 'Drag a tile to its space, or tap a tile and then a space.'}</p>
            <div className="literacy-mock-construction" role="group" aria-label="Your answer">
              {Array.from({ length: constructionLength }, (_, i) => { const id = selection[i]; return <button key={i} type="button" className="literacy-mock-slot" data-mock-slot={i} disabled={disabled} onPointerDown={event => beginTouch(event, id)} draggable={Boolean(id)} onDragStart={event => { event.dataTransfer.setData('text/plain', id); event.dataTransfer.effectAllowed = 'move'; setPicked(id); }} onDragEnd={() => setPicked('')}
                onDragOver={event => event.preventDefault()} onDrop={event => drop(event, i)} onClick={() => activateSlot(i)} aria-label={`Space ${i + 1}${id ? `: ${choices.find(x => x.id === id)?.label}` : ', empty'}`}>{id ? choices.find(x => x.id === id)?.label : <span className="literacy-mock-drop-label" aria-hidden="true">Place here</span>}</button>; })}
            </div>
          </>}
          {placement && <p className="literacy-mock-pickup-status" role="status">{pickedChoice ? `${pickedChoice.label} selected. Choose a box.` : item.format === 'match' && mockResponseComplete(item, selection) ? 'Choose a filled box to change it.' : 'Choose a tile below.'}</p>}
          <div className="literacy-mock-choice-bank" role={placement ? 'group' : undefined} aria-label={placement ? 'Tiles to place' : undefined}>{choices.map(choiceButton)}</div>
        </>}
      </div>
      {dragPoint && pickedChoice && <span className="literacy-mock-drag-preview" aria-hidden="true" style={{ left: dragPoint.x, top: dragPoint.y }}>
        {pickedChoice.image ? <LiteracyMockImage src={pickedChoice.image} mediaSource={resolveMedia?.(pickedChoice.image)} alt="" role="choice"/> : pickedChoice.label}
      </span>}
      <div className="literacy-mock-access" aria-live="polite">
        {audio.blocked && <p role="status">Tap the speaker to listen.</p>}
        {mediaFailed && onRetryExample ? <>
          <p>A picture or recording did not load.</p>
          <button type="button" className="literacy-mock-reminder" disabled={disabled} onClick={onRetryExample}>Try the example again</button>
        </> : mediaFailed ? <><p>A picture or recording did not load. This question will not count.</p>{item.requiredAudioPaths.some(path=>audio.delivery[path]==='failed') && <button type="button" disabled={disabled || audio.speaking} onClick={()=>audio.play()}>Try sound again</button>}<button type="button" disabled={disabled || blockPendingHelp && helpRequest?.status === 'pending'} onClick={() => submit('media_failed')}>Go to another question</button></> : !ready && !audio.blocked ? <p>{audio.speaking ? 'Listen…' : listeningPassage ? 'Listen to the passage and question before Next.' : 'Listen to the whole question before Next.'}</p> : null}
        {helpRequest?.status === 'pending' && <p>{helpRequest.localOnly ? 'Ask your teacher for help.' : 'Your teacher has been asked to help.'} <button type="button" disabled={disabled || helpPending} onClick={() => onHelpRequest?.('help_cancelled')}>Cancel request</button></p>}
        {helpRequest?.assistanceType === 'access' && <p>Your teacher helped with the controls.</p>}
        {helpRequest?.assistanceType === 'answer' && <p>Your teacher helped with this answer.</p>}
        {legacyHelpEnabled && legacySupportUsed && <p>Ask your teacher. Your answer will be marked as helped.</p>}
      </div>
    </section>
    <footer className="literacy-mock-footer">
      <button type="button" className="literacy-mock-reset" aria-label="Reset" disabled={disabled || !selection.length} onClick={() => { setSelection([]); setPicked(''); }}><ArrowCounterClockwise aria-hidden="true"/><span>Reset</span></button>
      <span className="literacy-mock-student">{studentName}</span>
      <span className="literacy-mock-test-name">Reading &amp; language</span>
      <span data-child-progress>{demonstration ? `Button practice${total ? ` ${index + 1} of ${total}` : ''}` : `Question ${index + 1}${total ? ` of ${total}` : ''}`}</span>
      {(onHelpRequest || legacyHelpEnabled) && <button type="button" className="literacy-mock-help" disabled={disabled || helpPending || helpRequest?.status === 'pending' || helpRequest?.assistanceType === 'answer' || (legacyHelpEnabled && legacySupportUsed)} aria-label="I need help" onClick={() => onHelpRequest ? onHelpRequest('help_requested') : setLegacySupportUsed(true)}><Hand aria-hidden="true"/></button>}
      <button type="button" className="literacy-mock-next" data-child-primary disabled={disabled || blockPendingHelp && helpRequest?.status === 'pending' || !ready || mediaFailed || !mockResponseComplete(item, selection)} onClick={() => submit()}><ArrowRight weight="bold" aria-hidden="true"/><span>{demonstration ? "Next" : index + 1 === total ? "Finish test" : "Next question"}</span></button>
    </footer>
  </>;
}
