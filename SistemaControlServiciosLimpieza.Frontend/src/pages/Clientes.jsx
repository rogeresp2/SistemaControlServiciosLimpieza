import { useCallback, useEffect, useState } from 'react'
import {
    obtenerClientes,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
} from '../services/clienteService'
import './Clientes.css'

const formularioInicial = {
    name: '',
    phone: '',
    email: '',
}

function Clientes() {
    const [clientes, setClientes] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState('')
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [clienteEditando, setClienteEditando] = useState(null)
    const [formulario, setFormulario] = useState(formularioInicial)
    const [guardando, setGuardando] = useState(false)

    const cargarClientes = useCallback(async () => {
        try {
            const respuesta = await obtenerClientes()

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudieron cargar los clientes.'
                )
            }

            setClientes(respuesta.data || [])
            setError('')
        } catch (error) {
            setError(error.message)
        } finally {
            setCargando(false)
        }
    }, [])

    useEffect(() => {
        cargarClientes()
    }, [cargarClientes])

    function actualizarDatos() {
        setCargando(true)
        setError('')
        cargarClientes()
    }

    function abrirFormulario(cliente = null) {
        setClienteEditando(cliente)

        if (cliente) {
            setFormulario({
                name: cliente.name,
                phone: cliente.phone || '',
                email: cliente.email || '',
            })
        } else {
            setFormulario(formularioInicial)
        }

        setMostrarFormulario(true)
        setError('')
    }

    function cerrarFormulario() {
        setMostrarFormulario(false)
        setClienteEditando(null)
        setFormulario(formularioInicial)
    }

    function manejarCambio(event) {
        const { name, value } = event.target

        setFormulario((actual) => ({
            ...actual,
            [name]: value,
        }))
    }

    async function guardarCliente(event) {
        event.preventDefault()

        try {
            setGuardando(true)
            setError('')

            if (clienteEditando) {
                const respuesta = await actualizarCliente(
                    clienteEditando.id,
                    {
                        id: clienteEditando.id,
                        name: formulario.name,
                        phone: formulario.phone || null,
                        email: formulario.email || null,
                        isActive: clienteEditando.isActive,
                    }
                )

                if (!respuesta.success) {
                    throw new Error(
                        respuesta.message || 'No se pudo actualizar el cliente.'
                    )
                }
            } else {
                const respuesta = await crearCliente({
                    name: formulario.name,
                    phone: formulario.phone || null,
                    email: formulario.email || null,
                })

                if (!respuesta.success) {
                    throw new Error(
                        respuesta.message || 'No se pudo registrar el cliente.'
                    )
                }
            }

            cerrarFormulario()
            setCargando(true)
            await cargarClientes()
        } catch (error) {
            setError(error.message)
        } finally {
            setGuardando(false)
        }
    }

    async function manejarEliminacion(cliente) {
        const confirmar = window.confirm(
            `¿Estás seguro de que deseas eliminar a ${cliente.name}?`
        )

        if (!confirmar) return

        try {
            setError('')

            const respuesta = await eliminarCliente(cliente.id)

            if (!respuesta.success) {
                throw new Error(
                    respuesta.message || 'No se pudo eliminar el cliente.'
                )
            }

            setCargando(true)
            await cargarClientes()
        } catch (error) {
            setError(error.message)
        }
    }

    return (
        <section className="clientes-page">
            <div className="page-heading clientes-heading">
                <div>
                    <span className="eyebrow">GESTIÓN</span>
                    <h1>Clientes</h1>
                    <p>Administra los clientes registrados en el sistema.</p>
                </div>

                <button
                    className="btn-primary"
                    onClick={() => abrirFormulario()}
                >
                    + Nuevo cliente
                </button>
            </div>

            {error && (
                <div className="clientes-error">
                    {error}
                </div>
            )}

            <div className="clientes-table-card">
                <div className="clientes-table-header">
                    <div>
                        <h2>Listado de clientes</h2>
                        <p>{clientes.length} clientes registrados</p>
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
                    <div className="clientes-message">
                        Cargando clientes...
                    </div>
                ) : clientes.length === 0 ? (
                    <div className="clientes-message">
                        No hay clientes registrados.
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="clientes-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nombre</th>
                                    <th>Teléfono</th>
                                    <th>Correo electrónico</th>
                                    <th>Estado</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>

                            <tbody>
                                {clientes.map((cliente) => (
                                    <tr key={cliente.id}>
                                        <td>#{cliente.id}</td>

                                        <td className="cliente-name">
                                            {cliente.name}
                                        </td>

                                        <td>{cliente.phone || '—'}</td>
                                        <td>{cliente.email || '—'}</td>

                                        <td>
                                            <span
                                                className={`status-badge ${cliente.isActive
                                                        ? 'status-active'
                                                        : 'status-inactive'
                                                    }`}
                                            >
                                                {cliente.isActive
                                                    ? 'Activo'
                                                    : 'Inactivo'}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => abrirFormulario(cliente)}
                                                >
                                                    Editar
                                                </button>

                                                <button
                                                    className="btn-delete"
                                                    onClick={() => manejarEliminacion(cliente)}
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
                    <div className="cliente-modal">
                        <div className="modal-header">
                            <div>
                                <span className="eyebrow">CLIENTES</span>
                                <h2>
                                    {clienteEditando
                                        ? 'Editar cliente'
                                        : 'Nuevo cliente'}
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

                        <form onSubmit={guardarCliente}>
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

                            {error && (
                                <div className="clientes-error">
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
                                    {guardando
                                        ? 'Guardando...'
                                        : 'Guardar cliente'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    )
}

export default Clientes
