using e_Estoque_API.Infrastructure.Configuration;
using e_Estoque_API.Infrastructure.Persistence;
using e_Estoque_API.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace e_Estoque_API.UnitTest;

public class BaseTest : IDisposable
{
    public ServiceProvider ServiceProvider { get; private set; }

    public BaseTest()
    {
        var serviceCollection = new ServiceCollection();

        // Usar banco em memória para testes unitários
        serviceCollection.AddDbContext<EstoqueDbContext>(options =>
        {
            options.UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString());
        }, ServiceLifetime.Transient);

        serviceCollection.ResolveDependenciesInfrastructure();

        ServiceProvider = serviceCollection.BuildServiceProvider();
    }
    
    public void SeedTestData()
    {
        using var scope = ServiceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<EstoqueDbContext>();
        
        // Garantir que o banco está criado
        context.Database.EnsureCreated();
        
        // Adicionar dados de teste se não existirem
        if (!context.Categories.Any())
        {
            var categories = new[]
            {
                Category.Create("Eletrônicos", "Produtos eletrônicos", "ELET"),
                Category.Create("Roupas", "Vestuário em geral", "ROUP"),
                Category.Create("Livros", "Livros e publicações", "LIVR")
            };
            
            context.Categories.AddRange(categories);
            context.SaveChanges();
        }
    }
    


    public void Dispose(bool disposing)
    {
        if (disposing)
        {
            ServiceProvider?.Dispose();
        }
    }

    public void Dispose()
    {
        Dispose(true);
        GC.SuppressFinalize(this);
    }
}
