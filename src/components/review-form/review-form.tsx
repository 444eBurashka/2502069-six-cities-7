import {Fragment, useRef, useState, type FormEvent} from 'react';
import type {NewReview} from '../../types/review';

const MIN_REVIEW_LENGTH = 50;
const MAX_REVIEW_LENGTH = 300;

const ratings = [
  {value: 5, label: 'perfect'},
  {value: 4, label: 'good'},
  {value: 3, label: 'not bad'},
  {value: 2, label: 'badly'},
  {value: 1, label: 'terribly'},
];

type ReviewFormProps = {
  onSubmit: (review: NewReview) => Promise<void>;
};

function ReviewForm({onSubmit}: ReviewFormProps): JSX.Element {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pendingRef = useRef(false);
  const comment = review.trim();
  const canSubmit = rating > 0 && comment.length >= MIN_REVIEW_LENGTH && comment.length <= MAX_REVIEW_LENGTH;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setIsSubmitting(true);
    setHasError(false);
    try {
      await onSubmit({comment, rating});
      setRating(0);
      setReview('');
    } catch {
      setHasError(true);
    } finally {
      pendingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <form className="reviews__form form" onSubmit={(event) => {
      void handleSubmit(event);
    }}
    >
      <label className="reviews__label form__label" htmlFor="review">Your review</label>
      <div className="reviews__rating-form form__rating">
        {ratings.map(({value, label}) => (
          <Fragment key={value}>
            <input
              className="form__rating-input visually-hidden"
              name="rating"
              value={value}
              id={`rating-${value}`}
              type="radio"
              checked={rating === value}
              disabled={isSubmitting}
              onChange={() => setRating(value)}
            />
            <label htmlFor={`rating-${value}`} className="reviews__rating-label form__rating-label" title={label}>
              <svg className="form__star-image" width="37" height="33">
                <use xlinkHref="#icon-star"></use>
              </svg>
              <span className="visually-hidden">{label}</span>
            </label>
          </Fragment>
        ))}
      </div>
      <textarea
        className="reviews__textarea form__textarea"
        id="review"
        name="review"
        placeholder="Tell how was your stay, what you like and what can be improved"
        value={review}
        maxLength={MAX_REVIEW_LENGTH}
        disabled={isSubmitting}
        onChange={(event) => setReview(event.target.value)}
      />
      {hasError && <p role="alert">Could not send your review. Try again.</p>}
      <div className="reviews__button-wrapper">
        <p className="reviews__help">
          To submit review please make sure to set <span className="reviews__star">rating</span> and describe your stay with at least <b className="reviews__text-amount">{MIN_REVIEW_LENGTH} characters</b>.
        </p>
        <button className="reviews__submit form__submit button" type="submit" disabled={!canSubmit || isSubmitting}>Submit</button>
      </div>
    </form>
  );
}

export default ReviewForm;
