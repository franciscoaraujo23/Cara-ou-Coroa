// Gerador aleatório com semente (mulberry32). Com a mesma semente dá sempre a mesma
// sequência, o que é preciso para o eu alternativo e para os testes (D-23).
export function criarAleatorio(semente) {
  let a = semente >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
