using Microsoft.EntityFrameworkCore;
using SistemaControlServiciosLimpieza.Infrastructure;
using SistemaControlServiciosLimpieza.Infrastructure.Repositories;
using SistemaControlServiciosLimpieza.Application.Models;
using SistemaControlServiciosLimpieza.Application.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Registrar los repositorios
builder.Services.AddTransient<ClienteRepository>();
builder.Services.AddTransient<EmpleadoRepository>();
builder.Services.AddTransient<ServicioRepository>();
builder.Services.AddTransient<TrabajoRepository>();
builder.Services.AddTransient<AsignacionRepository>();

// Registrar UnitOfWork
builder.Services.AddTransient<UnitOfWork>();

// Registrar los servicios
builder.Services.AddTransient<ClienteService>();
builder.Services.AddTransient<EmpleadoService>();
builder.Services.AddTransient<ServicioService>();
builder.Services.AddTransient<TrabajoService>();
builder.Services.AddTransient<AsignacionService>();

builder.Services.AddControllers();

builder.Services.AddSwaggerGen();

// Registrar AutoMapper y nuestros perfiles
builder.Services.AddAutoMapper(cfg =>
{
    cfg.AddProfile<MappingProfile>();
}, typeof(Program).Assembly);

var app = builder.Build();

// Configure the HTTP request pipeline.

app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");

app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.MapControllers();

app.Run();
