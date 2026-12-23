import React, { useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, HeartPulse, Menu, ShieldCheck, Sparkles, Stethoscope, Users, X, Play, Pause, RotateCcw, Timer } from "lucide-react";

const catalog = {
  family: [
    { id:"absence", icon:"👀", title:"Une pause inattendue en classe", level:"Débutant", xp:100, desc:"Repérer des épisodes brefs de rupture de contact et savoir quoi observer." },
    { id:"first", icon:"🛡️", title:"Première crise convulsive", level:"Débutant", xp:100, desc:"Découvrir les gestes de protection et les informations utiles à transmettre." },
    { id:"school", icon:"🎒", title:"Des épisodes répétés à l’école", level:"Intermédiaire", xp:150, desc:"Préparer des observations utiles et échanger avec les professionnels de santé." }
  ],
  pro: [
    { id:"absence", icon:"🧠", title:"Suspicion de crises d’absence", level:"Débutant", xp:150, desc:"Décrire les épisodes, envisager les diagnostics différentiels et organiser l’évaluation." },
    { id:"tonic", icon:"🩺", title:"Crise tonico-clonique", level:"Intermédiaire", xp:200, desc:"Travailler l’évaluation initiale et la surveillance dans un cas fictif." },
    { id:"status", icon:"⏱️", title:"Crise prolongée / urgence", level:"Avancé", xp:300, desc:"Scénario professionnel à construire avec validation des protocoles." }
  ]
};

const absenceFamily = [
  {
    question:"Que remarquez-vous en premier ?",
    options:["Une interruption brève de l’activité avec regard fixe et absence de réponse","Une longue période de sommeil","Une chute avec secousses généralisées","Un épisode de colère"],
    correct:0,
    feedback:"Une absence typique peut se manifester par une rupture de contact brève et brusque, parfois accompagnée de petits automatismes. L’observation seule ne permet pas de poser un diagnostic."
  },
  {
    question:"Quelles informations seraient utiles à noter ?",
    options:["L’heure, la durée estimée, l’activité interrompue et la façon dont l’épisode se termine","Uniquement si l’enfant a pleuré","Seulement son humeur le soir","Rien : ces épisodes sont toujours anodins"],
    correct:0,
    feedback:"Décrire le début, la durée estimée, la fréquence, la réponse à la voix et la récupération peut aider le professionnel de santé. Une vidéo peut parfois être utile si elle est réalisée sans compromettre la sécurité ni la vie privée."
  },
  {
    question:"Quelle est la bonne suite pour la famille ?",
    options:["En parler à un professionnel de santé afin d’organiser une évaluation","Conclure soi-même à une épilepsie","Commencer un médicament sans avis médical","Ignorer systématiquement les épisodes"],
    correct:0,
    feedback:"Des épisodes répétés de rupture de contact nécessitent une évaluation médicale. Plusieurs causes sont possibles ; le diagnostic relève d’un professionnel et peut nécessiter des examens."
  }
];

const absencePro = [
  {
    question:"Quelle description sémiologique faut-il rechercher en priorité ?",
    options:["Début et fin brusques, rupture de contact brève, interruption de l’activité et récupération rapide","Somnolence progressive durant plusieurs heures","Mouvements continus d’un seul membre pendant une journée","Épisode exclusivement déclenché par une contrariété"],
    correct:0,
    feedback:"La description précise de la sémiologie et du contexte est essentielle. Ce tableau peut évoquer une absence, mais ne suffit pas à lui seul à établir le diagnostic."
  },
  {
    question:"Quels éléments doivent compléter l’interrogatoire ?",
    options:["Fréquence, durée, contexte, réponse aux stimulations, récupération, développement et antécédents","Uniquement le poids","Seulement les résultats scolaires","Aucun élément si l’épisode est bref"],
    correct:0,
    feedback:"L’interrogatoire doit caractériser les épisodes et replacer les signes dans le contexte clinique. Les diagnostics différentiels et le type de crise doivent être évalués."
  },
  {
    question:"Quelle étape permet de poursuivre l’évaluation ?",
    options:["Organiser une évaluation médicale adaptée, avec examens complémentaires selon le contexte et les recommandations","Prescrire systématiquement un traitement sans bilan","Conclure au diagnostic sur la seule description scolaire","Ne prévoir aucun suivi"],
    correct:0,
    feedback:"L’évaluation diagnostique et la décision d’examens relèvent du professionnel responsable, selon le contexte et les recommandations en vigueur. Ce module ne remplace pas un protocole local."
  }
];

const generalFamily = [
  { question:"Quelle est la priorité pendant une crise convulsive ?", options:["Protéger l’enfant des blessures et rester auprès de lui","Entraver ses mouvements","Introduire un objet dans sa bouche","Le laisser seul"], correct:0, feedback:"Il faut protéger l’enfant des blessures, ne pas entraver ses mouvements et ne rien mettre dans sa bouche. En situation réelle, suivre les consignes médicales reçues et appeler les secours selon les signes de gravité et le plan de soins." },
  { question:"Quelle information est utile à transmettre ?", options:["La durée et la description de l’épisode","La couleur de ses vêtements uniquement","Aucune information","Uniquement son repas"], correct:0, feedback:"Le début, la durée, les signes observés et la récupération sont des informations utiles à transmettre aux professionnels." }
];

function App() {
  const [audience, setAudience] = useState("family");
  const [page, setPage] = useState("home");
  const [scenario, setScenario] = useState(null);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState(null);
  const [validated, setValidated] = useState(false);
  const [xp, setXp] = useState(() => Number(localStorage.getItem("episim-xp") || 0));
  const [completed, setCompleted] = useState(() => Number(localStorage.getItem("episim-completed") || 0));
  const [menuOpen, setMenuOpen] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [observed, setObserved] = useState(false);

  useEffect(() => {
    if (!simRunning || page !== "simulation") return;
    const timer = window.setInterval(() => setElapsed(value => Math.min(value + 1, 60)), 1000);
    return () => window.clearInterval(timer);
  }, [simRunning, page]);

  useEffect(() => {
    if (elapsed >= 60) setSimRunning(false);
  }, [elapsed]);

  const seizureActive = scenario?.id === "absence" && elapsed >= 12 && elapsed < 20;
  const vitals = scenario?.id === "absence"
    ? { hr: elapsed >= 12 && elapsed < 20 ? 92 : 92, rr: 20, spo2: 99, state: seizureActive ? "Rupture de contact" : elapsed >= 20 ? "Contact retrouvé" : "Éveillée, en contact" }
    : { hr: 96, rr: 22, spo2: 98, state: elapsed > 0 ? "Observation en cours" : "En attente du démarrage" };


  const scenarios = catalog[audience];
  const steps = useMemo(() => {
    if (scenario?.id === "absence") return audience === "family" ? absenceFamily : absencePro;
    return generalFamily;
  }, [scenario, audience]);
  const current = steps[step];

  function chooseAudience(value) {
    setAudience(value);
    setMenuOpen(false);
  }
  function launch(item) {
    setScenario(item); setStep(0); setChoice(null); setValidated(false); setElapsed(0); setSimRunning(false); setObserved(false); setPage("simulation"); window.scrollTo(0,0);
  }
  function backHome() { setSimRunning(false); setPage("home"); setScenario(null); window.scrollTo(0,0); }
  function validate() { if (choice === null) return; setValidated(true); }
  function next() {
    if (step < steps.length - 1) { setStep(step + 1); setChoice(null); setValidated(false); }
    else {
      const earned = scenario?.xp || 100;
      const nextXp = xp + earned;
      const nextCompleted = completed + 1;
      setXp(nextXp); setCompleted(nextCompleted);
      localStorage.setItem("episim-xp", String(nextXp));
      localStorage.setItem("episim-completed", String(nextCompleted));
      setSimRunning(false); setPage("complete"); window.scrollTo(0,0);
    }
  }

  return <div className="app">
    <header className="topbar">
      <div className="container nav">
        <button className="brand" onClick={backHome}><span className="brand-mark"><Activity size={23}/></span><span>Épi'Sim</span></button>
        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <button onClick={backHome}>Accueil</button>
          <a href="#catalog" onClick={() => setMenuOpen(false)}>Simulations</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>Le projet</a>
        </nav>
        <div className="nav-right"><span className="xp-chip"><Sparkles size={15}/>{xp} XP</span><button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)} aria-label="Ouvrir le menu">{menuOpen ? <X/> : <Menu/>}</button></div>
      </div>
    </header>

    {page === "home" && <main className="container">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="dot"/> APPRENDRE EN SIMULANT</div>
          <h1>Comprendre les crises.<br/><em>Savoir réagir.</em></h1>
          <p className="hero-text">Des scénarios interactifs pour apprendre à reconnaître et comprendre les situations liées à l’épilepsie de l’enfant, à son rythme.</p>
          <div className="hero-actions"><a className="button primary" href="#catalog">Explorer les simulations <ArrowRight size={17}/></a><span className="micro-note"><ShieldCheck size={16}/> Un parcours adapté à chacun</span></div>
          <div className="hero-stats"><div><b>2</b><span>espaces dédiés</span></div><div><b>{completed}</b><span>scénario(s) terminé(s)</span></div><div><b>{xp}</b><span>points d’expérience</span></div></div>
        </div>
        <div className="hero-visual"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="brain">🧠</div><div className="float-card card-a"><HeartPulse size={18}/><span>Observer</span></div><div className="float-card card-b"><BookOpen size={18}/><span>Comprendre</span></div><div className="visual-caption">La connaissance donne confiance.</div></div>
      </section>

      <section className="section" id="spaces">
        <div className="section-heading"><div><div className="eyebrow">VOTRE PARCOURS</div><h2>Choisissez votre espace</h2><p>Le contenu s’adapte à votre rôle et à vos besoins.</p></div></div>
        <div className="audience-grid">
          <button className={`audience-card ${audience === "family" ? "active" : ""}`} onClick={() => chooseAudience("family")}><span className="audience-icon family-icon"><Users size={27}/></span><span className="audience-copy"><b>Je suis parent ou proche</b><small>Observer, protéger et savoir quand demander de l’aide.</small></span><span className="select-dot"/></button>
          <button className={`audience-card ${audience === "pro" ? "active" : ""}`} onClick={() => chooseAudience("pro")}><span className="audience-icon pro-icon"><Stethoscope size={27}/></span><span className="audience-copy"><b>Je suis professionnel</b><small>Observation clinique, raisonnement et prise en charge.</small></span><span className="select-dot"/></button>
        </div>
      </section>

      <section className="section" id="catalog">
        <div className="section-heading catalog-heading"><div><div className="eyebrow">BIBLIOTHÈQUE PÉDAGOGIQUE</div><h2>{audience === "family" ? "Parcours familles" : "Parcours professionnels"}</h2><p>{audience === "family" ? "Des situations du quotidien pour mieux comprendre et réagir." : "Des cas fictifs pour travailler l’observation et le raisonnement clinique."}</p></div><span className="soft-chip"><Award size={16}/> Progression par niveaux</span></div>
        <div className="scenario-grid">{scenarios.map(item => <article className="scenario-card" key={item.id}><div className="scenario-top"><span className="scenario-emoji">{item.icon}</span><span className="level">{item.level}</span></div><h3>{item.title}</h3><p>{item.desc}</p><div className="scenario-bottom"><span><Sparkles size={15}/>{item.xp} XP</span><button className="text-button" onClick={() => launch(item)}>Découvrir <ArrowRight size={16}/></button></div></article>)}</div>
      </section>

      <section className="progress-panel"><div className="progress-icon"><Award size={25}/></div><div className="progress-copy"><b>Votre progression</b><span>Chaque simulation terminée vous permet de gagner de l’expérience.</span></div><div className="progress-total"><b>{xp} XP</b><small>{completed} simulation(s) terminée(s)</small></div></section>
      <section className="disclaimer" id="about"><ShieldCheck size={21}/><div><b>Un outil pédagogique, pas un outil de diagnostic</b><p>Épi'Sim ne remplace pas un avis médical ni les consignes des professionnels de santé. Les constantes et événements du moniteur sont entièrement fictifs et ne reproduisent pas une évolution clinique validée. Les scénarios devront être relus et validés par des spécialistes avant toute diffusion.</p></div></section>
    </main>}

    {page === "simulation" && scenario && <main className="container sim-page">
      <button className="back-button" onClick={backHome}><ArrowLeft size={17}/> Retour aux simulations</button>
      <div className="sim-header"><div><div className="eyebrow">SIMULATION PÉDAGOGIQUE · CAS FICTIF</div><h1 className="sim-title">{scenario.title}</h1><p>{audience === "family" ? "Parcours famille" : "Parcours professionnel"} · Étape {step+1} sur {steps.length}</p></div><span className="level">{scenario.level}</span></div>
      <div className="step-track"><span style={{width:`${((step+1)/steps.length)*100}%`}}/></div>
      <section className="monitor-panel card">
        <div className="monitor-heading"><div><div className="eyebrow">MONITEUR DE SIMULATION</div><h2>Surveillance en temps réel</h2><p>Valeurs fictives destinées à illustrer l'interface, non utilisables comme références cliniques.</p></div><div className="timer"><Timer size={18}/><strong>00:{String(elapsed).padStart(2,"0")}</strong><small>/ 01:00</small></div></div>
        <div className="waveform-grid">
          <div className="wave-card">
            <div className="wave-label"><span className="wave-dot ecg-dot"/> ECG · tracé illustratif</div>
            <svg viewBox="0 0 640 112" role="img" aria-label="Courbe ECG décorative de simulation" preserveAspectRatio="none">
              <defs><pattern id="ecggrid" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M 16 0 L 0 0 0 16" fill="none" stroke="#214b43" strokeOpacity=".35" strokeWidth=".7"/></pattern></defs>
              <rect width="640" height="112" fill="url(#ecggrid)"/>
              <polyline className={simRunning ? "wave-line moving" : "wave-line"} points="0,58 35,58 43,54 50,58 67,58 75,72 84,18 94,88 105,58 135,58 170,58 178,54 185,58 202,58 210,72 219,18 229,88 240,58 270,58 305,58 313,54 320,58 337,58 345,72 354,18 364,88 375,58 405,58 440,58 448,54 455,58 472,58 480,72 489,18 499,88 510,58 540,58 575,58 583,54 590,58 607,58 615,72 624,18 634,88 640,58"/>
            </svg>
            <div className="wave-foot"><span>Signal graphique fictif, sans valeur diagnostique</span><span>{simRunning ? "ANIMATION ACTIVE" : "EN ATTENTE"}</span></div>
          </div>
          <div className="wave-card trend-card">
            <div className="wave-label"><span className="wave-dot trend-dot"/> Tendance des paramètres</div>
            <div className="trend-bars"><div><i style={{height:`${Math.min(90,35+elapsed)}%`}}/><span>FC</span></div><div><i style={{height:`${Math.min(85,30+elapsed*.7)}%`}}/><span>FR</span></div><div><i style={{height:`${Math.max(25,75-elapsed*.25)}%`}}/><span>SpO₂</span></div></div>
            <div className="wave-foot"><span>Évolution schématique</span><span>T+{elapsed}s</span></div>
          </div>
        </div>
        <div className="vitals-grid">
          <div className="vital-tile"><span>FC</span><strong>{vitals.hr}</strong><small>batt/min</small><div className="vital-bar"><i style={{width:"54%"}}/></div></div>
          <div className="vital-tile"><span>FR</span><strong>{vitals.rr}</strong><small>mouv/min</small><div className="vital-bar"><i style={{width:"48%"}}/></div></div>
          <div className="vital-tile"><span>SpO₂</span><strong>{vitals.spo2}<sup>%</sup></strong><small>saturation simulée</small><div className="vital-bar"><i style={{width:"99%"}}/></div></div>
          <div className={`vital-tile consciousness ${seizureActive ? "alert" : ""}`}><span>ÉTAT OBSERVÉ</span><strong>{seizureActive ? "●" : "○"}</strong><small>{vitals.state}</small></div>
        </div>
        <div className="monitor-bottom"><div className="monitor-status"><span className={simRunning ? "pulse-dot live" : "pulse-dot"}/>{simRunning ? "Simulation en cours" : elapsed >= 60 ? "Simulation terminée" : "Simulation en pause"}</div><div className="monitor-controls"><button className="button primary" onClick={() => setSimRunning(!simRunning)} disabled={elapsed >= 60}>{simRunning ? <><Pause size={16}/> Pause</> : <><Play size={16}/> {elapsed === 0 ? "Démarrer" : "Reprendre"}</>}</button><button className="button secondary" onClick={() => {setElapsed(0);setSimRunning(false);setObserved(false);}}><RotateCcw size={16}/> Réinitialiser</button></div></div>
        {scenario?.id === "absence" && <div className={`event-banner ${seizureActive ? "event-active" : elapsed >= 20 ? "event-ended" : ""}`}><b>{seizureActive ? "Événement simulé : épisode de rupture de contact" : elapsed >= 20 ? "Fin de l'épisode simulé" : "Événement à observer"}</b><span>{seizureActive ? "Lina interrompt brièvement son activité et ne répond pas. Les paramètres affichés restent stables dans ce scénario pédagogique." : elapsed >= 20 ? "Le contact est retrouvé dans cette séquence fictive." : "Lancez la simulation pour observer la séquence. Dans une absence typique, les constantes peuvent rester inchangées."}</span></div>}
        <div className="observe-row"><span>Votre observation : <b>{observed ? "Épisode repéré et chronométré" : "Aucune observation enregistrée"}</b></span><button className="text-button" onClick={() => setObserved(true)} disabled={elapsed < 12 || observed}>Marquer l'épisode observé <CheckCircle2 size={16}/></button></div>
      </section>
      <div className="sim-grid">
        <section className="sim-main card">
          <div className="patient-card"><div className="patient-avatar">👧</div><div><span className="eyebrow">SITUATION CLINIQUE FICTIVE</span><b>{scenario.id === "absence" ? "Lina, 7 ans" : "Un enfant de 4 ans"}</b><p>{scenario.id === "absence" ? "L’enseignante remarque plusieurs épisodes brefs où Lina interrompt son activité, fixe devant elle et ne répond pas pendant quelques secondes, puis reprend ce qu’elle faisait." : "Un enfant présente un épisode pouvant évoquer une crise. Vous êtes invité à observer la situation et à réfléchir aux premières priorités."}</p></div></div>
          <div className="question-count">QUESTION {step+1}</div><h2 className="question">{current.question}</h2>
          <div className="answers">{current.options.map((option,i)=><button key={i} disabled={validated} className={`answer ${choice===i ? "chosen" : ""} ${validated && i===current.correct ? "correct" : ""} ${validated && choice===i && i!==current.correct ? "incorrect" : ""}`} onClick={() => setChoice(i)}><span className="answer-letter">{String.fromCharCode(65+i)}</span><span>{option}</span>{validated && i===current.correct && <CheckCircle2 size={19}/>}</button>)}</div>
          {validated && <div className={`feedback ${choice===current.correct ? "good" : "review"}`}><b>{choice===current.correct ? "Bonne réponse !" : "À revoir ensemble"}</b><p>{current.feedback}</p></div>}
          <div className="sim-actions">{!validated ? <button className="button primary" disabled={choice===null} onClick={validate}>Valider ma réponse <ArrowRight size={17}/></button> : <button className="button primary" onClick={next}>{step === steps.length-1 ? "Terminer la simulation" : "Continuer"} <ArrowRight size={17}/></button>}</div>
        </section>
        <aside className="sim-aside"><div className="card side-card"><div className="side-icon"><BookOpen size={20}/></div><h3>À propos du scénario</h3><p>{scenario.desc}</p><div className="side-meta"><span>Âge fictif</span><b>{scenario.id === "absence" ? "7 ans" : "4 ans"}</b></div><div className="side-meta"><span>Niveau</span><b>{scenario.level}</b></div><div className="side-meta"><span>Récompense</span><b>{scenario.xp} XP</b></div></div><div className="side-note"><ShieldCheck size={18}/><p>Les réponses proposées sont pédagogiques et ne constituent pas une conduite à tenir en urgence réelle.</p></div></aside>
      </div>
    </main>}

    {page === "complete" && <main className="container complete-page"><div className="complete-card card"><div className="complete-medal">✦</div><div className="eyebrow">SIMULATION TERMINÉE</div><h1>Bravo pour votre participation !</h1><p>Vous avez terminé ce scénario de démonstration. Prenez le temps de relire les explications et de consulter les ressources médicales validées.</p><div className="earned"><Sparkles size={18}/> +{scenario?.xp || 100} XP <span>· Badge « Observateur attentif »</span></div><button className="button primary" onClick={backHome}>Revenir aux simulations <ArrowRight size={17}/></button></div></main>}

    <footer><div className="container footer-inner"><div className="brand"><span className="brand-mark"><Activity size={20}/></span><span>Épi'Sim</span></div><span>Prototype de travail · Contenus à valider médicalement avant publication</span></div></footer>
  </div>;
}

export default App;