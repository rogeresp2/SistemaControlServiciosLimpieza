using SistemaControlServiciosLimpieza.Domain.Core;
using System.ComponentModel.DataAnnotations;

namespace SistemaControlServiciosLimpieza.Domain.Entities
{
    public class Servicio : BaseEntity
    {
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [StringLength(500)]
        public string Description { get; set; } = string.Empty;

        public decimal BasePrice { get; set; }
    }
}