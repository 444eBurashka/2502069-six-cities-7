import {memo, useId, useRef, useState} from 'react';
import {SortOrder} from '../../utils/sort-offers';
import './sorting-options.css';

type SortingOptionsProps = {
  value: SortOrder;
  onChange: (value: SortOrder) => void;
};

const SortingOptions = memo(({value, onChange}: SortingOptionsProps): JSX.Element => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const optionsId = useId();

  return (
    <div
      className="places__sorting"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <span className="places__sorting-caption">Sort by</span>
      <button
        className="places__sorting-type"
        type="button"
        ref={buttonRef}
        aria-expanded={isOpen}
        aria-controls={optionsId}
        onClick={() => setIsOpen(!isOpen)}
      >
        {value}
        <svg className="places__sorting-arrow" width="7" height="4" aria-hidden="true">
          <use xlinkHref="#icon-arrow-select"></use>
        </svg>
      </button>
      <ul
        className={isOpen ? 'places__options places__options--custom places__options--opened' : 'places__options places__options--custom'}
        id={optionsId}
        hidden={!isOpen}
      >
        {Object.values(SortOrder).map((option) => (
          <li key={option}>
            <button
              className={option === value ? 'places__option places__option--active' : 'places__option'}
              type="button"
              aria-pressed={option === value}
              onClick={() => {
                onChange(option);
                setIsOpen(false);
                buttonRef.current?.focus();
              }}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});

SortingOptions.displayName = 'SortingOptions';

export default SortingOptions;
