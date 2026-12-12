/**
 * Iniciales del nombre para la foto de perfil vacía: primera letra de la primera y de la última palabra (máximo 2), en mayúscula.
 * "Camila Prueba" → "CP"; "Ana" → "A"; "María José Pérez Soto" → "MS". Solo cuenta letras (se ignoran símbolos y números sueltos).
 * Sin letras devuelve "" (el que lo dibuja decide qué mostrar). Función pura.
 */
export function nameInitials(name: string | null | undefined): string {
  const words = (name ?? '')
    .split(/\s+/)
    .map((w) => Array.from(w).find((ch) => /\p{L}/u.test(ch)))
    .filter((ch): ch is string => !!ch);
  if (words.length === 0) return '';
  const first = words[0];
  const last = words.length > 1 ? words[words.length - 1] : '';
  return (first + last).toLocaleUpperCase('es');
}
