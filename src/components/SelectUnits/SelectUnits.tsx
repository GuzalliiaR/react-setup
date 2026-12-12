import type { Units } from '../../types/weather';
import styles from './SelectUnits.module.css';

interface SelectUnitsProps {
  unit: Units;
  setUnit: (unit: Units) => void;
}

export default function SelectUnits(props: SelectUnitsProps) {
  const { unit, setUnit } = props;
  return (
    <select
      name="unit"
      id="units"
      aria-label="Units"
      className={styles.units}
      value={unit}
      onChange={(e) => {
        const value = e.target.value;
        if (value === 'metric' || value === 'imperial') {
          setUnit(value);
        }
      }}
    >
      <option value="metric">Metric (°C)</option>
      <option value="imperial">Imperial (°F)</option>
    </select>
  );
}
