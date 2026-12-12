import { get, post, put, remove } from './api'

// Obtener todos los servicios del catálogo
export function obtenerServicios() {
    return get('/api/servicios')
}

// Obtener un servicio por su ID
export function obtenerServicioPorId(id) {
    return get(`/api/servicios/${id}`)
}

// Registrar un nuevo servicio
export function crearServicio(servicio) {
    return post('/api/servicios', servicio)
}

// Actualizar un servicio existente
export function actualizarServicio(id, servicio) {
    return put(`/api/servicios/${id}`, servicio)
}

// Eliminar un servicio
export function eliminarServicio(id) {
    return remove(`/api/servicios/${id}`)
}
