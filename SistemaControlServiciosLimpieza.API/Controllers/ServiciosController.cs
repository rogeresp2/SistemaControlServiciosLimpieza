using Microsoft.AspNetCore.Mvc;
using SistemaControlServiciosLimpieza.Application.Dtos;
using SistemaControlServiciosLimpieza.Application.Models;
using SistemaControlServiciosLimpieza.Application.Services;

namespace SistemaControlServiciosLimpieza.Api.Controllers
{
    [ApiController]
    [Route("api/servicios")]
    public class ServiciosController : ControllerBase
    {
        private readonly ServicioService _servicioService;

        public ServiciosController(ServicioService servicioService)
        {
            _servicioService = servicioService;
        }

        // GET: api/servicios
        [HttpGet]
        public ActionResult<ApiResponse<List<ServicioDto>>> GetAll()
        {
            var result = _servicioService.GetAllServicio();
            return ToApiResponse(result);
        }

        // GET: api/servicios/{id}
        [HttpGet("{id}")]
        public ActionResult<ApiResponse<ServicioDto>> GetById(int id)
        {
            var result = _servicioService.GetServicioById(id);
            return ToApiResponse(result, 200, 404);
        }

        // POST: api/servicios
        [HttpPost]
        public ActionResult<ApiResponse<int>> Create([FromBody] CreateServicioDto request)
        {
            var result = _servicioService.CreateServicio(request);
            return ToApiResponse(result, 201);
        }

        // PUT: api/servicios/5
        [HttpPut("{id}")]
        public ActionResult<ApiResponse<bool>> Update(int id, [FromBody] ServicioDto request)
        {
            var result = _servicioService.UpdateServicio(id, request);
            return ToApiResponse(result);
        }

        // DELETE: api/servicios/5
        [HttpDelete("{id}")]
        public ActionResult<ApiResponse<bool>> Delete(int id)
        {
            var result = _servicioService.DeleteServicio(id);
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
