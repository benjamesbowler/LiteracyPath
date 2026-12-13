import { secondRead } from "../../data/guidedReadingSecondRead.js";

// A pause for a teacher sharing the full story. An excerpt can omit
// the clue or its payoff and therefore gets no page-specific prompt.
const sharedReadingPrompts = new Map([
  ["small-steps-04", "Pause after page 4. The bun is still hot. What could Dot try next?"],
  ["next-steps-18", "After Dad guesses, ask which bit of red he can see. Turn the page and wait for someone to spot the fin."],
  ["world-discovery-a-04", "Before the bag bites the bun, ask what might happen to Kit’s sock. Compare the two bags in this story and Books for Our Class."],
  ["world-discovery-b-02", "Stop when Zoe puts her hands on her knees. Try her beat together. Who gives the signal in Drums Together?"],
  ["world-discovery-b-11", "Pause on page 6. What has Zoe left for Kit? Give children time to point before the truck rolls."],
  ["level-c-nonfiction-10-frogs", "Look closely at page 8. How many frogs can you spot among the leaves? Which colors help them hide?"]
]);

export default function BookDiscussionPanel({ bookId, discussion, onGoToPage }) {
  if (!discussion) return null;
  const pause = sharedReadingPrompts.get(bookId);
  const reread = secondRead.get(bookId);

  return (
    <details className="guided-reading-discussion">
      <summary>Discuss this book</summary>
      <div className="guided-reading-discussion-content">
        <section aria-labelledby="guided-reading-discussion-oral">
          <span aria-hidden="true" className="guided-reading-discussion-number">1</span>
          <div>
            <strong id="guided-reading-discussion-oral">Ask aloud</strong>
            <p>{discussion.oral.prompt}</p>
            {pause && <p className="guided-reading-discussion-note"><strong>While reading</strong> {pause}</p>}
            <p className="guided-reading-discussion-note">
              <strong>Listen for:</strong> {discussion.oral.listenFor}
            </p>
          </div>
        </section>
        {discussion.displayPage > 0 && <section aria-labelledby="guided-reading-discussion-visual">
          <span aria-hidden="true" className="guided-reading-discussion-number">2</span>
          <div>
            <strong id="guided-reading-discussion-visual">Ask about the picture</strong>
            <p>{discussion.visual.prompt}</p>
            <p className="guided-reading-discussion-note">
              <strong>Look for:</strong> {discussion.visual.lookFor}
            </p>
            <button
              className="lp-button lp-button-secondary"
              onClick={() => onGoToPage?.(discussion.visual.page)}
              type="button"
            >
              Look again at page {discussion.displayPage}
            </button>
          </div>
        </section>}
        {reread && <section aria-labelledby="guided-reading-second-read">
          <span aria-hidden="true" className="guided-reading-discussion-number">3</span>
          <div>
            <strong id="guided-reading-second-read">On a second reading</strong>
            <p>{reread.ask}</p>
            <p className="guided-reading-discussion-note">{reread.listen}</p>
            <button type="button" className="lp-button lp-button-secondary" onClick={() => onGoToPage?.(reread.page)}>
              Find the clue on page {reread.page}
            </button>
            <p><strong>After reading <i>{reread.pairTitle}</i></strong></p>
            <p>{reread.compare}</p>
          </div>
        </section>}
      </div>
    </details>
  );
}
