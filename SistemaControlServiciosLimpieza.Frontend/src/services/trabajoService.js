import { get, post, put, remove } from './api'

// Obtener todos los trabajos
export function obtenerTrabajos() {
    return get('/api/trabajos')
}

// Obtener un trabajo por su ID
export function obtenerTrabajoPorId(id) {
    return get(`/api/trabajos/${id}`)
}

// Registrar un nuevo trabajo
export function crearTrabajo(trabajo) {
    return post('/api/trabajos', trabajo)
}

// Actualizar un trabajo existente
export function actualizarTrabajo(id, trabajo) {
    return put(`/api/trabajos/${id}`, trabajo)
}

// Eliminar un trabajo
export function eliminarTrabajo(id) {
    return remove(`/api/trabajos/${id}`)
}
