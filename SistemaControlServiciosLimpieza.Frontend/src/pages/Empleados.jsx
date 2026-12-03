import { useCallback, useEffect, useState } from 'react'
import {
    obtenerEmpleados,
    crearEmpleado,
    actualizarEmpleado,
    eliminarEmpleado,
} from '../services/empleadoService'
import './Empleados.css'

const formularioInicial = {
    name: '',
    phone: '',
    email: '',
    position: '',
}

function Empleados() {
    const [empleados, setEmpleados] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [empleadoEditando, setEmpleadoEditando] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)
    const [guardando, setGuardando] = useState(false)

    const cargarEmpleados = useCallback(async () => {
        try {
            const respuesta = await obtenerEmpleados()

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudieron cargar los empleados.'
                )
            }

            setEmpleados(respuesta.data || [])
            setError('')
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }, [])

    useEffect(() => {
        cargarEmpleados()
    }, [cargarEmpleados])

    function actualizarDatos() {
        setCargando(true)
        setError('')
        cargarEmpleados()
    }

    function abrirFormulario(empleado = null) {
        setEmpleadoEditando(empleado)

        if (empleado) {
            setFormulario({
                name: empleado.name,
                phone: empleado.phone || '',
                email: empleado.email || '',
                position: empleado.position || '',
            })
        } else {
            setFormulario(formularioInicial)
        }

        setMostrarFormulario(true)
        setError('')
    }

    function cerrarFormulario() {
        setMostrarFormulario(false)
        setEmpleadoEditando(null)
        setFormulario(formularioInicial)
    }

    function manejarCambio(event) {
        const { name, value } = event.target

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }))
    }

    async function guardarEmpleado(event) {
        event.preventDefault()

        try {
            setGuardando(true)
            setError('')

            if (empleadoEditando) {
                const respuesta = await actualizarEmpleado(
                    empleadoEditando.id,
                    {
                        id: empleadoEditando.id,
                        name: formulario.name,
                        phone: formulario.phone || null,
                        email: formulario.email || null,
                        position: formulario.position || null,
                        isActive: empleadoEditando.isActive,
                    }
                )

                if (!respuesta.success) {
                    throw new Error(
                        respuesta.message || 'No se pudo actualizar el empleado.'
                    )
                }
            } else {
                const respuesta = await crearEmpleado({
                    name: formulario.name,
                    phone: formulario.phone || null,
                    email: formulario.email || null,
                    position: formulario.position || null,
                })

                if (!respuesta.success) {
                    throw new Error(
                        respuesta.message || 'No se pudo registrar el empleado.'
                    )
                }
            }

            cerrarFormulario()
            setCargando(true)
            await cargarEmpleados()
        } catch (error) {
            setError(error.message)
        } finally {
            setGuardando(false)
        }
    }

    async function manejarEliminacion(empleado) {
        const confirmar = window.confirm(
            `¿Estás seguro de que deseas eliminar a ${empleado.name}?`
        )

        if (!confirmar) return

        try {
            setError('')

            const respuesta = await eliminarEmpleado(empleado.id)

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo eliminar el empleado.'
                )
            }

            setCargando(true)
            await cargarEmpleados()
        } catch (error) {
            setError(error.message)
        }
    }

    return (
        <section className="empleados-page">
            <div className="page-heading empleados-heading">
                <div>
                    <span className="eyebrow">GESTIÓN</span>
                    <h1>Empleados</h1>
                    <p>Administra los empleados registrados en el sistema.</p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => abrirFormulario()}
                >
                    + Nuevo empleado
                </button>
            </div>

            {error && (
                <div className="empleados-error">
                    {error}
                </div>
            )}

            <div className="empleados-table-card">
                <div className="empleados-table-header">
                    <div>
                        <h2>Listado de empleados</h2>
                        <p>{empleados.length} empleados registrados</p>
                    </div>

                    <button
                        className="btn-secondary"
                        onClick={actualizarDatos}
                        disabled={cargando}
                    >
                        ↻ Actualizar
                    </button>
                </div>

                {cargando ? (
                    <div className="empleados-message">
                        Cargando empleados...
                    </div>
                ) : empleados.length === 0 ? (
                    <div className="empleados-message">
                        No hay empleados registrados.
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="empleados-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Teléfono</th>
                                    <th>Correo electrónico</th>
                                    <th>Puesto</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {empleados.map((empleado) => (
                                    <tr key={empleado.id}>
                                        <td>#{empleado.id}</td>
                                        <td className="empleado-name">
                                            {empleado.name}
                                        </td>
                                        <td>{empleado.phone || '—'}</td>
                                        <td>{empleado.email || '—'}</td>
                                        <td>{empleado.position || '—'}</td>
                                        <td>
                                            <span
                                                className={`status-badge ${empleado.isActive ? 'status-active' : 'status-inactive'}`}
                                            >
                                                {empleado.isActive ? 'Activo' : 'Inactivo'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirFormulario(empleado)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => manejarEliminacion(empleado)}
                                                >
                                                    Eliminar
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {mostrarFormulario && (
                <div className="modal-overlay">
                    <div className="empleado-modal">
                        <div className="modal-header">
                            <div>
                                <span className="eyebrow">EMPLEADOS</span>
                                <h2>
                                    {empleadoEditando ? 'Editar empleado' : 'Nuevo empleado'}
                                </h2>
                            </div>

                            <button
                                className="modal-close"
                                onClick={cerrarFormulario}
                                type="button"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={guardarEmpleado}>
                            <div className="form-group">
                                <label htmlFor="name">Nombre *</label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    value={formulario.name}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="phone">Teléfono</label>
                                <input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={formulario.phone}
                                    onChange={manejarCambio}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="email">Correo electrónico</label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={formulario.email}
                                    onChange={manejarCambio}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="position">Puesto</label>
                                <input
                                    id="position"
                                    name="position"
                                    type="text"
                                    value={formulario.position}
                                    onChange={manejarCambio}
                                />
                            </div>

                            {error && (
                                <div className="empleados-error">
                                    {error}
                                </div>
                            )}

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={cerrarFormulario}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={guardando}
                                >
                                    {guardando ? 'Guardando...' : 'Guardar empleado'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default Empleados
