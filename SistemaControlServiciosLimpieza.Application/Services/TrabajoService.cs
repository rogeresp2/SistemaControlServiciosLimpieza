using AutoMapper;
using SistemaControlServiciosLimpieza.Application.Dtos;
using SistemaControlServiciosLimpieza.Application.Models;
using SistemaControlServiciosLimpieza.Domain.Entities;
using SistemaControlServiciosLimpieza.Infrastructure.Repositories;

namespace SistemaControlServiciosLimpieza.Application.Services
{
    public class TrabajoService
    {
        private readonly UnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public TrabajoService(UnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        public ServiceResult<List<TrabajoDto>> GetAllTrabajo()
        {
            var trabajos = _unitOfWork.Trabajos.GetAllWithDetails();
            var trabajoDtos = _mapper.Map<List<TrabajoDto>>(trabajos);

            return ServiceResult<List<TrabajoDto>>.SuccessResponse(trabajoDtos);
        }

        public ServiceResult<TrabajoDto> GetTrabajoById(int id)
        {
            var trabajo = _unitOfWork.Trabajos.GetByIdWithDetails(id);

            if (trabajo == null)
                return ServiceResult<TrabajoDto>.ErrorResponse("Trabajo no encontrado.");

            var trabajoDto = _mapper.Map<TrabajoDto>(trabajo);

            return ServiceResult<TrabajoDto>.SuccessResponse(trabajoDto);
        }

        public ServiceResult<int> CreateTrabajo(CreateTrabajoDto request)
        {
            var error = ValidateTrabajo(
                request.ClienteId,
                request.ServicioId,
                request.ServiceDate,
                request.Cost,
                request.Status);

            if (error != null)
                return ServiceResult<int>.ErrorResponse(error);

            var trabajo = _mapper.Map<Trabajo>(request);

            _unitOfWork.Trabajos.Create(trabajo);
            _unitOfWork.Complete();

            return ServiceResult<int>.SuccessResponse(
                trabajo.Id,
                "Trabajo registrado correctamente.");
        }

        public ServiceResult<bool> UpdateTrabajo(int id, TrabajoDto request)
        {
            if (id != request.Id)
                return ServiceResult<bool>.ErrorResponse(
                    "El ID de la URL no coincide con el ID del cuerpo de la solicitud.");

            var error = ValidateTrabajo(
                request.ClienteId,
                request.ServicioId,
                request.ServiceDate,
                request.Cost,
                request.Status);

            if (error != null)
                return ServiceResult<bool>.ErrorResponse(error);

            var trabajo = _mapper.Map<Trabajo>(request);

            if (!_unitOfWork.Trabajos.Update(id, trabajo))
                return ServiceResult<bool>.ErrorResponse("Trabajo no encontrado.");

            _unitOfWork.Complete();

            return ServiceResult<bool>.SuccessResponse(
                true,
                "Trabajo actualizado correctamente.");
        }

        public ServiceResult<bool> DeleteTrabajo(int id)
        {
            var trabajo = _unitOfWork.Trabajos.GetById(id);

            if (trabajo == null)
                return ServiceResult<bool>.ErrorResponse("Trabajo no encontrado.");

            _unitOfWork.Trabajos.Delete(trabajo);
            _unitOfWork.Complete();

            return ServiceResult<bool>.SuccessResponse(
                true,
                "Trabajo eliminado correctamente.");
        }

        private string? ValidateTrabajo(
            int clienteId,
            int servicioId,
            DateTime serviceDate,
            decimal cost,
            string status)
        {
            if (!_unitOfWork.Clientes.Exists(clienteId))
                return "El cliente indicado no existe.";

            if (!_unitOfWork.Servicios.Exists(servicioId))
                return "El servicio indicado no existe.";

            if (serviceDate == default)
                return "La fecha del trabajo es obligatoria.";

            if (cost < 0)
                return "El costo del trabajo no puede ser negativo.";

            if (string.IsNullOrWhiteSpace(status))
                return "El estado del trabajo es obligatorio.";

            if (status.Length > 30)
                return "El estado del trabajo no puede tener más de 30 caracteres.";

            return null;
        }
    }
}
