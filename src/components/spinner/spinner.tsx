import './spinner.css';

function Spinner(): JSX.Element {
  return (
    <div className="loading-spinner" role="status">
      <span className="loading-spinner__icon" aria-hidden="true"></span>
      Loading offers…
    </div>
  );
}

export default Spinner;
