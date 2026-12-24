import { skillTree } from "../skillTree.js";

function safe(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// Print only authored teaching copy and target cards. No class, group,
// learner names or teacher-entered notes enter the print document.
export function groupCueSheet(skillId, example, book, date) {
  const skill = skillTree.find(row => row.id === skillId);
  if (!skill || !example) return "";
  return [
    '<!doctype html><html lang="en"><meta charset="utf-8"><title>Five minutes together</title><style>',
    '@page{size:A4 portrait;margin:17mm}*{box-sizing:border-box}body{margin:0;color:#18263e;font:14pt/1.45 Arial,sans-serif}small{font-weight:bold;letter-spacing:1px}h1{font-size:24pt;line-height:1.15;margin:4mm 0}h2{font-size:15pt;margin:6mm 0 1mm}p{margin:0}section{display:grid;grid-template-columns:1fr 1fr}article{border:1px dashed #546680;height:31mm;display:grid;place-items:center;font-size:24pt;overflow-wrap:anywhere;text-align:center}footer{border-top:1px solid;margin-top:8mm;padding-top:3mm;font-size:11pt}</style><body>',
    '<small>LITERACY GUIDE &nbsp; / &nbsp; FIVE MINUTES TOGETHER</small><h1>',safe(skill.label),'</h1>',
    '<h2>1 minute · Show</h2><p>Take the first card. Think aloud as you model just one example.</p>',
    '<h2>3 minutes · Practise together</h2><p>', safe(example.activity), '</p>',
    book ? '<p>Read together · <b>' + safe(book.title) + '</b> · page ' + safe(book.page) + ' · ' + safe(book.level) + '</p>' : '',
    '<h2>1 minute · Take turns</h2><p>Give each child a turn with a new example. Listen before helping. Jot down the prompt that helped.</p>',
    '<h2>Cut apart · Teaching cards</h2><section>', ...example.cards.map(word => '<article>' + safe(word) + '</article>'), '</section>',
    '<footer>Independent check · ',safe(date),' · Use a fresh Skills check without prompts. Keep these practice cards out of sight.</footer></body></html>'
  ].join("");
}
