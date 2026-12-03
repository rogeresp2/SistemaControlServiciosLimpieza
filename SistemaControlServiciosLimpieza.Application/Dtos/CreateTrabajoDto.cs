namespace SistemaControlServiciosLimpieza.Application.Dtos
{
    public class CreateTrabajoDto
    {
        public int ClienteId { get; set; }
        public int ServicioId { get; set; }
        public DateTime ServiceDate { get; set; }
        public decimal Cost { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}