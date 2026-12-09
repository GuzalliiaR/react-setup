export default function SearchBar() {
  return (
    <section>
      <input type="text" />
      <button type="button">Search</button>
      <select name="units" id="units" aria-label="Units">
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>
    </section>
  );
}
