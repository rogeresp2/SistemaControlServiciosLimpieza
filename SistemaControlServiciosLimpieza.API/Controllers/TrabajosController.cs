using Microsoft.AspNetCore.Mvc;
using SistemaControlServiciosLimpieza.Application.Dtos;
using SistemaControlServiciosLimpieza.Application.Models;
using SistemaControlServiciosLimpieza.Application.Services;

namespace SistemaControlServiciosLimpieza.Api.Controllers
{
    [ApiController]
    [Route("api/trabajos")]
    public class TrabajosController : ControllerBase
    {
        private readonly TrabajoService _trabajoService;

        public TrabajosController(TrabajoService trabajoService)
        {
            _trabajoService = trabajoService;
        }

        // GET: api/trabajos
        [HttpGet]
        public ActionResult<ApiResponse<List<TrabajoDto>>> GetAll()
        {
            var result = _trabajoService.GetAllTrabajo();
            return ToApiResponse(result);
        }

        // GET: api/trabajos/{id}
        [HttpGet("{id}")]
        public ActionResult<ApiResponse<TrabajoDto>> GetById(int id)
        {
            var result = _trabajoService.GetTrabajoById(id);
            return ToApiResponse(result, 200, 404);
        }

        // POST: api/trabajos
        [HttpPost]
        public ActionResult<ApiResponse<int>> Create([FromBody] CreateTrabajoDto request)
        {
            var result = _trabajoService.CreateTrabajo(request);
            return ToApiResponse(result, 201);
        }

        // PUT: api/trabajos/5
        [HttpPut("{id}")]
        public ActionResult<ApiResponse<bool>> Update(int id, [FromBody] TrabajoDto request)
        {
            var result = _trabajoService.UpdateTrabajo(id, request);
            return ToApiResponse(result);
        }

        // DELETE: api/trabajos/5
        [HttpDelete("{id}")]
        public ActionResult<ApiResponse<bool>> Delete(int id)
        {
            var result = _trabajoService.DeleteTrabajo(id);
            return ToApiResponse(result, 200, 404);
        }

        // Convierte el resultado del servicio en la respuesta del API, agregando el código HTTP
        private ActionResult<ApiResponse<T>> ToApiResponse<T>(
            ServiceResult<T> result,
            int successCode = 200,
            int errorCode = 400)
        {
            if (result.Success)
                return StatusCode(
                    successCode,
                    ApiResponse<T>.SuccessResponse(result.Data, successCode, result.Message));

            return StatusCode(
                errorCode,
                ApiResponse<T>.ErrorResponse(result.Message, errorCode));
        }
    }
}
