import { get, post, put, remove } from './api'

// Obtener todos los clientes
export function obtenerClientes() {
    return get('/api/clientes')
}

// Obtener un cliente por su ID
export function obtenerClientePorId(id) {
    return get(`/api/clientes/${id}`)
}

// Registrar un nuevo cliente
export function crearCliente(cliente) {
    return post('/api/clientes', cliente)
}

// Actualizar un cliente existente
export function actualizarCliente(id, cliente) {
    return put(`/api/clientes/${id}`, cliente)
}

// Eliminar un cliente
export function eliminarCliente(id) {
    return remove(`/api/clientes/${id}`)
}
