using SistemaControlServiciosLimpieza.Domain.Core;
using System.ComponentModel.DataAnnotations;

namespace SistemaControlServiciosLimpieza.Domain.Entities
{
    public class Trabajo : BaseEntity
    {
        public int ClienteId { get; set; }
        public Cliente? Cliente { get; set; }

        public int ServicioId { get; set; }
        public Servicio? Servicio { get; set; }

        public DateTime ServiceDate { get; set; }

        public decimal Cost { get; set; }

        [StringLength(30)]
        public string Status { get; set; } = string.Empty;
    }
}
