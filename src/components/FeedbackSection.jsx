import React, { useState } from 'react';

export default function FeedbackSection({ feedbacks, onAddFeedback, onDeleteFeedback }) {
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [profile, setProfile] = useState('Parent');
  const [category, setCategory] = useState('Général');
  const [clarity, setClarity] = useState('');
  const [bugReport, setBugReport] = useState('');
  const [medicalNote, setMedicalNote] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const parts = [];
    if (clarity.trim()) parts.push(`Clarté : ${clarity.trim()}`);
    if (bugReport.trim()) parts.push(`Bug : ${bugReport.trim()}`);
    if (medicalNote.trim()) parts.push(`Remarque médicale : ${medicalNote.trim()}`);
    if (comment.trim()) parts.push(comment.trim());
    if (parts.length === 0) return;

    onAddFeedback({
      id: `fb-${Date.now()}`,
      rating,
      author: author.trim() || 'Anonyme',
      profile,
      category,
      clarity: clarity.trim(),
      bugReport: bugReport.trim(),
      medicalNote: medicalNote.trim(),
      comment: parts.join(' | '),
      createdAt: new Date().toLocaleDateString('fr-FR')
    });
    setClarity('');
    setBugReport('');
    setMedicalNote('');
    setComment('');
    setRating(5);
  };

  const average =
    feedbacks.length > 0
      ? (feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)
      : null;

  return (
    <section className="builder-card">
      <div className="builder-header">
        <div>
          <h2>Bêta-test &amp; Avis — Épi'Sim 1.5 Blue Bêta</h2>
          <p className="muted">
            Retours précis (profil, clarté, bug, remarque médicale) sauvegardés localement avant la 2.0.
          </p>
        </div>
        {average && (
          <span className="age-pill">
            Note moyenne : {average} / 5 ({feedbacks.length} avis)
          </span>
        )}
      </div>
      <form onSubmit={handleSubmit} className="creator-form">
        <div className="star-row">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`star-btn ${n <= rating ? 'active' : ''}`}
              onClick={() => setRating(n)}
            >
              ★
            </button>
          ))}
          <span className="muted" style={{ marginLeft: 8 }}>
            {rating} / 5
          </span>
        </div>

        <div className="form-grid">
          <label>
            Profil Bêta-testeur
            <select value={profile} onChange={(e) => setProfile(e.target.value)}>
              <option value="Parent">Parent</option>
              <option value="Pro petite enfance-école">Pro petite enfance-école</option>
              <option value="Soignant">Soignant</option>
            </select>
          </label>
          <label>
            Pseudo / Prénom
            <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Ex. Alex" />
          </label>
          <label>
            Catégorie
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Général">Général</option>
              <option value="Scénarios & Pièges">Scénarios & Pièges</option>
              <option value="Chrono & accélération">Chrono & accélération</option>
              <option value="Appel 15 / 112">Appel 15 / 112</option>
              <option value="Espaces Familles / Pro">Espaces Familles / Pro</option>
              <option value="Courbes & Stats">Courbes & Stats</option>
            </select>
          </label>
        </div>

        <div className="form-grid" style={{ marginTop: 12 }}>
          <label>
            Clarté (court)
            <input
              type="text"
              value={clarity}
              onChange={(e) => setClarity(e.target.value)}
              placeholder="Ex. Très clair sur mobile"
            />
          </label>
          <label>
            Bug repéré (court)
            <input
              type="text"
              value={bugReport}
              onChange={(e) => setBugReport(e.target.value)}
              placeholder="Ex. Bouton trop bas sur petit écran"
            />
          </label>
          <label>
            Remarque médicale (court)
            <input
              type="text"
              value={medicalNote}
              onChange={(e) => setMedicalNote(e.target.value)}
              placeholder="Ex. Préciser la surveillance de la cyanose"
            />
          </label>
        </div>

        <label style={{ marginTop: 12 }}>
          Commentaire libre (optionnel)
          <textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        <button type="submit" className="primary-btn btn-blue-beta" style={{ marginTop: 14 }}>
          Envoyer mon retour Bêta
        </button>
      </form>

      {feedbacks.length > 0 && (
        <div className="custom-list">
          <h3>Retours enregistrés ({feedbacks.length})</h3>
          <ul className="feedback-list">
            {feedbacks.map((fb) => (
              <li key={fb.id} className="feedback-item">
                <div className="feedback-item-top">
                  <span>
                    <strong className="stars-inline">
                      {'★'.repeat(fb.rating)}
                      {'☆'.repeat(5 - fb.rating)}
                    </strong>{' '}
                    · <strong>{fb.author}</strong>
                    {fb.profile && (
                      <>
                        {' '}· <span className="tag">{fb.profile}</span>
                      </>
                    )}{' '}
                    · <span className="tag">{fb.category}</span> ·{' '}
                    <span className="muted">{fb.createdAt}</span>
                  </span>
                  <button type="button" className="ghost-btn" onClick={() => onDeleteFeedback(fb.id)}>
                    Supprimer
                  </button>
                </div>
                <p style={{ margin: '6px 0 0' }}>{fb.comment}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
