import { useCallback, useEffect, useState } from 'react'
import {
    obtenerAsignaciones,
    crearAsignacion,
    actualizarAsignacion,
    eliminarAsignacion,
} from '../services/asignacionService'
import { obtenerTrabajos } from '../services/trabajoService'
import { obtenerEmpleados } from '../services/empleadoService'
import './Asignaciones.css'

const formularioInicial = {
    trabajoId: '',
    empleadoId: '',
    assignmentDate: '',
    status: 'Pendiente',
}

function Asignaciones() {
    const [asignaciones, setAsignaciones] = useState([])
    const [trabajos, setTrabajos] = useState([])
    const [empleados, setEmpleados] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [asignacionEditando, setAsignacionEditando] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)
    const [guardando, setGuardando] = useState(false)

    // Obtiene los datos sin modificar directamente los estados.
    const obtenerDatos = useCallback(async () => {
        const [
            respuestaAsignaciones,
            respuestaTrabajos,
            respuestaEmpleados,
        ] = await Promise.all([
            obtenerAsignaciones(),
            obtenerTrabajos(),
            obtenerEmpleados(),
        ])

        if (!respuestaAsignaciones.success) {
            throw new Error(
                respuestaAsignaciones.message ||
                'No se pudieron cargar las asignaciones.'
            )
        }

        if (!respuestaTrabajos.success) {
            throw new Error(
                respuestaTrabajos.message ||
                'No se pudieron cargar los trabajos.'
            )
        }

        if (!respuestaEmpleados.success) {
            throw new Error(
                respuestaEmpleados.message ||
                'No se pudieron cargar los empleados.'
            )
        }

        return {
            asignaciones: respuestaAsignaciones.data || [],
            trabajos: respuestaTrabajos.data || [],
            empleados: respuestaEmpleados.data || [],
        }
    }, [])

    // Carga los datos y actualiza los estados.
    const cargarDatos = useCallback(async () => {
        try {
            const datos = await obtenerDatos()

            setAsignaciones(datos.asignaciones)
            setTrabajos(datos.trabajos)
            setEmpleados(datos.empleados)
            setError('')
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }, [obtenerDatos])

    // Carga inicial de datos.
    useEffect(() => {
        let activo = true

        obtenerDatos()
            .then((datos) => {
                if (!activo) return

                setAsignaciones(datos.asignaciones)
                setTrabajos(datos.trabajos)
                setEmpleados(datos.empleados)
                setError('')
            })
            .catch((error) => {
                if (!activo) return

                setError(error.message)
            })
            .finally(() => {
                if (activo) {
                    setCargando(false)
                }
            })

        return () => {
            activo = false
        }
    }, [obtenerDatos])

    function actualizarDatos() {
        setCargando(true)
        setError('')
        cargarDatos()
    }

    function abrirFormulario(asignacion = null) {
        setAsignacionEditando(asignacion)

        if (asignacion) {
            setFormulario({
                trabajoId: asignacion.trabajoId.toString(),
                empleadoId: asignacion.empleadoId.toString(),
                assignmentDate: asignacion.assignmentDate
                    ? asignacion.assignmentDate.slice(0, 16)
                    : '',
                status: asignacion.status,
            })
        } else {
            setFormulario(formularioInicial)
        }

        setMostrarFormulario(true)
        setError('')
    }

    function cerrarFormulario() {
        setMostrarFormulario(false)
        setAsignacionEditando(null)
        setFormulario(formularioInicial)
    }

    function manejarCambio(event) {
        const { name, value } = event.target

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }))
    }

    async function guardarAsignacion(event) {
        event.preventDefault()

        try {
            setGuardando(true)
            setError('')

            const datosAsignacion = {
                trabajoId: Number(formulario.trabajoId),
                empleadoId: Number(formulario.empleadoId),
                assignmentDate: formulario.assignmentDate,
                status: formulario.status,
            }

            let respuesta

            if (asignacionEditando) {
                respuesta = await actualizarAsignacion(
                    asignacionEditando.id,
                    {
                        id: asignacionEditando.id,
                        ...datosAsignacion,
                    }
                )
            } else {
                respuesta = await crearAsignacion(datosAsignacion)
            }

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo guardar la asignación.'
                )
            }

            cerrarFormulario()
            setCargando(true)
            await cargarDatos()
        } catch (error) {
            setError(error.message)
        } finally {
            setGuardando(false)
        }
    }

    async function manejarEliminacion(asignacion) {
        const confirmar = window.confirm(
            `¿Estás seguro de que deseas eliminar la asignación #${asignacion.id}?`
        )

        if (!confirmar) return

        try {
            setError('')

            const respuesta = await eliminarAsignacion(asignacion.id)

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo eliminar la asignación.'
                )
            }

            setCargando(true)
            await cargarDatos()
        } catch (error) {
            setError(error.message)
        }
    }

    function formatearFecha(fecha) {
        if (!fecha) return '—'

        return new Date(fecha).toLocaleString('es-DO', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    function obtenerClaseEstado(estado = '') {
        const estadoNormalizado = estado.toLowerCase()

        if (estadoNormalizado.includes('complet')) {
            return 'status-completed'
        }

        if (estadoNormalizado.includes('proceso')) {
            return 'status-progress'
        }

        if (
            estadoNormalizado.includes('cancel') ||
            estadoNormalizado.includes('rechaz')
        ) {
            return 'status-cancelled'
        }

        return 'status-pending'
    }

    return (
        <section className="asignaciones-page">
            <div className="page-heading asignaciones-heading">
                <div>
                    <span className="eyebrow">GESTIÓN</span>
                    <h1>Asignaciones</h1>
                    <p>
                        Administra los empleados asignados a cada trabajo.
                    </p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => abrirFormulario()}
                    disabled={trabajos.length === 0 || empleados.length === 0}
                >
                    + Nueva asignación
                </button>
            </div>

            {error && (
                <div className="asignaciones-error">
                    {error}
                </div>
            )}

            {!cargando && (trabajos.length === 0 || empleados.length === 0) && (
                <div className="asignaciones-notice">
                    Para registrar asignaciones, primero debes tener al menos
                    un trabajo y un empleado registrados.
                </div>
            )}

            <div className="asignaciones-table-card">
                <div className="asignaciones-table-header">
                    <div>
                        <h2>Listado de asignaciones</h2>
                        <p>{asignaciones.length} asignaciones registradas</p>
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
                    <div className="asignaciones-message">
                        Cargando asignaciones...
                    </div>
                ) : asignaciones.length === 0 ? (
                    <div className="asignaciones-message">
                        No hay asignaciones registradas.
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="asignaciones-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Trabajo</th>
                                    <th>Cliente</th>
                                    <th>Servicio</th>
                                    <th>Empleado</th>
                                    <th>Fecha de asignación</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {asignaciones.map((asignacion) => (
                                    <tr key={asignacion.id}>
                                        <td>#{asignacion.id}</td>
                                        <td>#{asignacion.trabajoId}</td>

                                        <td className="asignacion-name">
                                            {asignacion.clienteName || '—'}
                                        </td>

                                        <td>
                                            {asignacion.servicioName || '—'}
                                        </td>

                                        <td className="asignacion-name">
                                            {asignacion.empleadoName || '—'}
                                        </td>

                                        <td>
                                            {formatearFecha(asignacion.assignmentDate)}
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${obtenerClaseEstado(asignacion.status)}`}
                                            >
                                                {asignacion.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirFormulario(asignacion)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => manejarEliminacion(asignacion)}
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
                    <div className="asignacion-modal">
                        <div className="modal-header">
                            <div>
                                <span className="eyebrow">ASIGNACIONES</span>
                                <h2>
                                    {asignacionEditando
                                        ? 'Editar asignación'
                                        : 'Nueva asignación'}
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

                        <form onSubmit={guardarAsignacion}>
                            <div className="form-group">
                                <label htmlFor="trabajoId">
                                    Trabajo *
                                </label>

                                <select
                                    id="trabajoId"
                                    name="trabajoId"
                                    value={formulario.trabajoId}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="">
                                        Selecciona un trabajo
                                    </option>

                                    {trabajos.map((trabajo) => (
                                        <option
                                            key={trabajo.id}
                                            value={trabajo.id}
                                        >
                                            #{trabajo.id} — {trabajo.clienteName || 'Cliente'} / {trabajo.servicioName || 'Servicio'}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="empleadoId">
                                    Empleado *
                                </label>

                                <select
                                    id="empleadoId"
                                    name="empleadoId"
                                    value={formulario.empleadoId}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="">
                                        Selecciona un empleado
                                    </option>

                                    {empleados.map((empleado) => (
                                        <option
                                            key={empleado.id}
                                            value={empleado.id}
                                        >
                                            {empleado.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="assignmentDate">
                                    Fecha y hora de asignación *
                                </label>

                                <input
                                    id="assignmentDate"
                                    name="assignmentDate"
                                    type="datetime-local"
                                    value={formulario.assignmentDate}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="status">
                                    Estado *
                                </label>

                                <select
                                    id="status"
                                    name="status"
                                    value={formulario.status}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="Pendiente">Pendiente</option>
                                    <option value="En proceso">En proceso</option>
                                    <option value="Completado">Completado</option>
                                    <option value="Cancelado">Cancelado</option>
                                </select>
                            </div>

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
                                    {guardando
                                        ? 'Guardando...'
                                        : 'Guardar asignación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default Asignaciones
