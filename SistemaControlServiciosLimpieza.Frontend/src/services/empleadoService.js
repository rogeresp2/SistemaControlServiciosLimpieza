import { get, post, put, remove } from './api'

// Obtener todos los empleados
export function obtenerEmpleados() {
    return get('/api/empleados')
}

// Obtener un empleado por su ID
export function obtenerEmpleadoPorId(id) {
    return get(`/api/empleados/${id}`)
}

// Registrar un nuevo empleado
export function crearEmpleado(empleado) {
    return post('/api/empleados', empleado)
}

// Actualizar un empleado existente
export function actualizarEmpleado(id, empleado) {
    return put(`/api/empleados/${id}`, empleado)
}

// Eliminar un empleado
export function eliminarEmpleado(id) {
    return remove(`/api/empleados/${id}`)
}
