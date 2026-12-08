import { useEffect, useRef, useState } from "react";
import { WATER_FORCES_LESSON as lesson } from "../../../data/waterForcesLesson.js";
import { TeacherPageShell } from "../ui/TeacherPrimitives.jsx";
import "./waterForcesLesson.css";

const worksheet = "/resources/water-forces/draw-and-label.pdf";
const teacherPack = "/resources/water-forces/teacher-pack.pdf";
const objects = lesson.prediction.choices;
const outcomes = ["Float", "Sink"];

function OutcomeChoices({ object, legend, choices, value, onChange }) {
  return (
    <fieldset className="water-forces-choice">
      <legend>{object.label} {legend}</legend>
      {choices.map(choice => (
        <label key={choice}>
          <input
            type="radio"
            name={`${object.id}-${legend}`}
            value={choice}
            checked={value === choice}
            onChange={() => onChange(object.id, choice)}
          />
          {choice}
        </label>
      ))}
    </fieldset>
  );
}

function PredictionActivity({ predictions, onPredict }) {
  return (
    <div className="water-forces-activity">
      <p className="water-forces-question">{lesson.prediction.prompt}</p>
      <p>Look at the dry objects. Choose one prediction for each.</p>
      <p className="water-forces-say">{lesson.prediction.frame}</p>
      <div className="water-forces-choices">
        {objects.map(object => (
          <OutcomeChoices key={object.id} object={object} legend="prediction" choices={outcomes}
            value={predictions[object.id]} onChange={onPredict} />
        ))}
      </div>
      <details className="water-forces-notes">
        <summary>Teaching notes</summary>
        <p>{lesson.prediction.cue}</p>
      </details>
    </div>
  );
}

function RecordObservations({ predictions, results, onObserve }) {
  return (
    <section className="water-forces-activity" aria-labelledby="water-forces-observe">
      <h3 id="water-forces-observe">Test and record</h3>
      <p>{lesson.investigation.steps[0].direction}</p>
      <p>Watch where each object comes to rest. Record what you see.</p>
      <div className="water-forces-choices">
        {objects.map(object => (
          <div key={object.id}>
            <p className="water-forces-prior-prediction">{object.label} prediction<strong>{predictions[object.id]}</strong></p>
            <OutcomeChoices object={object} legend="result" choices={[...outcomes, "Hard to tell"]}
              value={results[object.id]} onChange={onObserve} />
          </div>
        ))}
      </div>
      <p className="water-forces-say">I thought ___. I saw ___.</p>
    </section>
  );
}

function LessonSetup({ onStart }) {
  return (
    <>
      <p className="water-forces-question">{lesson.guidingQuestion}</p>
      <p>{lesson.audience} · {lesson.teachingDuration}</p>
      <button type="button" className="lp-button lp-button-primary" onClick={onStart}>Start lesson</button>
      <div className="water-forces-setup">
        <section>
          <h3>What you need</h3>
          <ul>{lesson.investigation.materials.map(item => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <h3>Before the lesson</h3>
          <ol>{lesson.investigation.prepare.map(item => <li key={item}>{item}</li>)}</ol>
        </section>
      </div>
      <section className="water-forces-word-bank" aria-labelledby="water-forces-vocabulary">
        <h3 id="water-forces-vocabulary">Words to teach</h3>
        <dl>
          {lesson.vocabulary.map(({ word, meaning }) => <div key={word}><dt>{word}</dt><dd>{meaning}</dd></div>)}
        </dl>
      </section>
    </>
  );
}

function Reading({ reading, investigation, isFirst, step, children }) {
  return (
    <div className={`water-forces-reading-grid${isFirst ? " has-prediction" : ""}`}>
      <div>
        <section className="water-forces-passage" aria-label="Read together">
          {reading.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        </section>
        <p className="water-forces-talk"><strong>Talk together</strong> {reading.prompt}</p>
        <details className="water-forces-notes" key={reading.id}>
          <summary>Teaching notes</summary>
          <p><strong>Before reading</strong> {reading.beforeReading}</p>
          <p><strong>{investigation.title}</strong> {investigation.direction}</p>
          <p><strong>What to notice</strong> {investigation.observe}</p>
          <p><strong>Listen for</strong> {reading.listenFor}</p>
          {step === 1 && <p>{lesson.investigation.misconception}</p>}
          {step === 2 && <p>{lesson.investigation.interpretation}</p>}
        </details>
      </div>
      {children}
    </div>
  );
}

function DrawAndLabel() {
  const response = lesson.response;
  return (
    <>
      <div className="water-forces-passage">
        <p>{response.draw}</p>
        {response.label && <p>{response.label}</p>}
        <p className="water-forces-say">{response.sentenceFrame}</p>
      </div>
      <p><strong>Word bank</strong> {response.labelWords.join(" · ")}</p>
      <p><strong>Model a response</strong> {response.model}</p>
      <p><strong>Say it first</strong> {response.talkOption}</p>
      <p>{lesson.cooperativeTalk}</p>
      <details className="water-forces-notes">
        <summary>Extend the lesson</summary>
        <p>{response.extension}</p>
        <h3>In the reading library</h3>
        <ul>{lesson.followOnBooks.map(book => (
          <li key={book.bookId}><strong>{book.title}</strong> {book.reason}</li>
        ))}</ul>
      </details>
    </>
  );
}

export default function WaterForcesLesson({ onExit }) {
  const [step, setStep] = useState(-1);
  const [predictions, setPredictions] = useState({});
  const [results, setResults] = useState({});
  const stepHeading = useRef(null);
  const readings = lesson.readings;
  const isSetup = step === -1;
  const isPrediction = step === 0;
  const readingIndex = step - 1;
  const reading = readings[readingIndex];
  const isDrawing = readingIndex === readings.length;
  const readyForReading = objects.every(object => predictions[object.id]);

  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);

  return (
    <TeacherPageShell className="water-forces-lesson" intent="resources" aria-labelledby="water-forces-heading">
      <header className="water-forces-header">
        <button type="button" className="lp-button lp-button-secondary" onClick={onExit}>Back to Teach</button>
        <h1 id="water-forces-heading">{lesson.title}</h1>
        <div className="water-forces-print">
          <a className="lp-button lp-button-secondary" href={worksheet} target="_blank" rel="noopener">Print pupil sheet</a>
          <a className="lp-button lp-button-secondary" href={teacherPack} target="_blank" rel="noopener">Print teacher pack</a>
        </div>
      </header>
      <div className="water-forces-step">
        {reading && <p className="water-forces-position">Reading {step} of {readings.length}</p>}
        {isDrawing && <p className="water-forces-position">After reading</p>}
        <h2 tabIndex={-1} ref={stepHeading}>
          {isSetup ? "Get ready to teach" : isPrediction ? "Make a prediction" : reading?.title || "Draw and label"}
        </h2>
        {isSetup && <LessonSetup onStart={() => setStep(0)} />}
        {isPrediction && <PredictionActivity predictions={predictions}
          onPredict={(id, choice) => setPredictions(previous => ({ ...previous, [id]: choice }))} />}
        {reading && (
          <Reading reading={reading} investigation={lesson.investigation.steps[readingIndex]} isFirst={readingIndex === 0} step={readingIndex}>
            {readingIndex === 0 && <RecordObservations predictions={predictions} results={results}
              onObserve={(id, choice) => setResults(previous => ({ ...previous, [id]: choice }))} />}
          </Reading>
        )}
        {isDrawing && <DrawAndLabel />}
      </div>
      {!isSetup && (
        <nav className="water-forces-navigation" aria-label="Lesson steps">
          <button type="button" className="lp-button lp-button-secondary" onClick={() => setStep(step - 1)}>Previous</button>
          {isDrawing
            ? <button type="button" className="lp-button lp-button-primary" onClick={onExit}>Finish lesson</button>
            : <button type="button" className="lp-button lp-button-primary" disabled={isPrediction && !readyForReading}
                onClick={() => setStep(step + 1)}>Next</button>}
        </nav>
      )}
    </TeacherPageShell>
  );
}
