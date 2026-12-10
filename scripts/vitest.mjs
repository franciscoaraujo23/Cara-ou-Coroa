// No Windows, se o terminal abrir em "d:\" (minúscula), o Vitest carrega módulos
// duplicados e os testes falham sem correr. Mudar para o caminho real ("D:\") resolve.
import { realpathSync } from 'node:fs'
import { spawnSync } from 'node:child_process'

const real = realpathSync.native(process.cwd())
const caminho = /^[a-z]:/.test(real) ? real[0].toUpperCase() + real.slice(1) : real
process.chdir(caminho)
const resultado = spawnSync('npx', ['vitest', ...process.argv.slice(2)], { stdio: 'inherit', shell: true })
process.exit(resultado.status ?? 1)
