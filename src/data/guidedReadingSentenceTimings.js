// Sentence intervals in seconds on the approved page recording, measured with offline
// word timestamps and checked against decoded speech and pauses. The integrity test
// binds every entry to the current book text and audio bytes.
export const GUIDED_READING_SENTENCE_TIMINGS = {
  "small-steps-01": {
    1: {
      text: "I am a cat.",
      audioPath: "/audio/production/en-US/guided_page/i-am-a-cat-655a006014.mp3",
      audioSha256: "12f48abcbc5053f84de17f4f4a86eadf7c0ff2322d3182b928a83af3f2a31b25",
      intervals: [[0.6, 1.25]]
    },
    2: {
      text: "Sam is on the mat.",
      audioPath: "/audio/production/en-US/guided_page/sam-is-on-the-mat-e0d6c762c1.mp3",
      audioSha256: "3126114281c75cd60b7e6657a0d925187cb6cdbd4ce1dbe9dd71a816cbf3a599",
      intervals: [[0, 1.29]]
    },
    3: {
      text: "Can I fit on the mat?",
      audioPath: "/audio/production/en-US/guided_page/can-i-fit-on-the-mat-d83f0b1514.mp3",
      audioSha256: "9aaa5fa0845c18693a33652e0a36dc08181990b02f3ffd177914f5298109f106",
      intervals: [[0, 1.12]]
    },
    4: {
      text: "I sit. I do not fit.",
      audioPath: "/audio/production/en-US/guided_page/i-sit-i-do-not-fit-ad3a4c3323.mp3",
      audioSha256: "e8b222d889fb805602562fb2f66a98733efd663da76df7e63820b2030fda3579",
      intervals: [[0, 0.55], [0.89, 1.59]]
    },
    5: {
      text: "Sam is big.\nI sit on Sam.",
      audioPath: "/audio/production/en-US/guided_page/sam-is-big-i-sit-on-sam-7ceb7d9483.mp3",
      audioSha256: "750a619ac6e0de62b72508e90ad349c34398d874305bc2c605a653ad6be5cccf",
      intervals: [[0, 0.99], [1.43, 2.69]]
    },
    6: {
      text: "I fit!",
      audioPath: "/audio/production/en-US/guided_page/i-fit-fe5594372e.mp3",
      audioSha256: "8e71fe2688bdd2ed90dab2784a5e03402d0c1fa82a1c49a0268668d586f140f7",
      intervals: [[0.05, 0.63]]
    },
  },
  "next-steps-10": {
    1: {
      text: "I get a box.\nIt is a den for the cat.",
      audioPath: "/audio/production/en-US/guided_page/i-get-a-box-it-is-a-den-for-the-cat-f157b603e0.mp3",
      audioSha256: "4eca2a31ec651593d5794d50a52983d91e5b09670417565d677b30fa51a43c95",
      intervals: [[0.66, 1.64], [1.87, 3.38]]
    },
    2: {
      text: "Dot and I get a rag.",
      audioPath: "/audio/production/en-US/guided_page/dot-and-i-get-a-rag-b6f752b7be.mp3",
      audioSha256: "dac6dd651542a7127c48c46fd6319222b444cfd5c11ee86e29816fd73c009c7d",
      intervals: [[0, 1.0]]
    },
    3: {
      text: "The rag is on the box.\nIt is on the cat!",
      audioPath: "/audio/production/en-US/guided_page/the-rag-is-on-the-box-it-is-on-the-cat-b0f057a280.mp3",
      audioSha256: "85a1423e73a180f06559d670cf96f2113ba9a9f4a56a2507852d5969263bbed6",
      intervals: [[0.38, 1.62], [2.03, 2.78]]
    },
    4: {
      text: "I tug at the rag.\nThe rag is on Dot!",
      audioPath: "/audio/production/en-US/guided_page/i-tug-at-the-rag-the-rag-is-on-dot-b32660f3c3.mp3",
      audioSha256: "132c033b0a762ebe1eca1c5d061d773dc9d5f790f94546c440555a833d6ccab7",
      intervals: [[0, 0.98], [1.41, 2.61]]
    },
    5: {
      text: "I get a peg for the rag.",
      audioPath: "/audio/production/en-US/guided_page/i-get-a-peg-for-the-rag-5f6fe9d4f5.mp3",
      audioSha256: "da588da62a3c760176de525588fb782e568c882e8aa83fc2f0c7eb16c3d8d761",
      intervals: [[0.65, 1.92]]
    },
    6: {
      text: "I peg the rag to the box.",
      audioPath: "/audio/production/en-US/guided_page/i-peg-the-rag-to-the-box-6bc7266cd8.mp3",
      audioSha256: "36fa676b82441d4ae2ef9bbd1ba3e8a168d98bb983c24f09ecbeb9dae74e3120",
      intervals: [[0.35, 1.9]]
    },
    7: {
      text: "The rag is up.\nThe cat can get in.",
      audioPath: "/audio/production/en-US/guided_page/the-rag-is-up-the-cat-can-get-in-11a0136fdb.mp3",
      audioSha256: "7207fad43fcf731f06f3a3832749054aa51ddce61e79c84332986ee22265a9ef",
      intervals: [[0, 1.12], [1.54, 2.76]]
    },
    8: {
      text: "The cat is in the den.\nDot and I can pet it.",
      audioPath: "/audio/production/en-US/guided_page/the-cat-is-in-the-den-dot-and-i-can-pet-it-d7ba563fc2.mp3",
      audioSha256: "a7dd66f49ec6fda3066a7770271026e52cc15713773f640a3dcc67c33abfdc25",
      intervals: [[0.74, 2.05], [2.45, 3.66]]
    },
  },
  "small-steps-02": {
    1: {
      text: "Mud is on the rug.",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-the-rug-f32b6e866d.mp3",
      audioSha256: "57a4e2264eef84ec6fae14262904dda04a9b223dbc45568d24998f6cece4a826",
      intervals: [[0, 1.25]]
    },
    2: {
      text: "I rub the rug.",
      audioPath: "/audio/production/en-US/guided_page/i-rub-the-rug-c5f2f9e4cc.mp3",
      audioSha256: "bdd610c342ddc9629a335d8a33b0ffe7c00d896b8147fec61e9dea33eb0549c5",
      intervals: [[0.62, 1.6]]
    },
    3: {
      text: "Mud is on my rag.",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-my-rag-89d98688e6.mp3",
      audioSha256: "52b0dcfa91411ef9568ca339cadb681e3a28b4ead808a6a30791247e6ad40193",
      intervals: [[0, 1.2]]
    },
    4: {
      text: "I rub.\nMud is on my rug!",
      audioPath: "/audio/production/en-US/guided_page/i-rub-mud-is-on-my-rug-64b9c9ac42.mp3",
      audioSha256: "bdb8c4b947a38e8533cefe5bdc82228b5321b1cd737a09ac82d1128ab6f7ac8f",
      intervals: [[0, 0.62], [1.15, 2.48]]
    },
    5: {
      text: "I rub my rag in a tub.",
      audioPath: "/audio/production/en-US/guided_page/i-rub-my-rag-in-a-tub-4e716d64a3.mp3",
      audioSha256: "ff8d1c2f34508cf8fed83301389dda5be4d809003e53059b1a1d33721760d97f",
      intervals: [[0.65, 2.22]]
    },
    6: {
      text: "No mud on my rag.\nI rub the rug.",
      audioPath: "/audio/production/en-US/guided_page/no-mud-on-my-rag-i-rub-the-rug-fd19622029.mp3",
      audioSha256: "f5b23b546343b56bcf59f4ca7795bf24288bb3a47652a89a1951eff907122478",
      intervals: [[0, 1.4], [1.91, 2.76]]
    },
    7: {
      text: "No mud on the rug!",
      audioPath: "/audio/production/en-US/guided_page/no-mud-on-the-rug-0d95b917ab.mp3",
      audioSha256: "bd67985141eef4c7fb28af8ffc50824bf1eddbeb4543d32f0a5e459f0c2c3ecd",
      intervals: [[0, 0.95]]
    },
    8: {
      text: "Mud is on my hat!",
      audioPath: "/audio/production/en-US/guided_page/mud-is-on-my-hat-18708c5a1f.mp3",
      audioSha256: "23cd016466c42b6cca5dcba2965444b0dd31f9a6ec49557a5a50b3361ba3a938",
      intervals: [[0, 1.19]]
    },
  },
};
