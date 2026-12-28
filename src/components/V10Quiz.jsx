import React, { useState } from 'react';

const QUESTIONS = [
  { q: "Lorsqu'un épisode commence, quelle information faut-il relever en premier ?", a: ["L'heure de début", "La couleur préférée de l'enfant", "Attendre la fin pour estimer la durée"], correct: 0, why: "Chronométrer dès le début permet de transmettre une durée fiable." },
  { q: "Pendant un épisode, quelle attitude générale est la plus adaptée ?", a: ["Garder son calme et sécuriser l'environnement", "Maintenir les mouvements de l'enfant", "Faire boire immédiatement"], correct: 0, why: "On protège l'enfant des dangers et on évite de contraindre ses mouvements ou de lui donner à boire pendant l'épisode." },
  { q: "Une réponse piège fréquente consiste à…", a: ["Noter ce qui a été observé", "Supposer que tous les épisodes se ressemblent", "Transmettre la durée"], correct: 1, why: "Les manifestations et consignes peuvent varier : il faut observer et suivre le protocole individualisé." },
  { q: "Après l'épisode, que faut-il faire ?", a: ["Considérer automatiquement que tout est terminé", "Surveiller l'état de l'enfant et transmettre les observations", "Reprendre immédiatement toutes les activités"], correct: 1, why: "La surveillance après l'épisode et une transmission factuelle sont importantes." },
  { q: "Si un protocole individualisé (PAI ou consignes médicales) existe…", a: ["On le suit et on vérifie qu'il correspond à la situation", "On le remplace par un conseil trouvé en ligne", "On improvise une dose de médicament"], correct: 0, why: "Les décisions de soins et traitements doivent suivre les prescriptions et le protocole validé, jamais être improvisées." },
  { q: "Quelle information est utile lors d'une transmission ?", a: ["Des faits observés, la durée et le contexte", "Une supposition présentée comme certaine", "Uniquement le ressenti de l'observateur"], correct: 0, why: "Une transmission précise distingue les faits observés des interprétations." },
  { q: "Quand faut-il demander une aide urgente ?", a: ["Uniquement si un témoin est inquiet", "En présence de signes de gravité ou selon les seuils du protocole", "Jamais si l'enfant a déjà eu un épisode"], correct: 1, why: "Les signes de gravité et les seuils du protocole doivent guider l'appel aux secours. En cas de doute sérieux, demander une aide médicale." },
  { q: "Quel est le rôle d'Épi'Sim ?", a: ["Remplacer le médecin", "Poser un diagnostic", "Aider à s'entraîner, sans remplacer les consignes médicales"], correct: 2, why: "Épi'Sim est un outil pédagogique et ne remplace ni un avis médical ni un protocole personnalisé." }
];

export default function V10Quiz() {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [show, setShow] = useState(false);
  const q = QUESTIONS[index];
  const choose = (choice) => { if (answers[index] !== undefined) return; setAnswers(v => ({ ...v, [index]: choice })); setShow(true); };
  const score = QUESTIONS.filter((item, i) => answers[i] === item.correct).length;
  const restart = () => { setIndex(0); setAnswers({}); setShow(false); };
  return <section className="v10-quiz card">
    <div className="card-meta"><span className="tag">Nouveauté V10</span><span className="xp-tag">{index + 1} / {QUESTIONS.length}</span></div>
    <h2>Questions pièges — entraînement</h2>
    <p className="muted">Certaines propositions sont volontairement trompeuses. Une explication accompagne chaque réponse.</p>
    <h3>{q.q}</h3>
    <div className="choices">{q.a.map((answer, i) => <button key={i} className={`choice-btn ${show && i === q.correct ? 'recommended-choice' : ''} ${show && answers[index] === i && i !== q.correct ? 'wrong-choice' : ''}`} onClick={() => choose(i)} disabled={show}>{answer}</button>)}</div>
    {show && <div className="guide-banner"><strong>{answers[index] === q.correct ? 'Bonne réponse !' : 'Pas tout à fait.'}</strong><p>{q.why}</p></div>}
    <div className="card-btn-group">{show && index < QUESTIONS.length - 1 && <button className="primary-btn" onClick={() => { setIndex(v => v + 1); setShow(false); }}>Question suivante →</button>}{show && index === QUESTIONS.length - 1 && <button className="primary-btn" onClick={restart}>Recommencer</button>}</div>
    {Object.keys(answers).length === QUESTIONS.length && <p className="score">Résultat : {score} / {QUESTIONS.length} bonnes réponses ({Math.round(score / QUESTIONS.length * 100)} %)</p>}
  </section>;
}
