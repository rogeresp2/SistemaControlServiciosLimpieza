namespace SistemaControlServiciosLimpieza.Application.Dtos
{
    public class TrabajoDto
    {
        public int Id { get; set; }

        public int ClienteId { get; set; }
        public string ClienteName { get; set; } = string.Empty;

        public int ServicioId { get; set; }
        public string ServicioName { get; set; } = string.Empty;

        public DateTime ServiceDate { get; set; }
        public decimal Cost { get; set; }
        public string Status { get; set; } = string.Empty;
    }
}