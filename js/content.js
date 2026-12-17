/* ALL personal details live in this file, taken from the resume. Edit the text here and reload the page.
   Optional in a project: result + resultLabel, outcome, link. Leave them out if you have nothing true to say. */
window.PORTFOLIO = {
  name: "Vishan Shingala",
  title: "Data Scientist",
  lead: "I build AI agents, language models and image models with Python.",
  about: [
    "I work at PetPooja as a data science trainee, on machine learning models, data visualisation and fine-tuning.",
    "Before that I was a backend intern, writing Python and Django. I also study Data Science and Applications at IIT Madras, after a computer science degree course at Marwadi University."
  ],
  facts: ["Based in Ahmedabad, Gujarat, India", "CGPA 9.2 at IIT Madras, in Data Science and Applications", "Works with text, images and AI agents"],
  email: "vishanshingala@gmail.com",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/vishan-shingala-b8765720b/" },
    { label: "Resume (PDF)", url: "assets/Vishan-Shingala-Resume.pdf" }
  ],
  projectsIntro: "An AI agent, a price model, a translator and an image classifier.",
  contactTitle: "Have a role or a project for me?",

  skills: [
    { group: "Languages", items: ["Python", "SQL", "JavaScript", "TypeScript"] },
    { group: "Agents and RAG", items: ["AI agents", "LangChain", "RAG", "FAISS", "MCP Server"] },
    { group: "Deep learning", items: ["Transformers", "Encoder-decoder", "BERT", "ViT", "CNN", "RNN", "LSTM", "ResNet", "MobileNetV2"] },
    { group: "Machine learning", items: ["Clustering", "Regression", "K-Means", "Transfer learning"] },
    { group: "Backend and cloud", items: ["Django", "Docker", "Kubernetes", "Prometheus", "Grafana", "CI/CD", "AWS EC2", "AWS S3"] }
  ],

  /* Add one line for each certificate and the page appears by itself:
     { name: "...", issuer: "...", when: "2025", url: "https://...", mark: "python" }
     mark picks the looping watermark: any skill in small letters (python, aws-s3, docker); leave it out for a seal. */
  certifications: [],

  /* art: route | clusters | attention | alpaca (the watermark).
     video: path without the ending; needs an .mp4 and a .jpg picture with that name. */
  projects: [
    { art: "route", title: "Travel itinerary agent", short: "Travel agent", video: "assets/videos/travel-agent", when: "April 2025",
      result: "Real-time", resultLabel: "places, timings and locations, inside a chat",
      summary: "An AI agent that plans a trip in conversation, around the places and times you prefer.",
      problem: "Guide a traveller to places of their choice, at the times that suit them, from one chat.",
      approach: "Built a LangChain agent that looks up live information such as timings and locations, and chooses its next action from what the user types. A vector database keeps past information about each place.",
      uses: ["AI agents", "LangChain", "RAG", "FAISS"], flow: ["Chat message", "Agent", "Live lookup + memory", "Itinerary"] },
    { art: "clusters", title: "Real estate pricing", short: "House prices", video: "assets/videos/house-prices", when: "March 2025",
      result: "3", resultLabel: "property types, each priced by its own model",
      summary: "Predicts house prices by grouping similar homes first, then fitting a model to each group.",
      problem: "2BHK flats, 3BHK flats and tenements follow different price patterns, so one model for all of them fits poorly.",
      approach: "Used K-Means to split the properties into segments, then fitted linear and regularised regression inside each one.",
      outcome: "Accuracy improved, because homes within a cluster are alike.",
      uses: ["Clustering", "K-Means", "Regression"], flow: ["Property data", "K-Means", "Model per cluster", "Price"] },
    { art: "attention", title: "NeuroLingua translator", short: "NeuroLingua", video: "assets/videos/neurolingua", when: "February 2025",
      result: "3", resultLabel: "languages: English, German and Portuguese",
      summary: "A Transformer encoder-decoder that translates between English, German and Portuguese.",
      problem: "Translate between three languages with a model that keeps track of word order without recurrence.",
      approach: "Stacked self-attention and feed-forward layers in the encoder. The decoder uses masked attention and cross-attention to write the translation one token at a time. Positional encoding and residual normalisation hold the order together.",
      uses: ["Transformers", "Encoder-decoder"], flow: ["Sentence", "Encoder", "Decoder", "Translation"] },
    { art: "alpaca", title: "Alpaca image detection", short: "Alpaca detection", video: "assets/videos/alpaca-detection", when: "November 2024",
      result: "2", resultLabel: "pretrained networks: MobileNetV2 and ResNet",
      summary: "Recognises alpacas in photos by building on networks that already know how to see.",
      problem: "Classify alpaca images accurately without training a deep network from nothing.",
      approach: "Used transfer learning with ResNet, which trains deep networks well, and MobileNetV2, which needs fewer parameters and less computing. Then fine-tuned with a smaller learning rate.",
      outcome: "Fine-tuning raised the accuracy and made the model more flexible.",
      uses: ["Transfer learning", "CNN", "ResNet", "MobileNetV2"], flow: ["Photo", "Pretrained network", "Fine-tuning", "Alpaca or not"] }
  ],

  /* oldest first */
  journey: [
    { kind: "education", when: "2020 to 2024", role: "Computer Science and Engineering", short: "Marwadi University", org: "Marwadi University, Rajkot", detail: "November 2020 to June 2024. CGPA 8.04." },
    { kind: "education", when: "2023 to now", role: "Data Science and Applications", short: "IIT Madras", org: "Indian Institute of Technology, Madras", detail: "Started in August 2023. CGPA 9.2." },
    { when: "Jan to Apr 2024", role: "Backend Intern", org: "LNX Cloud Technology", company: "Backend work with Python, Django, SQL and REST APIs.", detail: "Worked with Python, Django, JavaScript, machine learning and Linux." },
    { when: "Nov 2024 to now", role: "Data Science Trainee", org: "PetPooja", company: "Machine learning on images and text, for operational problems in production.", detail: "Machine learning models, data visualisation, feature work and fine-tuning. Image classification and segregation with YOLO and PaddleOCR, face models with FaceNet, and cleaning text chunks with NLP." }
  ]
};
