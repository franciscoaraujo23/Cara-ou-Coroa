// Pedidos HTTP com fetch (DWF M04). No GitHub Pages só há ficheiros estáticos,
// por isso o jogo usa apenas o get para ler os JSON de public/data/.
// Os outros métodos ficam para o caso de se usar o JSON Server em desenvolvimento.

async function pedido(apiBaseUrl, endpoint, opcoes) {
  try {
    const response = await fetch(`${apiBaseUrl}/${endpoint}`, opcoes)
    return await handleResponse(response)
  } catch (error) {
    console.error(`Erro no pedido a ${endpoint}:`, error)
    throw error
  }
}

function comCorpo(metodo, data) {
  return {
    method: metodo,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  }
}

export function get(apiBaseUrl, endpoint) {
  return pedido(apiBaseUrl, endpoint)
}

export function post(apiBaseUrl, endpoint, data) {
  return pedido(apiBaseUrl, endpoint, comCorpo('POST', data))
}

export function put(apiBaseUrl, endpoint, data) {
  return pedido(apiBaseUrl, endpoint, comCorpo('PUT', data))
}

export function patch(apiBaseUrl, endpoint, data) {
  return pedido(apiBaseUrl, endpoint, comCorpo('PATCH', data))
}

export function del(apiBaseUrl, endpoint) {
  return pedido(apiBaseUrl, endpoint, { method: 'DELETE' })
}

export async function handleResponse(response) {
  if (!response.ok) {
    const mensagem = await response.text()
    throw new Error(`O pedido falhou com o estado ${response.status}: ${mensagem}`)
  }
  // Uma resposta vazia não é JSON válido: devolver null.
  const texto = await response.text()
  return texto ? JSON.parse(texto) : null
}
