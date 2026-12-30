// All the words on the site. The 3D world and the plain /resume page both read from here.
const GH = 'https://github.com/eklavya2201/';

export const me = {
  name: 'Eklavya Pandey',
  sign: 'EKLAVYA', // the 3D letters over the first island
  line: 'AI engineer who starts from the business problem, then builds the fix, ships it and measures it.',
  edu: 'B.Tech Computer Engineering, Thakur College of Engineering and Technology, Mumbai. Graduating 2028.',
  links: [
    ['LinkedIn', 'https://linkedin.com/in/eklavya22'],
    ['GitHub', 'https://github.com/eklavya2201'],
    ['X', 'https://x.com/eklavya221'],
    ['dev.to', 'https://dev.to/eklavya_pandey_163f26590b'],
  ],
  skills: [
    ['AI', 'LLM agents, RAG, tool calling, MCP, voice AI, vision, OCR, evals, prompt routing'],
    ['Models', 'LoRA / QLoRA, Transformers, vLLM, synthetic data, benchmarks'],
    ['Code', 'Python, TypeScript, JavaScript, C#, Java, C++, SQL, FastAPI, Node.js, Next.js, React, .NET'],
    ['Data and cloud', 'PostgreSQL, Redis, SQLite, Qdrant, Pinecone, GCP, AWS, Docker, CI/CD'],
  ],
};

export const islands = [
  { id: 'home', name: 'Home', title: 'Eklavya Pandey', blurb: me.line, stories: [
    { id: 'about', name: 'About me', role: 'Mumbai, India', problem:
      'I like building the thing between "that looks interesting" and "it\'s running on my machine". Most of it started as something I was annoyed by.',
      did: [me.edu, ...me.skills.map(([k, v]) => `${k}: ${v}.`)], links: me.links },
  ]},
  { id: 'antihorizn', name: 'ANTIHORIZN', title: 'ANTIHORIZN', blurb: 'My main project. It lets the AI you already use design real circuit boards.', stories: [
    { id: 'mcp', name: 'Board designer', role: 'ANTIHORIZN, the product', problem:
      'A hardware prototype needs separate electronics, layout and sourcing skills. Connect ANTIHORIZN to Claude, ChatGPT or Cursor, describe the board, and get files a factory can make.',
      did: ['The model proposes and code decides: 100+ design rules feed a plan, build, check and fix loop.',
        'FreeRouting and KiCad handle routing and fabrication files.',
        '40+ tools behind OAuth sign-in, with payments, an admin dashboard and a global CDN on Google Cloud.'],
      stack: 'Python, FastAPI, TypeScript, React, KiCad, MCP, GCP',
      links: [['antihorizn.com', 'https://antihorizn.com'], ['Connect it', 'https://antihorizn.com/mcp']] },
    { id: 'faraday', name: 'CAD model', role: 'ANTIHORIZN, fine-tuning', problem:
      'Calling a frontier model for every 3D part gets expensive.', stat: ['42 / 48', 'on our CAD benchmark, against 35 / 48 for GPT-5.1'],
      did: ['QLoRA fine-tune of Qwen2.5-Coder-14B on 16.5k verified rows.', 'About half the cost per part, served with vLLM on a single L4 GPU.'],
      stack: 'QLoRA, PEFT, vLLM, CadQuery' },
    { id: 'library', name: 'Parts library', role: 'ANTIHORIZN, data', problem:
      'A design only helps if its parts are real and can be bought.', stat: ['208,000+', 'parts, up from 307'],
      did: ['Every part goes through automated pin, footprint and test-board checks before it gets in.'],
      stack: 'Python, SQLite, KiCad libraries' },
  ]},
  { id: 'work', name: 'Work', title: 'Companies', blurb: 'Where I have worked, newest first.', stories: [
    { id: 'upsy', name: 'Upsy', role: 'Software Engineer (AI/ML), Jul 2026 to now', problem:
      'Education loan applicants need guidance in their own language, and staff time per call is costly.', stat: ['0.85 to 1.5 s', 'voice reply time, down from 2.3 to 3.4 s'],
      did: ['Phone agent that detects Hindi, Marathi, Telugu or English and collects loan details, at about ₹7.5 per 4-minute call.',
        'Document checks: vision models read the paperwork, with OCR fallback, format validation and income cross-checks.',
        'Team CRM for leads, calls and follow-ups, shipped beside the old admin so daily work never stopped.',
        'Sales assistant: live transcription, coaching, and CRM auto-fill that a rep approves.'],
      stack: 'TypeScript, Node.js, Next.js, PostgreSQL, Prisma, Qdrant, Deepgram, Sarvam, AWS', links: [['upsy.in', 'https://upsy.in']] },
    { id: 'aatreus', name: 'Aatreus', role: 'Founding Member, AI Engineer, Feb to Jul 2026', problem:
      'Deals are lost when a sales rep can\'t answer on the spot.',
      did: ['Co-built a Windows and macOS co-pilot that transcribes both sides of a call and streams answers from company documents.',
        'Lead qualification, battlecards, follow-up drafts, CRM push and Slack summaries after the call.',
        'Eval pipeline with a golden dataset and regression gate, plus one-click releases for both installers.'],
      stack: 'Electron, C#, ASP.NET Core, Azure OpenAI, Deepgram, Pinecone', links: [['aatreus.com', 'https://www.aatreus.com']] },
    { id: 'sheldon', name: 'Super Sheldon', role: 'Full-Stack Developer, Dec 2025 to Feb 2026', problem:
      'Once you send a normal file link, you lose control of it.',
      did: ['Built ForceX: links that open once, expire, take a passcode, can be revoked and log every open.',
        'Viewers get watermarked pages, never the original file. Windows and Android clients block screenshots.'],
      stack: 'Python, Flask, SQLAlchemy, Kotlin', links: [['ForceX live', 'https://force-x-rho.vercel.app'], ['Code', GH + 'ForceX']] },
  ]},
  { id: 'clients', name: 'Client work', title: 'Client work', blurb: 'Software that small teams run their day on.', stories: [
    { id: 'sniffi', name: 'Sniffi', role: 'Vet care at home, Pune', problem:
      'Leads, vets, bookings and WhatsApp chats lived in different places, so follow-ups were easy to miss.',
      did: ['CRM for leads, bookings, reminders, doctor logins and prescriptions.',
        'WhatsApp inbox with reply times, linked to each lead.',
        'Public website with symptom guides and online vet consultations.'],
      stack: 'Next.js, TypeScript, Turso, Clerk, WhatsApp Cloud API', links: [['sniffi.in', 'https://www.sniffi.in']] },
    { id: 'mascot', name: 'The Mascot Hub', role: 'Mascot makers and rentals, Pune', problem:
      'An order passes through sales, making, dispatch and performers, and everyone needs to know what is next.',
      did: ['Website for custom mascots and rentals.', 'CRM that follows a customer from first lead to order, purchases and accounts.',
        'Installable performer app with push notifications for event jobs.'],
      stack: 'Next.js, TypeScript, web push', links: [['themascothub.com', 'https://www.themascothub.com']] },
    { id: 'vans', name: 'Vans Healthcare', role: 'Electronic health records', problem:
      'Patients should be able to book, share records and take that access back.',
      did: ['Appointment booking that starts from a doctor\'s profile.', 'Patients can revoke record access they already granted.',
        'Email verification, stronger sign-up validation and notifications.'],
      stack: 'React, TypeScript, Java, Spring Boot, PostgreSQL' },
  ]},
  { id: 'opensource', name: 'Open source', title: 'Open source', blurb: 'Tools I give away, and fixes to tools other people do.', stories: [
    { id: 'breakinggood', name: 'Breaking Good', role: 'Creator, on npm', problem:
      'Setting up someone else\'s repo wastes hours, and its install scripts may not be safe.', stat: ['21 stars, 16 forks', 'on GitHub, December 2026'],
      did: ['One command detects the stack, scans dependencies before anything runs, sets up .env and starts the app.',
        'Give it a website and it rebuilds the page in React with a mock API.', 'Also works as an MCP server for Claude and Cursor.'],
      code: 'npx breakinggood <github-or-website-url>', stack: 'TypeScript, Playwright, MCP',
      links: [['GitHub', GH + 'breakinggood'], ['npm', 'https://www.npmjs.com/package/breakinggood']] },
    { id: 'openvino', name: 'OpenVINO', role: 'Contributor to Intel\'s AI inference toolkit', problem:
      'Some CPU operations gave wrong results or failed when the input was empty.',
      did: ['Merged: SearchSorted returns index 0 for an empty sorted sequence (#41433).',
        'In review: SegmentMax fills its output when the data is empty (#41729).',
        'In review: TopK reports K larger than the axis when the input is empty (#41344).'],
      stack: 'C++', links: [['#41433', 'https://github.com/openvinotoolkit/openvino/pull/41433'], ['#41729', 'https://github.com/openvinotoolkit/openvino/pull/41729'], ['#41344', 'https://github.com/openvinotoolkit/openvino/pull/41344']] },
  ]},
  { id: 'lab', name: 'Lab', title: 'The lab', blurb: 'Side projects, each built around one question.', stories: [
    { id: 'tokenmeter', name: 'TokenMeter', role: 'LLM cost router', problem: 'Teams pay frontier prices for easy prompts.', stat: ['27.5% cheaper', 'on a 15-prompt benchmark'],
      did: ['Scores how hard a prompt is without an LLM call, then picks the cheapest model that can handle it.', 'Caches repeats and keeps per-user budgets.'],
      stack: 'Python, FastAPI, SQLite', links: [['Live demo', 'https://tokenmeter.onrender.com'], ['Code', GH + 'Token-Meter']] },
    { id: 'agenttrace', name: 'AgentTrace', role: 'Flight recorder for LLM agents', problem: 'When an agent fails, nobody can see why or what it cost.',
      did: ['Records every LLM call, tool call and decision with tokens, cost and latency, then replays the run as a timeline.', 'Tracing never breaks the agent: sending is asynchronous and fails open.'],
      stack: 'Python, FastAPI, SQLAlchemy', links: [['Live demo', 'https://agenttrace-t8y9.onrender.com'], ['Code', GH + 'AgentTrace']] },
    { id: 'interviewops', name: 'InterviewOps', role: 'Mock interviewer that grades itself', problem: 'An AI interviewer is only useful if you can trust its grading.',
      did: ['Runs adaptive technical screens, with voice.', 'A second pipeline audits the interviewer, not just the candidate.'],
      stack: 'Python, FastAPI, LLM evals', links: [['Code', GH + 'InterviewOPS']] },
    { id: 'cricvision', name: 'CricVision', role: 'Computer vision for cricket', problem: 'Can a laptop follow the players and the ball in ordinary match footage?',
      did: ['Detects and tracks players and ball, with ball speed and heatmaps.', 'Labelling and training tools are ready. The fine-tuned model comes next.'],
      stack: 'Python, YOLOv8, FastAPI', links: [['Code', GH + 'cricvision']] },
    { id: 'sakha', name: 'Sakha', role: 'Hindi voice companion for elders', problem: 'Most assistants assume you can read English and type.',
      did: ['Talks over WhatsApp voice notes or a live browser call, and remembers the person.', 'Prototype: it still needs testing with real elders.'],
      stack: 'Node.js, Claude, Sarvam speech', links: [['Code', GH + 'sakha']] },
  ]},
];
