export function formatFacultyName(value = "") {
  const name = value.trim();
  const half = name.length / 2;
  const repeated = name.length % 2 === 0 && name.slice(0, half) === name.slice(half);
  return (repeated ? name.slice(0, half) : name).replace(/^(Prof\.|Dr\.)([^\s])/i, "$1 $2");
}
