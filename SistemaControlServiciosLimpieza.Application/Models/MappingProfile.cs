using AutoMapper;
using SistemaControlServiciosLimpieza.Application.Dtos;
using SistemaControlServiciosLimpieza.Domain.Entities;

namespace SistemaControlServiciosLimpieza.Application.Models
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Cliente
            CreateMap<Cliente, ClienteDto>().ReverseMap();
            CreateMap<CreateClienteDto, Cliente>();

            // Empleado
            CreateMap<Empleado, EmpleadoDto>().ReverseMap();
            CreateMap<CreateEmpleadoDto, Empleado>();

            // Servicio
            CreateMap<Servicio, ServicioDto>().ReverseMap();
            CreateMap<CreateServicioDto, Servicio>();

            // Trabajo
            CreateMap<Trabajo, TrabajoDto>()
                .ForMember(dest => dest.ClienteName,
                    opt => opt.MapFrom(src =>
                        src.Cliente != null ? src.Cliente.Name : ""))
                .ForMember(dest => dest.ServicioName,
                    opt => opt.MapFrom(src =>
                        src.Servicio != null ? src.Servicio.Name : ""));

            CreateMap<TrabajoDto, Trabajo>();
            CreateMap<CreateTrabajoDto, Trabajo>();

            // Asignación
            CreateMap<Asignacion, AsignacionDto>().ReverseMap();
            CreateMap<CreateAsignacionDto, Asignacion>();

            // Asignación con detalles
            CreateMap<Asignacion, AsignacionWithDetailsDto>()
                .ForMember(dest => dest.ClienteName,
                    opt => opt.MapFrom(src =>
                        src.Trabajo != null && src.Trabajo.Cliente != null
                            ? src.Trabajo.Cliente.Name : ""))
                .ForMember(dest => dest.ServicioName,
                    opt => opt.MapFrom(src =>
                        src.Trabajo != null && src.Trabajo.Servicio != null
                            ? src.Trabajo.Servicio.Name : ""))
                .ForMember(dest => dest.EmpleadoName,
                    opt => opt.MapFrom(src =>
                        src.Empleado != null ? src.Empleado.Name : ""));
        }
    }
}