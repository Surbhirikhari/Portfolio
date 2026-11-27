// All portfolio content lives here. Edit this file to update the site.

export const profile = {
  name: 'Surbhi Rikhari',
  role: 'Software Engineer · AI & Automation',
  location: 'Delhi, India',
  email: 'surbhirikhari@gmail.com',
  linkedin: 'https://www.linkedin.com/in/surbhirikhari',
  github: 'https://github.com/Surbhirikhari',
  about: [
    'I build AI products that do real work, not demos.',
    'At Kinben Innovation I designed and built IRIS as the sole engineer: a platform that automates oil & gas pipeline integrity reports. Reports that used to take about 10 days to produce and verify now take 1 day.',
    "I like the part where AI has to be reliable enough for people to trust its output — grounding, citations, tests, and a human in the loop.",
  ],
};

export const experience = [
  {
    company: 'Kinben Innovation',
    titles: [
      ['Software Development Engineer I – AI & Automation', 'Apr 2026 – Present'],
      ['Software Intern', 'Oct 2025 – Mar 2026'],
    ],
    bullets: [
      'Built <b>IRIS</b> as the sole engineer: an AI platform (Python, FastAPI, PostgreSQL) that cut pipeline integrity report turnaround from <b>10 days to 1 day</b>.',
      '5 report types on one shared ingestion and calculation layer, exporting to Word, Excel, SQLite and KML.',
      'RAG pipeline (ChromaDB, sentence-transformers) that writes report sections grounded in client PDFs, with page-level citations.',
      'Provider-agnostic LLM layer (Claude API, OpenRouter) with streaming and automatic retries.',
      'ASME B31G, B31.8S and RSTRENG integrity calculations, plus a multi-pass algorithm that matches anomalies across inspection runs.',
      'JWT auth, rate limiting, Alembic migrations and <b>1,300+ pytest tests</b>.',
    ],
  },
  {
    company: 'NewtonAI',
    titles: [['Data Science Intern', 'Aug 2025 – Oct 2025']],
    bullets: [
      'Python data pipelines for cleaning and transforming raw datasets.',
      'NLP (sentiment analysis, keyword extraction) and a clustering-based customer segmentation model.',
    ],
  },
  {
    company: 'CodSoft',
    titles: [['AI Intern', 'Feb 2025 – Mar 2025']],
    bullets: [
      'NLP chatbot, computer-vision hand detection and ML classification/regression models (Python, TensorFlow, scikit-learn).',
    ],
  },
];

export const education = [
  ['Guru Gobind Singh Indraprastha University', 'Bachelor of Computer Applications (BCA)', '2022 – 2025'],
  ['Boston Institute of Analytics', 'Diploma in Data Science & AI', 'Mar 2025 – Aug 2025'],
];

export const projects = [
  {
    name: 'IRIS',
    icon: '🛢️',
    stack: 'Python · FastAPI · PostgreSQL · RAG · LLMs',
    text: 'AI platform that automates pipeline integrity reports — 10 days down to 1. Client work, so the code is private.',
  },
  {
    name: 'PDF Summarization & Translation',
    icon: '📄',
    stack: 'Python · Hugging Face · Streamlit',
    text: 'Extracts, summarizes (BART) and translates PDFs, chunking input to fit model token limits.',
    link: 'https://github.com/Surbhirikhari/PDF-Summarization',
  },
  {
    name: 'Loan Approval Prediction',
    icon: '🏦',
    stack: 'Python · scikit-learn · Pandas · Streamlit',
    text: 'ML web app for loan eligibility screening. A tuned Random Forest reached <b>89% accuracy</b>.',
    link: 'https://github.com/Surbhirikhari/Loan_predition',
  },
  {
    name: 'Handwash Detector',
    icon: '🧼',
    stack: 'Python · PyTorch · OpenCV',
    text: 'CNN trained on augmented video frames to detect handwashing — <b>83% validation accuracy</b>.',
    link: 'https://github.com/Surbhirikhari/Handwash-Detector',
  },
  {
    name: 'Image Compressor',
    icon: '🖼️',
    stack: 'Python · K-Means · Streamlit',
    text: 'Compresses images by clustering their colors with K-Means.',
    link: 'https://github.com/Surbhirikhari/Image-Compressor',
  },
  {
    name: 'CherryBloomCafe',
    icon: '☕',
    stack: 'Game',
    text: 'A cozy cherry-blossom café game.',
    link: 'https://github.com/Surbhirikhari/CherryBloomCafe',
  },
];

export const skills = [
  ['Languages', ['Python', 'SQL', 'JavaScript', 'HTML']],
  ['Backend', ['FastAPI', 'REST APIs', 'SQLAlchemy', 'Pydantic', 'Alembic', 'JWT', 'HTMX']],
  ['AI / ML', ['LLMs', 'RAG', 'Prompt Engineering', 'Embeddings', 'NLP', 'Computer Vision', 'PyTorch', 'TensorFlow', 'scikit-learn', 'Hugging Face', 'LangChain']],
  ['Data', ['Pandas', 'NumPy', 'SciPy', 'Matplotlib', 'Power BI', 'Excel']],
  ['Databases & Tools', ['PostgreSQL', 'ChromaDB', 'SQLite', 'Git', 'pytest', 'Jupyter']],
];
