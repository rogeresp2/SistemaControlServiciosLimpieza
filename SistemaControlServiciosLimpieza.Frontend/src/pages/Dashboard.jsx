import { useEffect, useState } from 'react'
import { obtenerClientes } from '../services/clienteService'
import { obtenerEmpleados } from '../services/empleadoService'
import { obtenerServicios } from '../services/servicioService'
import { obtenerTrabajos } from '../services/trabajoService'
import { obtenerAsignaciones } from '../services/asignacionService'

function Dashboard({ activePage }) {
    const [cantidades, setCantidades] = useState({
        clientes: null,
        empleados: null,
        servicios: null,
        trabajos: null,
        asignaciones: null,
    })

    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        if (activePage !== 'inicio') return

        let activo = true

        async function cargarResumen() {
            setCargando(true)

            const resultados = await Promise.allSettled([
                obtenerClientes(),
                obtenerEmpleados(),
                obtenerServicios(),
                obtenerTrabajos(),
                obtenerAsignaciones(),
            ])

            if (!activo) return

            const obtenerCantidad = (resultado) => {
                if (resultado.status === 'rejected') {
                    return null
                }

                const respuesta = resultado.value

                if (
                    !respuesta?.success ||
                    !Array.isArray(respuesta.data)
                ) {
                    return null
                }

                return respuesta.data.length
            }

            const nuevasCantidades = {
                clientes: obtenerCantidad(resultados[0]),
                empleados: obtenerCantidad(resultados[1]),
                servicios: obtenerCantidad(resultados[2]),
                trabajos: obtenerCantidad(resultados[3]),
                asignaciones: obtenerCantidad(resultados[4]),
            }

            setCantidades(nuevasCantidades)

            setError(
                Object.values(nuevasCantidades).some(
                    (cantidad) => cantidad === null
                )
            )

            setCargando(false)
        }

        cargarResumen()

        return () => {
            activo = false
        }
    }, [activePage])

    const stats = [
        {
            id: 'clientes',
            label: 'Clientes registrados',
            value: cantidades.clientes,
            icon: '♙',
        },
        {
            id: 'empleados',
            label: 'Empleados registrados',
            value: cantidades.empleados,
            icon: '♧',
        },
        {
            id: 'servicios',
            label: 'Servicios registrados',
            value: cantidades.servicios,
            icon: '▤',
        },
        {
            id: 'trabajos',
            label: 'Trabajos registrados',
            value: cantidades.trabajos,
            icon: '▣',
        },
        {
            id: 'asignaciones',
            label: 'Asignaciones',
            value: cantidades.asignaciones,
            icon: '⇄',
        },
    ]

    return (
        <section className="dashboard">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">RESUMEN GENERAL</span>

                    <h1>Panel de control</h1>

                    <p>
                        Bienvenido al sistema de control de servicios de limpieza.
                    </p>
                </div>
            </div>

            <div className="stats-grid">
                {stats.map((stat) => (
                    <article className="stat-card" key={stat.id}>
                        <div className="stat-card-top">
                            <span>{stat.label}</span>

                            <div className="stat-icon">
                                {stat.icon}
                            </div>
                        </div>

                        <strong className="stat-value">
                            {cargando
                                ? '...'
                                : stat.value === null
                                    ? '—'
                                    : stat.value}
                        </strong>

                        <span className="stat-caption">
                            {cargando
                                ? 'Cargando información...'
                                : stat.value === null
                                    ? 'No se pudo obtener la información'
                                    : 'Registros en el sistema'}
                        </span>
                    </article>
                ))}
            </div>

            {error && !cargando && (
                <div className="dashboard-error">
                    Algunas estadísticas no pudieron cargarse.
                    Comprueba que la API esté funcionando.
                </div>
            )}

            <div className="dashboard-bottom">
                <article className="welcome-card">
                    <div className="welcome-content">
                        <span className="eyebrow">SISTEMA DE GESTIÓN</span>

                        <h2>Organiza tus servicios de limpieza</h2>

                        <p>
                            Administra clientes, empleados, servicios, trabajos
                            y asignaciones desde un solo lugar.
                        </p>
                    </div>

                    <div className="welcome-decoration">
                        ✓
                    </div>
                </article>
            </div>
        </section>
    )
}

export default Dashboard
