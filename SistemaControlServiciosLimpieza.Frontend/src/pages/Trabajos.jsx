import { useCallback, useEffect, useState } from 'react'
import {
    obtenerTrabajos,
    crearTrabajo,
    actualizarTrabajo,
    eliminarTrabajo,
} from '../services/trabajoService'
import { obtenerClientes } from '../services/clienteService'
import { obtenerServicios } from '../services/servicioService'
import './Trabajos.css'

const formularioInicial = {
    clienteId: '',
    servicioId: '',
    serviceDate: '',
    cost: '',
    status: 'Pendiente',
}

function Trabajos() {
    const [trabajos, setTrabajos] = useState([])
    const [clientes, setClientes] = useState([])
    const [servicios, setServicios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [trabajoEditando, setTrabajoEditando] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)
    const [guardando, setGuardando] = useState(false)

    const cargarDatos = useCallback(async () => {
        try {
            const [
                respuestaTrabajos,
                respuestaClientes,
                respuestaServicios,
            ] = await Promise.all([
                obtenerTrabajos(),
                obtenerClientes(),
                obtenerServicios(),
            ])

            if (!respuestaTrabajos.success) {
                throw new Error(
                    respuestaTrabajos.message || 'No se pudieron cargar los trabajos.'
                )
            }

            if (!respuestaClientes.success) {
                throw new Error(
                    respuestaClientes.message || 'No se pudieron cargar los clientes.'
                )
            }

            if (!respuestaServicios.success) {
                throw new Error(
                    respuestaServicios.message || 'No se pudieron cargar los servicios.'
                )
            }

            setTrabajos(respuestaTrabajos.data || [])
            setClientes(respuestaClientes.data || [])
            setServicios(respuestaServicios.data || [])
            setError('')
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }, [])

    useEffect(() => {
        cargarDatos()
    }, [cargarDatos])

    function actualizarDatos() {
        setCargando(true)
        setError('')
        cargarDatos()
    }

    function abrirFormulario(trabajo = null) {
        setTrabajoEditando(trabajo)

        if (trabajo) {
            setFormulario({
                clienteId: trabajo.clienteId.toString(),
                servicioId: trabajo.servicioId.toString(),
                serviceDate: trabajo.serviceDate
                    ? trabajo.serviceDate.slice(0, 16)
                    : '',
                cost: trabajo.cost.toString(),
                status: trabajo.status,
            })
        } else {
            setFormulario(formularioInicial)
        }

        setMostrarFormulario(true)
        setError('')
    }

    function cerrarFormulario() {
        setMostrarFormulario(false)
        setTrabajoEditando(null)
        setFormulario(formularioInicial)
    }

    function manejarCambio(event) {
        const { name, value } = event.target

        setFormulario((actual) => {
            const nuevoFormulario = {
                ...actual,
                [name]: value,
            }

            // Al seleccionar un servicio, colocar su precio base como costo inicial.
            if (name === 'servicioId') {
                const servicioSeleccionado = servicios.find(
                    (servicio) => servicio.id === Number(value)
                )

                if (servicioSeleccionado) {
                    nuevoFormulario.cost = servicioSeleccionado.basePrice.toString()
                }
            }

            return nuevoFormulario
        })
    }

    async function guardarTrabajo(event) {
        event.preventDefault()

        try {
            setGuardando(true)
            setError('')

            const datosTrabajo = {
                clienteId: Number(formulario.clienteId),
                servicioId: Number(formulario.servicioId),
                serviceDate: formulario.serviceDate,
                cost: Number(formulario.cost),
                status: formulario.status.trim(),
            }

            let respuesta

            if (trabajoEditando) {
                respuesta = await actualizarTrabajo(
                    trabajoEditando.id,
                    {
                        id: trabajoEditando.id,
                        ...datosTrabajo,
                    }
                )
            } else {
                respuesta = await crearTrabajo(datosTrabajo)
            }

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo guardar el trabajo.'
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

    async function manejarEliminacion(trabajo) {
        const confirmar = window.confirm(
            `¿Estás seguro de que deseas eliminar el trabajo #${trabajo.id}?`
        )

        if (!confirmar) return

        try {
            setError('')

            const respuesta = await eliminarTrabajo(trabajo.id)

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo eliminar el trabajo.'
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

    function formatearCosto(costo) {
        return Number(costo).toLocaleString('es-DO', {
            style: 'currency',
            currency: 'DOP',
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
        <section className="trabajos-page">
            <div className="page-heading trabajos-heading">
                <div>
                    <span className="eyebrow">GESTIÓN</span>
                    <h1>Trabajos</h1>
                    <p>Administra los trabajos contratados por los clientes.</p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => abrirFormulario()}
                    disabled={clientes.length === 0 || servicios.length === 0}
                >
                    + Nuevo trabajo
                </button>
            </div>

            {error && (
                <div className="trabajos-error">
                    {error}
                </div>
            )}

            {!cargando && (clientes.length === 0 || servicios.length === 0) && (
                <div className="trabajos-notice">
                    Para registrar trabajos, primero debes tener al menos un cliente
                    y un servicio en sus respectivos catálogos.
                </div>
            )}

            <div className="trabajos-table-card">
                <div className="trabajos-table-header">
                    <div>
                        <h2>Listado de trabajos</h2>
                        <p>{trabajos.length} trabajos registrados</p>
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
                    <div className="trabajos-message">
                        Cargando trabajos...
                    </div>
                ) : trabajos.length === 0 ? (
                    <div className="trabajos-message">
                        No hay trabajos registrados.
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="trabajos-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Cliente</th>
                                    <th>Servicio</th>
                                    <th>Fecha</th>
                                    <th>Costo</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {trabajos.map((trabajo) => (
                                    <tr key={trabajo.id}>
                                        <td>#{trabajo.id}</td>

                                        <td className="trabajo-name">
                                            {trabajo.clienteName || '—'}
                                        </td>

                                        <td>
                                            {trabajo.servicioName || '—'}
                                        </td>

                                        <td>
                                            {formatearFecha(trabajo.serviceDate)}
                                        </td>

                                        <td>
                                            {formatearCosto(trabajo.cost)}
                                        </td>

                                        <td>
                                            <span
                                                className={`status-badge ${obtenerClaseEstado(trabajo.status)}`}
                                            >
                                                {trabajo.status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirFormulario(trabajo)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => manejarEliminacion(trabajo)}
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
                    <div className="trabajo-modal">
                        <div className="modal-header">
                            <div>
                                <span className="eyebrow">TRABAJOS</span>
                                <h2>
                                    {trabajoEditando
                                        ? 'Editar trabajo'
                                        : 'Nuevo trabajo'}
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

                        <form onSubmit={guardarTrabajo}>
                            <div className="form-group">
                                <label htmlFor="clienteId">Cliente *</label>
                                <select
                                    id="clienteId"
                                    name="clienteId"
                                    value={formulario.clienteId}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="">Selecciona un cliente</option>

                                    {clientes.map((cliente) => (
                                        <option
                                            key={cliente.id}
                                            value={cliente.id}
                                        >
                                            {cliente.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="servicioId">Servicio *</label>
                                <select
                                    id="servicioId"
                                    name="servicioId"
                                    value={formulario.servicioId}
                                    onChange={manejarCambio}
                                    required
                                >
                                    <option value="">Selecciona un servicio</option>

                                    {servicios.map((servicio) => (
                                        <option
                                            key={servicio.id}
                                            value={servicio.id}
                                        >
                                            {servicio.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="serviceDate">
                                    Fecha y hora *
                                </label>
                                <input
                                    id="serviceDate"
                                    name="serviceDate"
                                    type="datetime-local"
                                    value={formulario.serviceDate}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="cost">Costo (DOP) *</label>
                                <input
                                    id="cost"
                                    name="cost"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formulario.cost}
                                    onChange={manejarCambio}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="status">Estado *</label>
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
                                        : 'Guardar trabajo'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default Trabajos
