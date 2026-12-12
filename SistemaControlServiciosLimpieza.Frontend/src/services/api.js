
const API_URL = import.meta.env.VITE_API_URL

async function apiRequest(endpoint, options = {}) {
    if (!API_URL) {
        throw new Error('La dirección de la API no está configurada.')
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            Accept: 'application/json',
            ...(options.body && { 'Content-Type': 'application/json' }),
            ...options.headers,
        },
    })

    const responseText = await response.text()

    let data = null

    if (responseText) {
        try {
            data = JSON.parse(responseText)
        } catch {
            data = responseText
        }
    }

    if (!response.ok) {
        throw new Error(
            data?.message ||
            data?.title ||
            `Error en la solicitud: ${response.status}`
        )
    }

    return data
}

export function get(endpoint) {
    return apiRequest(endpoint)
}

export function post(endpoint, data) {
    return apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(data),
    })
}

export function put(endpoint, data) {
    return apiRequest(endpoint, {
        method: 'PUT',
        body: JSON.stringify(data),
    })
}

export function remove(endpoint) {
    return apiRequest(endpoint, {
        method: 'DELETE',
    })
}
