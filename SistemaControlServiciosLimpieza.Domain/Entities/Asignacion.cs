using SistemaControlServiciosLimpieza.Domain.Core;
using System.ComponentModel.DataAnnotations;

namespace SistemaControlServiciosLimpieza.Domain.Entities
{
    public class Asignacion : BaseEntity
    {
        public int TrabajoId { get; set; }
        public Trabajo? Trabajo { get; set; }

        public int EmpleadoId { get; set; }
        public Empleado? Empleado { get; set; }

        public DateTime AssignmentDate { get; set; }

        [StringLength(30)]
        public string Status { get; set; } = string.Empty;
    }
}