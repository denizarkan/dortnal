import styles from "./carousel-controls.module.css";

type CarouselControlsProps = {
  previousLabel: string;
  nextLabel: string;
  onMove: (direction: -1 | 1) => void;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
};

function ArrowHalf() {
  return (
    <svg viewBox="0 0 364 80" fill="none" stroke="currentColor" strokeWidth="8" aria-hidden="true">
      <path d="M57 4 7 40l50 36M99 13 62 40l37 27M7 40h357" />
    </svg>
  );
}

export function CarouselControls({ previousLabel, nextLabel, onMove, previousDisabled, nextDisabled }: CarouselControlsProps) {
  return (
    <div className={styles.carouselControls}>
      <button type="button" aria-label={previousLabel} disabled={previousDisabled} onClick={() => onMove(-1)}>
        <ArrowHalf />
      </button>
      <svg className={styles.carouselDiamond} viewBox="0 0 60 60" fill="currentColor" aria-hidden="true">
        <path d="M30 0 60 30 30 60 0 30Z" />
      </svg>
      <button type="button" aria-label={nextLabel} disabled={nextDisabled} onClick={() => onMove(1)}>
        <ArrowHalf />
      </button>
    </div>
  );
}
