// Written by demo/build.mjs from a real git repo. Sample project and people, all fictional.
type Story = { story_id: string; title: string; status: string }
export type Day = { day: string; title: string; what: string; board: string; decisionsLog: string; weekLog: string;
  commits: { hash: string; who: string; date: string; subject: string }[];
  sprint: { sprint_id: string; name: string; start_date: string; end_date: string; status: string; stories: Story[] } }
export const DAYS: Day[] = [
 {
  "day": "2026-12-15",
  "title": "Sprint opens",
  "what": "Priya plans SP-1 with three stories. Asha starts the board; each task starts with its story id.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n\n## To do\n- [ ] ST-1 **Book an appointment** _(added 2026-12-15)_\n- [ ] ST-2 **Pay online** _(added 2026-12-15)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n\n## Parked\n\n## Done\n",
  "decisionsLog": "ee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-15\u001fStart the board for SP-1\n\u001e\n2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "commits": [
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Not started"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "Not started"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-16",
  "title": "A decision, in a commit",
  "what": "Asha writes the payment decision as a Decision: line in her commit. Ben starts ST-1.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-1 **Book an appointment** _(started 2026-12-16)_\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n\n## Parked\n\n## Done\n",
  "decisionsLog": "fe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\n2026-12-15\u001fStart the board for SP-1\n\u001e\n2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "commits": [
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "In progress"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-17",
  "title": "Two people edit the board",
  "what": "Asha and Ben each add a task to the same section on different branches. Git merges the board with merge=union: both lines are kept, no conflict to fix.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-1 **Book an appointment** _(started 2026-12-16)_\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n",
  "decisionsLog": "5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-17\u001fST-2 webhook task\n\u001e\n2026-12-17\u001fST-1 time-slot picker task\n\u001e\n2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\n2026-12-15\u001fStart the board for SP-1\n\u001e\n2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "commits": [
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "In progress"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-19",
  "title": "The PM changes the plan",
  "what": "Priya accepts ST-1, adds ST-4 and marks ST-3 started in Optera. The next chat shows what changed since the last look.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-19\u001fSP-1: ST-3 started\n\u001e\n2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n2026-12-17\u001fST-2 webhook task\n\u001e\n2026-12-17\u001fST-1 time-slot picker task\n\u001e\n2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\n2026-12-15\u001fStart the board for SP-1\n\u001e\n2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "commits": [
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-22",
  "title": "A decision is reversed",
  "what": "Asha replaces the hosted page with embedded card fields and writes why. The board shows the new decision first, the old one under it.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-2 **Payment result webhook** _(added 2026-12-17)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "b380ada\u001fAsha (demo)\u001f2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n2026-12-19\u001fSP-1: ST-3 started\n\u001e\n2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n2026-12-17\u001fST-2 webhook task\n\u001e\n2026-12-17\u001fST-1 time-slot picker task\n\u001e\n2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\n",
  "commits": [
   {
    "hash": "b380ada",
    "who": "Asha (demo)",
    "date": "2026-12-22",
    "subject": "ST-2 switch to embedded card fields"
   },
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-23",
  "title": "Same task, two moves",
  "what": "Asha marks the webhook Done; Ben parks it on his branch. Git keeps both lines. Bookboard finds the task in two places and asks which to keep.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n- [ ] ST-2 **Payment result webhook** — waiting on provider sandbox keys _(parked 2026-12-23)_\n\n## Done\n- [x] ST-2 **Payment result webhook** _(done 2026-12-23)_\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "5e4689b\u001fBen (demo)\u001f2026-12-23\u001fMerge ben/park\n\u001e\n998a97e\u001fAsha (demo)\u001f2026-12-23\u001fST-2 payment result webhook\n\u001e\n5e1aeb3\u001fBen (demo)\u001f2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\nb380ada\u001fAsha (demo)\u001f2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-23\u001fST-2 payment result webhook\n\u001e\n2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\n2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n2026-12-19\u001fSP-1: ST-3 started\n\u001e\n2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n2026-12-17\u001fST-2 webhook task\n\u001e\n2026-12-17\u001fST-1 time-slot picker task\n\u001e\n2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n",
  "commits": [
   {
    "hash": "5e4689b",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Merge ben/park"
   },
   {
    "hash": "998a97e",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "ST-2 payment result webhook"
   },
   {
    "hash": "5e1aeb3",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Park the webhook: no sandbox keys yet"
   },
   {
    "hash": "b380ada",
    "who": "Asha (demo)",
    "date": "2026-12-22",
    "subject": "ST-2 switch to embedded card fields"
   },
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-23",
  "title": "One copy kept",
  "what": "Asha presses Keep in Done. The parked copy goes; the board is back to one line per task.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n- [x] ST-2 **Payment result webhook** _(done 2026-12-23)_\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "428b1fc\u001fAsha (demo)\u001f2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n5e4689b\u001fBen (demo)\u001f2026-12-23\u001fMerge ben/park\n\u001e\n998a97e\u001fAsha (demo)\u001f2026-12-23\u001fST-2 payment result webhook\n\u001e\n5e1aeb3\u001fBen (demo)\u001f2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\nb380ada\u001fAsha (demo)\u001f2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n2026-12-23\u001fST-2 payment result webhook\n\u001e\n2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\n2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n2026-12-19\u001fSP-1: ST-3 started\n\u001e\n2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n2026-12-17\u001fST-2 webhook task\n\u001e\n2026-12-17\u001fST-1 time-slot picker task\n\u001e\n2026-12-16\u001fST-1 booking form\n\u001e\n2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n",
  "commits": [
   {
    "hash": "428b1fc",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "Board: keep the webhook in Done"
   },
   {
    "hash": "5e4689b",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Merge ben/park"
   },
   {
    "hash": "998a97e",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "ST-2 payment result webhook"
   },
   {
    "hash": "5e1aeb3",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Park the webhook: no sandbox keys yet"
   },
   {
    "hash": "b380ada",
    "who": "Asha (demo)",
    "date": "2026-12-22",
    "subject": "ST-2 switch to embedded card fields"
   },
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "Not started"
    }
   ]
  }
 },
 {
  "day": "2026-12-24",
  "title": "Off the plan",
  "what": "Ben spends the morning on lint and README fixes, which name no story. ST-3 has been started for five days with no commit. The track check counts both.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n- [x] ST-2 **Payment result webhook** _(done 2026-12-23)_\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "74a79ea\u001fAsha (demo)\u001f2026-12-24\u001fST-4 cancel a booking: first cut\n\u001e\n9d044d3\u001fBen (demo)\u001f2026-12-24\u001fFix the README run line\n\u001e\n2542500\u001fBen (demo)\u001f2026-12-24\u001fUpgrade the lint config\n\u001e\n8089972\u001fPriya (demo PM)\u001f2026-12-24\u001fSP-1: ST-4 started\n\u001e\n428b1fc\u001fAsha (demo)\u001f2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n5e4689b\u001fBen (demo)\u001f2026-12-23\u001fMerge ben/park\n\u001e\n998a97e\u001fAsha (demo)\u001f2026-12-23\u001fST-2 payment result webhook\n\u001e\n5e1aeb3\u001fBen (demo)\u001f2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\nb380ada\u001fAsha (demo)\u001f2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-24\u001fST-4 cancel a booking: first cut\n\u001e\n2026-12-24\u001fFix the README run line\n\u001e\n2026-12-24\u001fUpgrade the lint config\n\u001e\n2026-12-24\u001fSP-1: ST-4 started\n\u001e\n2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n2026-12-23\u001fST-2 payment result webhook\n\u001e\n2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\n2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n2026-12-19\u001fSP-1: ST-3 started\n\u001e\n2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n",
  "commits": [
   {
    "hash": "74a79ea",
    "who": "Asha (demo)",
    "date": "2026-12-24",
    "subject": "ST-4 cancel a booking: first cut"
   },
   {
    "hash": "9d044d3",
    "who": "Ben (demo)",
    "date": "2026-12-24",
    "subject": "Fix the README run line"
   },
   {
    "hash": "2542500",
    "who": "Ben (demo)",
    "date": "2026-12-24",
    "subject": "Upgrade the lint config"
   },
   {
    "hash": "8089972",
    "who": "Priya (demo PM)",
    "date": "2026-12-24",
    "subject": "SP-1: ST-4 started"
   },
   {
    "hash": "428b1fc",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "Board: keep the webhook in Done"
   },
   {
    "hash": "5e4689b",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Merge ben/park"
   },
   {
    "hash": "998a97e",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "ST-2 payment result webhook"
   },
   {
    "hash": "5e1aeb3",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Park the webhook: no sandbox keys yet"
   },
   {
    "hash": "b380ada",
    "who": "Asha (demo)",
    "date": "2026-12-22",
    "subject": "ST-2 switch to embedded card fields"
   },
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "In progress"
    }
   ]
  }
 },
 {
  "day": "2026-12-28",
  "title": "A new chat, today",
  "what": "SP-1 ended on 2026-12-26 with ST-3 and ST-4 open. A fresh chat opens: the reminder shows, and Claude gets the board, the decisions and the track check without a handoff.",
  "board": "# Board\n\n## Pinned notes\n- Never store card data on our server (R5) _(2026-12-15)_\n\n## In progress\n- [ ] ST-2 **Pay online** _(started 2026-12-16)_\n\n## To do\n- [ ] ST-4 **Cancel a booking** _(added 2026-12-19)_\n- [ ] ST-3 **SMS reminders** _(added 2026-12-15)_\n- [ ] ST-1 **Time-slot picker** _(added 2026-12-17)_\n\n## Parked\n\n## Done\n- [x] ST-2 **Payment result webhook** _(done 2026-12-23)_\n- [x] ST-1 **Book an appointment** _(done 2026-12-19)_\n",
  "decisionsLog": "74a79ea\u001fAsha (demo)\u001f2026-12-24\u001fST-4 cancel a booking: first cut\n\u001e\n9d044d3\u001fBen (demo)\u001f2026-12-24\u001fFix the README run line\n\u001e\n2542500\u001fBen (demo)\u001f2026-12-24\u001fUpgrade the lint config\n\u001e\n8089972\u001fPriya (demo PM)\u001f2026-12-24\u001fSP-1: ST-4 started\n\u001e\n428b1fc\u001fAsha (demo)\u001f2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n5e4689b\u001fBen (demo)\u001f2026-12-23\u001fMerge ben/park\n\u001e\n998a97e\u001fAsha (demo)\u001f2026-12-23\u001fST-2 payment result webhook\n\u001e\n5e1aeb3\u001fBen (demo)\u001f2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\nb380ada\u001fAsha (demo)\u001f2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n810866a\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-3 started\n\u001e\n8b4dd53\u001fBen (demo)\u001f2026-12-19\u001fST-1 done; ST-4 on the board\n\u001e\n79eb302\u001fPriya (demo PM)\u001f2026-12-19\u001fSP-1: ST-1 accepted; ST-4 Cancel a booking added\n\u001e\n5385514\u001fBen (demo)\u001f2026-12-17\u001fMerge ben/slots\n\u001e\nd139585\u001fAsha (demo)\u001f2026-12-17\u001fST-2 webhook task\n\u001e\ne64ff88\u001fBen (demo)\u001f2026-12-17\u001fST-1 time-slot picker task\n\u001e\nfe0a536\u001fBen (demo)\u001f2026-12-16\u001fST-1 booking form\n\u001e\nae6d3b0\u001fAsha (demo)\u001f2026-12-16\u001fST-2 hosted payment page skeleton\n\nDecision: Payments use the provider's hosted page — no card data reaches our server (R5)\n\u001e\n2d073eb\u001fPriya (demo PM)\u001f2026-12-16\u001fSP-1: ST-1 and ST-2 started\n\u001e\nee848cc\u001fAsha (demo)\u001f2026-12-15\u001fStart the board for SP-1\n\u001e\n2c3c8db\u001fPriya (demo PM)\u001f2026-12-15\u001fSP-1 planned: booking, payments, reminders\n\u001e\n",
  "weekLog": "2026-12-24\u001fST-4 cancel a booking: first cut\n\u001e\n2026-12-24\u001fFix the README run line\n\u001e\n2026-12-24\u001fUpgrade the lint config\n\u001e\n2026-12-24\u001fSP-1: ST-4 started\n\u001e\n2026-12-23\u001fBoard: keep the webhook in Done\n\u001e\n2026-12-23\u001fST-2 payment result webhook\n\u001e\n2026-12-23\u001fPark the webhook: no sandbox keys yet\n\u001e\n2026-12-22\u001fST-2 switch to embedded card fields\n\nDecision: Payments move to the provider's embedded card fields — the hosted page cannot keep the clinic's branding; card data still never reaches our server (R5)\n\u001e\n",
  "commits": [
   {
    "hash": "74a79ea",
    "who": "Asha (demo)",
    "date": "2026-12-24",
    "subject": "ST-4 cancel a booking: first cut"
   },
   {
    "hash": "9d044d3",
    "who": "Ben (demo)",
    "date": "2026-12-24",
    "subject": "Fix the README run line"
   },
   {
    "hash": "2542500",
    "who": "Ben (demo)",
    "date": "2026-12-24",
    "subject": "Upgrade the lint config"
   },
   {
    "hash": "8089972",
    "who": "Priya (demo PM)",
    "date": "2026-12-24",
    "subject": "SP-1: ST-4 started"
   },
   {
    "hash": "428b1fc",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "Board: keep the webhook in Done"
   },
   {
    "hash": "5e4689b",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Merge ben/park"
   },
   {
    "hash": "998a97e",
    "who": "Asha (demo)",
    "date": "2026-12-23",
    "subject": "ST-2 payment result webhook"
   },
   {
    "hash": "5e1aeb3",
    "who": "Ben (demo)",
    "date": "2026-12-23",
    "subject": "Park the webhook: no sandbox keys yet"
   },
   {
    "hash": "b380ada",
    "who": "Asha (demo)",
    "date": "2026-12-22",
    "subject": "ST-2 switch to embedded card fields"
   },
   {
    "hash": "810866a",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-3 started"
   },
   {
    "hash": "8b4dd53",
    "who": "Ben (demo)",
    "date": "2026-12-19",
    "subject": "ST-1 done; ST-4 on the board"
   },
   {
    "hash": "79eb302",
    "who": "Priya (demo PM)",
    "date": "2026-12-19",
    "subject": "SP-1: ST-1 accepted; ST-4 Cancel a booking added"
   },
   {
    "hash": "5385514",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "Merge ben/slots"
   },
   {
    "hash": "d139585",
    "who": "Asha (demo)",
    "date": "2026-12-17",
    "subject": "ST-2 webhook task"
   },
   {
    "hash": "e64ff88",
    "who": "Ben (demo)",
    "date": "2026-12-17",
    "subject": "ST-1 time-slot picker task"
   },
   {
    "hash": "fe0a536",
    "who": "Ben (demo)",
    "date": "2026-12-16",
    "subject": "ST-1 booking form"
   },
   {
    "hash": "ae6d3b0",
    "who": "Asha (demo)",
    "date": "2026-12-16",
    "subject": "ST-2 hosted payment page skeleton"
   },
   {
    "hash": "2d073eb",
    "who": "Priya (demo PM)",
    "date": "2026-12-16",
    "subject": "SP-1: ST-1 and ST-2 started"
   },
   {
    "hash": "ee848cc",
    "who": "Asha (demo)",
    "date": "2026-12-15",
    "subject": "Start the board for SP-1"
   },
   {
    "hash": "2c3c8db",
    "who": "Priya (demo PM)",
    "date": "2026-12-15",
    "subject": "SP-1 planned: booking, payments, reminders"
   }
  ],
  "sprint": {
   "sprint_id": "SP-1",
   "name": "Booking and payments",
   "start_date": "2026-12-15",
   "end_date": "2026-12-26",
   "status": "active",
   "stories": [
    {
     "story_id": "ST-1",
     "title": "Book an appointment",
     "status": "Done"
    },
    {
     "story_id": "ST-2",
     "title": "Pay online",
     "status": "In progress"
    },
    {
     "story_id": "ST-3",
     "title": "SMS reminders",
     "status": "In progress"
    },
    {
     "story_id": "ST-4",
     "title": "Cancel a booking",
     "status": "In progress"
    }
   ]
  }
 }
]
