import { useCallback, useEffect, useState } from 'react'
import {
    obtenerServicios,
    crearServicio,
    actualizarServicio,
    eliminarServicio,
} from '../services/servicioService'
import './Servicios.css'

const formularioInicial = {
    name: '',
    description: '',
    basePrice: '',
}

function Servicios() {
    const [servicios, setServicios] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [servicioEditando, setServicioEditando] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)
    const [guardando, setGuardando] = useState(false)

    const cargarServicios = useCallback(async () => {
        try {
            const respuesta = await obtenerServicios()

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudieron cargar los servicios.'
                )
            }

            setServicios(respuesta.data || [])
            setError('')
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }, [])

    useEffect(() => {
        cargarServicios()
    }, [cargarServicios])

    function actualizarDatos() {
        setCargando(true)
        setError('')
        cargarServicios()
    }

    function abrirFormulario(servicio = null) {
        setServicioEditando(servicio)

        if (servicio) {
            setFormulario({
                name: servicio.name,
                description: servicio.description || '',
                basePrice: servicio.basePrice.toString(),
            })
        } else {
            setFormulario(formularioInicial)
        }

        setMostrarFormulario(true)
        setError('')
    }

    function cerrarFormulario() {
        setMostrarFormulario(false)
        setServicioEditando(null)
        setFormulario(formularioInicial)
    }

    function manejarCambio(event) {
        const { name, value } = event.target

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }))
    }

    async function guardarServicio(event) {
        event.preventDefault()

        try {
            setGuardando(true)
            setError('')

            const datosServicio = {
                name: formulario.name.trim(),
                description: formulario.description.trim(),
                basePrice: Number(formulario.basePrice),
            }

            let respuesta

            if (servicioEditando) {
                respuesta = await actualizarServicio(
                    servicioEditando.id,
                    {
                        id: servicioEditando.id,
                        ...datosServicio,
                    }
                )
            } else {
                respuesta = await crearServicio(datosServicio)
            }

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo guardar el servicio.'
                )
            }

            cerrarFormulario()
            setCargando(true)
            await cargarServicios()
        } catch (error) {
            setError(error.message)
        } finally {
            setGuardando(false)
        }
    }

    async function manejarEliminacion(servicio) {
        const confirmar = window.confirm(
            `¿Estás seguro de que deseas eliminar el servicio "${servicio.name}"?`
        )

        if (!confirmar) return

        try {
            setError('')

            const respuesta = await eliminarServicio(servicio.id)

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo eliminar el servicio.'
                )
            }

            setCargando(true)
            await cargarServicios()
        } catch (error) {
            setError(error.message)
        }
    }

    function formatearCosto(costo) {
        return Number(costo).toLocaleString('es-DO', {
            style: 'currency',
            currency: 'DOP',
        })
    }

    return (
        <section className="servicios-page">
            <div className="page-heading servicios-heading">
                <div>
                    <span className="eyebrow">GESTIÓN</span>
                    <h1>Servicios</h1>
                    <p>Administra el catálogo de servicios de limpieza.</p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => abrirFormulario()}
                >
                    + Nuevo servicio
                </button>
            </div>

            {error && (
                <div className="servicios-error">
                    {error}
                </div>
            )}

            <div className="servicios-table-card">
                <div className="servicios-table-header">
                    <div>
                        <h2>Catálogo de servicios</h2>
                        <p>{servicios.length} servicios registrados</p>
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
                    <div className="servicios-message">
                        Cargando servicios...
                    </div>
                ) : servicios.length === 0 ? (
                    <div className="servicios-message">
                        No hay servicios registrados.
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="servicios-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Descripción</th>
                                    <th>Precio base</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {servicios.map((servicio) => (
                                    <tr key={servicio.id}>
                                        <td>#{servicio.id}</td>

                                        <td className="servicio-name">
                                            {servicio.name}
                                        </td>

                                        <td className="servicio-description">
                                            {servicio.description || '—'}
                                        </td>

                                        <td>
                                            {formatearCosto(servicio.basePrice)}
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirFormulario(servicio)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => manejarEliminacion(servicio)}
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
                    <div className="servicio-modal">
                        <div className="modal-header">
                            <div>
                                <span className="eyebrow">CATÁLOGO</span>
                                <h2>
                                    {servicioEditando
                                        ? 'Editar servicio'
                                        : 'Nuevo servicio'}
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

                        <form onSubmit={guardarServicio}>
                            <div className="form-group">
                                <label htmlFor="name">
                                    Nombre del servicio *
                                </label>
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
                                <label htmlFor="description">
                                    Descripción
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formulario.description}
                                    onChange={manejarCambio}
                                    rows="3"
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="basePrice">
                                    Precio base (DOP) *
                                </label>
                                <input
                                    id="basePrice"
                                    name="basePrice"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={formulario.basePrice}
                                    onChange={manejarCambio}
                                    required
                                />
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
                                        : 'Guardar servicio'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default Servicios
