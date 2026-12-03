import { get, post, put, remove } from './api'

// Obtener asignaciones con los detalles de sus trabajos y empleados
export function obtenerAsignaciones() {
    return get('/api/asignaciones/con-detalles')
}

// Registrar una nueva asignación
export function crearAsignacion(asignacion) {
    return post('/api/asignaciones', asignacion)
}

// Actualizar una asignación existente
export function actualizarAsignacion(id, asignacion) {
    return put(`/api/asignaciones/${id}`, asignacion)
}

// Eliminar una asignación
export function eliminarAsignacion(id) {
    return remove(`/api/asignaciones/${id}`)
}
