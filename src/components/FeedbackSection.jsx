import React, { useState } from 'react';

export default function FeedbackSection({ feedbacks, onAddFeedback, onDeleteFeedback }) {
  const [rating, setRating] = useState(5);
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Général');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddFeedback({
      id: `fb-${Date.now()}`,
      rating,
      author: author.trim() || 'Anonyme',
      category,
      comment: comment.trim(),
      createdAt: new Date().toLocaleDateString('fr-FR')
    });
    setComment('');
    setRating(5);
  };

  const average =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : null;

  return (
    <section className="builder-card">
      <div className="builder-header">
        <div>
          <h2>Donner un avis sur Épi'Sim V8 (Alpha 1.0)</h2>
          <p className="muted">
            Ton retour aide à améliorer la version Alpha. Les avis sont sauvegardés localement dans ton navigateur.
          </p>
        </div>
        {average && (
          <span className="age-pill">Note moyenne : {average} / 5 ({feedbacks.length} avis)</span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="creator-form">
        <div className="star-row" role="radiogroup" aria-label="Note sur 5">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              className={`star-btn ${n <= rating ? 'active' : ''}`}
              onClick={() => setRating(n)}
              aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
            >
              ★
            </button>
          ))}
          <span className="muted" style={{ marginLeft: 8 }}>{rating} / 5</span>
        </div>

        <div className="form-grid">
          <label>
            Pseudo / Prénom (facultatif)
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Ex. Alex"
            />
          </label>
          <label>
            Catégorie
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Général">Général</option>
              <option value="Scénarios">Scénarios</option>
              <option value="Normes / RCP / PLS">Normes / RCP / PLS</option>
              <option value="Interface">Interface</option>
              <option value="Bug / Idée">Bug / Idée</option>
            </select>
          </label>
        </div>

        <label style={{ marginTop: 12 }}>
          Ton avis ou ta suggestion
          <textarea
            rows="3"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ce que tu aimes, ce qui manque, ce qu'on peut améliorer pour la prochaine version..."
            required
          />
        </label>

        <button type="submit" className="primary-btn" style={{ marginTop: 14 }}>
          Envoyer mon avis
        </button>
      </form>

      {feedbacks.length > 0 && (
        <div className="custom-list">
          <h3>Avis enregistrés ({feedbacks.length})</h3>
          <ul className="feedback-list">
            {feedbacks.map((fb) => (
              <li key={fb.id} className="feedback-item">
                <div className="feedback-item-top">
                  <span>
                    <strong className="stars-inline">{'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}</strong>{' '}
                    · <strong>{fb.author}</strong> · <span className="tag">{fb.category}</span> ·{' '}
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
