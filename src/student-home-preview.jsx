import { createRoot } from "react-dom/client";

import "./styles/fonts.js";
import "./index.css";
import "./App.css";
import "./styles/student-vibrant.css";
import "./styles/comic-theme.css";
import "./styles/hollow.css";
import "./styles/home-sage.css";
import "./styles/sage-subpages.css";
import "./styles/sage-soft.generated.css";
import "./styles/sage-form.css";
// The kids-side redesign layers, in the same order main.jsx loads them. The
// home page renders inside the glass shell now, so a preview without these is
// a preview of a different page.
import "./styles/kids-glass.css";
import "./styles/kids-home.css";
import "./styles/ui-quality-pass.css";
import { StudentHomePage } from "./components/StudentHomePage.jsx";
import {
  COMPANIONS,
  loadStudentProfile,
  saveStudentProfile,
  setCompanion
} from "./utils/studentProfile.js";
import { createCampaignPreviewProgress } from './features/soundSeekers/preview/campaignPreview.js';
import { campaignStorageKey } from './features/soundSeekers/v3/campaignStorage.js';
import { localProgressStorageKey } from "./utils/progressKeys.js";
import { markMissionDone } from "./utils/dailyMission.js";

const PREVIEW_SCOPE = "student-home-preview";
const PREVIEW_PARAMS = new URLSearchParams(window.location.search);
const PREVIEW_SCENARIO = PREVIEW_PARAMS.get("scenario");

if (PREVIEW_SCENARIO !== "profile-pending") setCompanion(PREVIEW_SCOPE, COMPANIONS[0].id);

if (PREVIEW_SCENARIO === "reduced-choice") {
  saveStudentProfile(PREVIEW_SCOPE, {
    ...loadStudentProfile(PREVIEW_SCOPE),
    reducedChoiceMode: true,
    reducedChoiceModeAt: "2026-07-24T13:30:00.000Z",
    reducedChoiceModeBy: "teacher-preview"
  });
}

if (["continuation", "card-states"].includes(PREVIEW_SCENARIO)) {
  const now = new Date();
  const day = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
  window.localStorage.setItem(
    localProgressStorageKey("daily_mission", PREVIEW_SCOPE),
    JSON.stringify({
      day,
      done: { quest: true, book: true, game: true },
      streak: 1,
      lastCompletedDay: day,
      shieldWeek: "",
      celebratedDay: day,
      celebratedSteps: ["quest", "book", "game"]
    })
  );
  window.localStorage.setItem(campaignStorageKey(PREVIEW_SCOPE), JSON.stringify(createCampaignPreviewProgress('meadow-04')));

}

if (PREVIEW_SCENARIO === "card-states") {
  window.localStorage.setItem(
    localProgressStorageKey("phonics_quest", PREVIEW_SCOPE),
    JSON.stringify({
      assignment: {
        targets: ["m", "s"],
        note: "Teacher practice"
      },
      trail: {
        stopsDone: Array.from({ length: 38 }, (_, index) => `s${index + 1}`)
      }
    })
  );
  window.localStorage.setItem(
    localProgressStorageKey("el_quest", PREVIEW_SCOPE),
    JSON.stringify({
      schemaVersion: 2, progressEpoch: 2,
      cycles: {
        "cycle-1": { stars: 3 },
        "cycle-2": { stations: { first: true } }
      }
    })
  );
  window.localStorage.setItem(
    localProgressStorageKey("guided_reading", PREVIEW_SCOPE),
    JSON.stringify({
      book1: { completed: true },
      book2: {
        completedPages: 3,
        lastReadAt: "2026-07-24T08:00:00.000Z",
        readCount: 1
      }
    })
  );
}

window.__completeStudentHomeMissionStep = kind => {
  markMissionDone(PREVIEW_SCOPE, kind);
};

export function StudentHomePreview() {
  function openDestination(destination) {
    document.documentElement.dataset.studentDestination = destination;
    if (destination === "my-hollow") {
      document.documentElement.dataset.hollowOpened = "true";
    }
  }

  return (
    <div className="app student-mode-app lp-skin-sage">
      <StudentHomePage
        onOpenSkillsPractice={() => openDestination("skills-practice")}
        studentName="Aaron"
        progressScopeKey={PREVIEW_SCOPE}
        confirmedTransferPlacement={PREVIEW_SCENARIO === "transfer"
          ? { microphase: "late_partial", anchorCycle: 26 }
          : null}
        onOpenPhonicsLearn={() => openDestination("phonics-learning")}
        onOpenWords={() => openDestination("word-workshop")}
        onOpenArcade={() => openDestination("arcade")}
        onOpenSkillsBlockQuest={() => openDestination("adventure-map")}
        onOpenSoundSeekers={() => openDestination("sound-seekers")}
        onOpenStoryQuests={() => openDestination("story-quests")}
        onOpenGuidedReading={() => openDestination("reading-library")}
        onOpenRewards={() => openDestination("my-hollow")}
        speakText={text => {
          document.documentElement.dataset.studentGuideSpoken = text;
        }}
        studentGuideEnabled={PREVIEW_SCENARIO === "onboarding"}
        studentGuideAutoEnabled={PREVIEW_SCENARIO === "onboarding"}
        studentGuideRequested={PREVIEW_PARAMS.get("guide") === "requested"}
        studentGuideVisitKey={PREVIEW_PARAMS.get("login") || "preview-login-1"}
        onLogout={() => openDestination("logout")}
      />
    </div>
  );
}

const rootElement = document.getElementById("root");
const root = import.meta.hot?.data.root || createRoot(rootElement);
root.render(<StudentHomePreview />);

if (import.meta.hot) {
  import.meta.hot.dispose(data => {
    data.root = root;
  });
}
