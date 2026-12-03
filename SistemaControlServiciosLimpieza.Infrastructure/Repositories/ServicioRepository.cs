using Microsoft.EntityFrameworkCore;
using SistemaControlServiciosLimpieza.Domain.Entities;

namespace SistemaControlServiciosLimpieza.Infrastructure.Repositories
{
    public class ServicioRepository : GenericRepository<Servicio>
    {
        private readonly ApplicationDbContext _context;

        public ServicioRepository(ApplicationDbContext context) : base(context)
        {
            _context = context;
        }

        public bool Exists(int id)
        {
            return _context.Servicios.Any(s => s.Id == id);
        }

        public bool Update(int id, Servicio servicio)
        {
            var existing = _context.Servicios.FirstOrDefault(s => s.Id == id);

            if (existing == null)
                return false;

            existing.Name = servicio.Name;
            existing.Description = servicio.Description;
            existing.BasePrice = servicio.BasePrice;

            return true;
        }
    }
}