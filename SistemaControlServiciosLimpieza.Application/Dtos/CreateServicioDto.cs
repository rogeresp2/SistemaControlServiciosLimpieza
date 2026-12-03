namespace SistemaControlServiciosLimpieza.Application.Dtos
{
    public class CreateServicioDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal BasePrice { get; set; }
    }
}