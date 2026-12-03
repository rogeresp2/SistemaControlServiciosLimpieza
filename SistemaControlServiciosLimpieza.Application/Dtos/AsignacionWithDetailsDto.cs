namespace SistemaControlServiciosLimpieza.Application.Dtos
{
    public class AsignacionWithDetailsDto
    {
        public int Id { get; set; }

        public int TrabajoId { get; set; }
        public string ClienteName { get; set; } = string.Empty;
        public string ServicioName { get; set; } = string.Empty;

        public int EmpleadoId { get; set; }
        public string EmpleadoName { get; set; } = string.Empty;

        public DateTime AssignmentDate { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}