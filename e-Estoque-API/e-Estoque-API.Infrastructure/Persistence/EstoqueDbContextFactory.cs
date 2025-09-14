using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;

namespace e_Estoque_API.Infrastructure.Persistence;

public class EstoqueDbContextFactory : IDesignTimeDbContextFactory<EstoqueDbContext>
{
    public EstoqueDbContext CreateDbContext(string[] args)
    {
        var cs = Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection");

        if (string.IsNullOrWhiteSpace(cs))
        {
            var env = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT") ?? "Development";

            var config = new ConfigurationBuilder()
                .SetBasePath(Directory.GetCurrentDirectory())
                .AddJsonFile("appsettings.json", optional: true)
                .AddJsonFile($"appsettings.{env}.json", optional: true)
                .AddEnvironmentVariables()
                .Build();

            cs = config.GetConnectionString("DefaultConnection");
        }

        cs ??= "Host=localhost;Port=5432;Pooling=true;Database=e-estoque;User Id=postgres;Password=dsv@123;";

        var options = new DbContextOptionsBuilder<EstoqueDbContext>()
            .UseNpgsql(cs, b => b.MigrationsAssembly(typeof(EstoqueDbContext).Assembly.FullName))
            .EnableSensitiveDataLogging()
            .Options;

        return new EstoqueDbContext(options);
    }
}