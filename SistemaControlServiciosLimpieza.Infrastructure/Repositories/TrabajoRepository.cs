using Microsoft.EntityFrameworkCore;
using SistemaControlServiciosLimpieza.Domain.Entities;

namespace SistemaControlServiciosLimpieza.Infrastructure.Repositories
{
    public class TrabajoRepository : GenericRepository<Trabajo>
    {
        private readonly ApplicationDbContext _context;

        public TrabajoRepository(ApplicationDbContext context) : base(context)
        {
            _context = context;
        }

        public IEnumerable<Trabajo> GetAllWithDetails()
        {
            return _context.Trabajos
                .Include(t => t.Cliente)
                .Include(t => t.Servicio)
                .ToList();
        }

        public Trabajo? GetByIdWithDetails(int id)
        {
            return _context.Trabajos
                .Include(t => t.Cliente)
                .Include(t => t.Servicio)
                .FirstOrDefault(t => t.Id == id);
        }

        public bool Exists(int id)
        {
            return _context.Trabajos.Any(t => t.Id == id);
        }

        public bool Update(int id, Trabajo trabajo)
        {
            var existing = _context.Trabajos.FirstOrDefault(t => t.Id == id);

            if (existing == null)
                return false;

            existing.ClienteId = trabajo.ClienteId;
            existing.ServicioId = trabajo.ServicioId;
            existing.ServiceDate = trabajo.ServiceDate;
            existing.Cost = trabajo.Cost;
            existing.Status = trabajo.Status;

            return true;
        }
    }
}
