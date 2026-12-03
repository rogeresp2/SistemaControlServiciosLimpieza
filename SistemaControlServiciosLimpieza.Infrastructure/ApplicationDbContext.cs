
using SistemaControlServiciosLimpieza.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace SistemaControlServiciosLimpieza.Infrastructure
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Cliente> Clientes { get; set; } = null!;
        public DbSet<Empleado> Empleados { get; set; } = null!;
        public DbSet<Servicio> Servicios { get; set; } = null!;
        public DbSet<Trabajo> Trabajos { get; set; } = null!;
        public DbSet<Asignacion> Asignaciones { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Servicio>()
                .Property(s => s.BasePrice)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Trabajo>()
                .Property(t => t.Cost)
                .HasPrecision(18, 2);
        }
    }
}
